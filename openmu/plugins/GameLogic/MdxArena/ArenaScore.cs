// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxArena;

using Npgsql;

/// <summary>A row of the month's ranking.</summary>
internal sealed record ArenaRow(Guid Id, string Name, int Class, int Points, int Wins, int Losses, int Streak, int Best);

/// <summary>What a kill was worth.</summary>
internal sealed record ArenaWin(int Gain, int Streak, int Ended, string? NewKing);

/// <summary>
/// The Arena's ranking, a new one each month (Brazil's time). Points move as in chess: beating a stronger one gives more, and
/// one who beats the same rival again and again soon gets nothing for it.
/// </summary>
internal static class ArenaScore
{
    internal const int Start = 1000;
    private const int Swing = 32;
    private const int StreakStep = 2;
    private const int MostStreak = 10;

    /// <summary>A streak this long is news, and ending one pays a bounty.</summary>
    internal const int News = 3;
    private const int BountyFrom = 5;
    private const int Bounty = 10;

    private const string Month = "date_trunc('month', now() AT TIME ZONE 'America/Sao_Paulo')::date";
    private const string Columns = """s.character_id, c."Name", k."Number"::int, s.points, s.wins, s.losses, s.streak, s.best""";
    private const string From = """
        FROM mu_plugins.arena_score s JOIN data."Character" c ON c."Id" = s.character_id
        JOIN config."CharacterClass" k ON k."Id" = c."CharacterClassId"
        """;
    private const string Order = "ORDER BY s.points DESC, s.wins DESC, s.losses, s.since";

    private static readonly SemaphoreSlim Gate = new(1);
    private static bool ready;

    internal static async ValueTask<NpgsqlConnection> OpenAsync()
    {
        var db = await MdxDb.OpenAsync().ConfigureAwait(false);
        if (Volatile.Read(ref ready))
        {
            return db;
        }

        await Gate.WaitAsync().ConfigureAwait(false);
        try
        {
            if (!ready)
            {
                await db.RunAsync("""
                    CREATE SCHEMA IF NOT EXISTS mu_plugins;
                    CREATE TABLE IF NOT EXISTS mu_plugins.arena_score (
                        month date NOT NULL, character_id uuid NOT NULL, points integer NOT NULL DEFAULT 1000 CHECK (points >= 0),
                        wins integer NOT NULL DEFAULT 0, losses integer NOT NULL DEFAULT 0, streak integer NOT NULL DEFAULT 0,
                        best integer NOT NULL DEFAULT 0, since timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (month, character_id));
                    """).ConfigureAwait(false);
                Volatile.Write(ref ready, true);
            }

            return db;
        }
        catch
        {
            await db.DisposeAsync().ConfigureAwait(false);
            throw;
        }
        finally
        {
            Gate.Release();
        }
    }

    /// <summary>`share`: how much of the points this kill is worth, less each time the two meet again.</summary>
    internal static async ValueTask<ArenaWin> WinAsync(Guid winner, Guid loser, double share)
    {
        await using var db = await OpenAsync().ConfigureAwait(false);
        await Gate.WaitAsync().ConfigureAwait(false);
        try
        {
            var before = (await TopAsync(db, 1).ConfigureAwait(false)).FirstOrDefault();
            await db.RunAsync($"INSERT INTO mu_plugins.arena_score(month, character_id) VALUES ({Month}, @w), ({Month}, @l) ON CONFLICT DO NOTHING", ("w", winner), ("l", loser)).ConfigureAwait(false);
            var rows = await db.ListAsync(
                $"SELECT character_id, points, streak FROM mu_plugins.arena_score WHERE month = {Month} AND character_id IN (@w, @l)",
                r => (Id: r.GetGuid(0), Points: r.GetInt32(1), Streak: r.GetInt32(2)), ("w", winner), ("l", loser)).ConfigureAwait(false);
            var won = rows.First(r => r.Id == winner);
            var lost = rows.First(r => r.Id == loser);
            var (gain, loss) = Worth(won.Points, lost.Points, won.Streak, lost.Streak, share);

            await db.RunAsync($"""
                UPDATE mu_plugins.arena_score SET points = points + @g, wins = wins + 1, streak = streak + 1, best = GREATEST(best, streak + 1)
                WHERE month = {Month} AND character_id = @w;
                UPDATE mu_plugins.arena_score SET points = GREATEST(0, points - @m), losses = losses + 1, streak = 0
                WHERE month = {Month} AND character_id = @l;
                """, ("g", gain), ("m", loss), ("w", winner), ("l", loser)).ConfigureAwait(false);
            var king = (await TopAsync(db, 1).ConfigureAwait(false)).FirstOrDefault();
            return new ArenaWin(gain, won.Streak + 1, lost.Streak, king is not null && king.Id != before?.Id ? king.Name : null);
        }
        finally
        {
            Gate.Release();
        }
    }

    /// <summary>What the winner gets and the loser gives: he gives half, so a month of fights lifts everybody who shows up.</summary>
    internal static (int Gain, int Loss) Worth(int winner, int loser, int streak, int ended, double share)
    {
        if (share <= 0)
        {
            return (0, 0);
        }

        var expected = 1 / (1 + Math.Pow(10, (loser - winner) / 400d));
        var basis = Math.Max(1, Swing * (1 - expected));
        var extra = Math.Min(MostStreak, streak * StreakStep) + (ended >= BountyFrom ? Bounty : 0);
        return ((int)Math.Max(1, Math.Round((basis + extra) * share)), (int)Math.Round(basis / 2 * share));
    }

    /// <summary>The month's best, those who won at least once.</summary>
    internal static ValueTask<List<ArenaRow>> TopAsync(NpgsqlConnection db, int count) =>
        db.ListAsync($"SELECT {Columns} {From} WHERE s.month = {Month} AND s.wins > 0 {Order} LIMIT @n", Read, ("n", count));

    internal static async ValueTask<(int Place, ArenaRow? Row)> OfAsync(NpgsqlConnection db, Guid character)
    {
        var row = (await db.ListAsync($"SELECT {Columns} {From} WHERE s.month = {Month} AND s.character_id = @c", Read, ("c", character)).ConfigureAwait(false)).FirstOrDefault();
        if (row is null || row.Wins == 0)
        {
            return (0, row);
        }

        var place = await db.OneAsync<long>($"""
            SELECT p FROM (SELECT s.character_id, row_number() OVER ({Order}) AS p {From} WHERE s.month = {Month} AND s.wins > 0) t WHERE character_id = @c
            """, ("c", character)).ConfigureAwait(false);
        return ((int)place, row);
    }

    /// <summary>Who ended last month on top.</summary>
    internal static async ValueTask<string> ChampionAsync(NpgsqlConnection db) =>
        await db.OneAsync<string>($"SELECT c.\"Name\" {From} WHERE s.month = ({Month} - interval '1 month')::date AND s.wins > 0 {Order} LIMIT 1").ConfigureAwait(false) ?? string.Empty;

    private static ArenaRow Read(NpgsqlDataReader r) =>
        new(r.GetGuid(0), r.GetString(1), r.GetInt32(2), r.GetInt32(3), r.GetInt32(4), r.GetInt32(5), r.GetInt32(6), r.GetInt32(7));
}
