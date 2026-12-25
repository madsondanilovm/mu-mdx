// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxMaster;

using Npgsql;

/// <summary>The books of the Master Resets: what each character did, has left and swapped for.</summary>
internal static class MasterStore
{
    private static readonly SemaphoreSlim Gate = new(1);
    private static bool ready;

    public static async ValueTask<NpgsqlConnection> OpenAsync()
    {
        var db = await MdxDb.OpenAsync().ConfigureAwait(false);
        try
        {
            await EnsureAsync(db).ConfigureAwait(false);
            return db;
        }
        catch
        {
            await db.DisposeAsync().ConfigureAwait(false);
            throw;
        }
    }

    public static async ValueTask EnsureAsync(NpgsqlConnection db)
    {
        if (Volatile.Read(ref ready))
        {
            return;
        }

        await Gate.WaitAsync().ConfigureAwait(false);
        try
        {
            if (!ready)
            {
                await db.RunAsync("""
                    CREATE SCHEMA IF NOT EXISTS mu_plugins;
                    CREATE TABLE IF NOT EXISTS mu_plugins.master_reset (
                        character_id uuid PRIMARY KEY, account_id uuid NOT NULL, done integer NOT NULL DEFAULT 0,
                        available integer NOT NULL DEFAULT 0 CHECK (available >= 0), pending boolean NOT NULL DEFAULT false);
                    CREATE TABLE IF NOT EXISTS mu_plugins.master_reward (
                        id bigserial PRIMARY KEY, character_id uuid NOT NULL, item text NOT NULL, options text NOT NULL, cost integer NOT NULL,
                        delivered boolean NOT NULL DEFAULT false, at timestamptz NOT NULL DEFAULT now());
                    """).ConfigureAwait(false);
                Volatile.Write(ref ready, true);
            }
        }
        finally
        {
            Gate.Release();
        }
    }

    public static async ValueTask<(int Done, int Available)> ReadAsync(NpgsqlConnection db, Guid character) =>
        (await db.ListAsync("SELECT done, available FROM mu_plugins.master_reset WHERE character_id=@c", r => (r.GetInt32(0), r.GetInt32(1)), ("c", character)).ConfigureAwait(false)).FirstOrDefault();

    /// <summary>Noted before the character is reset, counted once that is saved: a crash in between is settled by <see cref="SettleAsync"/>.</summary>
    public static ValueTask<int> BeginAsync(NpgsqlConnection db, Guid character, Guid account) => db.RunAsync("""
        INSERT INTO mu_plugins.master_reset(character_id, account_id, pending) VALUES (@c,@a,true)
        ON CONFLICT (character_id) DO UPDATE SET pending=true
        """, ("c", character), ("a", account));

    /// <summary>Ends a noted Master Reset: counted when the character was reset, dropped when it was not.</summary>
    public static ValueTask<int> SettleAsync(NpgsqlConnection db, Guid character, bool wasReset) => db.RunAsync("""
        UPDATE mu_plugins.master_reset SET pending=false, done=done+@n, available=available+@n WHERE character_id=@c AND pending
        """, ("c", character), ("n", wasReset ? 1 : 0));

    /// <summary>Takes the price and writes the reward down, both or neither. 0 when the character has too few.</summary>
    public static ValueTask<long> SpendAsync(NpgsqlConnection db, Guid character, string item, string options, int cost) => db.OneAsync<long>("""
        WITH paid AS (UPDATE mu_plugins.master_reset SET available=available-@n WHERE character_id=@c AND available >= @n RETURNING character_id)
        INSERT INTO mu_plugins.master_reward(character_id, item, options, cost) SELECT character_id,@i,@o,@n FROM paid RETURNING id
        """, ("c", character), ("i", item), ("o", options), ("n", cost));

    public static ValueTask<int> DeliveredAsync(NpgsqlConnection db, long reward) =>
        db.RunAsync("UPDATE mu_plugins.master_reward SET delivered=true WHERE id=@i", ("i", reward));

    public static ValueTask<int> RefundAsync(NpgsqlConnection db, long reward) => db.RunAsync("""
        WITH gone AS (DELETE FROM mu_plugins.master_reward WHERE id=@i AND NOT delivered RETURNING character_id, cost)
        UPDATE mu_plugins.master_reset m SET available=m.available+gone.cost FROM gone WHERE m.character_id=gone.character_id
        """, ("i", reward));
}
