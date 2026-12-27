// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic;

using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.Persistence.EntityFramework;
using Npgsql;

/// <summary>The server's owner: the account with the game master character MU_OWNER names (MD when it names none).</summary>
internal static class MdxOwner
{
    private static readonly string Name = Environment.GetEnvironmentVariable("MU_OWNER") is { Length: > 0 } name ? name : "MD";

    public static bool Is(Player player) => player.Account?.Characters.Any(c =>
        c.CharacterStatus >= CharacterStatus.GameMaster && string.Equals(c.Name, Name, StringComparison.OrdinalIgnoreCase)) == true;

    /// <summary>
    /// Who sends MD Coins without having them: the owner's account, and a game master on his own character. Never
    /// OpenMU's test accounts ("testgm"), whose password everybody knows.
    /// </summary>
    public static bool Gives(Player player) => Is(player)
        || (player.SelectedCharacter?.CharacterStatus >= CharacterStatus.GameMaster && player.Account?.LoginName.StartsWith("test", StringComparison.OrdinalIgnoreCase) == false);

    /// <summary>Whether he plays the owner's own character right now.</summary>
    public static bool Plays(Player player) => player.SelectedCharacter is { CharacterStatus: >= CharacterStatus.GameMaster } character
        && string.Equals(character.Name, Name, StringComparison.OrdinalIgnoreCase);
}

/// <summary>Our own tables, in the game's database.</summary>
internal static class MdxDb
{
    public static async ValueTask<NpgsqlConnection> OpenAsync()
    {
        var db = new NpgsqlConnection(new ConfigFileDatabaseConnectionStringProvider().GetConnectionSetting(typeof(EntityDataContext)).ConnectionString);
        try
        {
            await db.OpenAsync().ConfigureAwait(false);
            return db;
        }
        catch
        {
            await db.DisposeAsync().ConfigureAwait(false);
            throw;
        }
    }

    public static NpgsqlCommand Command(this NpgsqlConnection db, string sql, params (string Name, object? Value)[] values)
    {
        var command = new NpgsqlCommand(sql, db);
        foreach (var (name, value) in values)
        {
            command.Parameters.AddWithValue(name, value ?? DBNull.Value);
        }

        return command;
    }

    public static async ValueTask<int> RunAsync(this NpgsqlConnection db, string sql, params (string Name, object? Value)[] values)
    {
        await using var command = db.Command(sql, values);
        return await command.ExecuteNonQueryAsync().ConfigureAwait(false);
    }

    /// <summary>The first column of the first row, or the default where there is none.</summary>
    public static async ValueTask<T?> OneAsync<T>(this NpgsqlConnection db, string sql, params (string Name, object? Value)[] values)
    {
        await using var command = db.Command(sql, values);
        return await command.ExecuteScalarAsync().ConfigureAwait(false) is T value ? value : default;
    }

    public static async ValueTask<List<T>> ListAsync<T>(this NpgsqlConnection db, string sql, Func<NpgsqlDataReader, T> read, params (string Name, object? Value)[] values)
    {
        await using var command = db.Command(sql, values);
        await using var reader = await command.ExecuteReaderAsync().ConfigureAwait(false);
        var rows = new List<T>();
        while (await reader.ReadAsync().ConfigureAwait(false))
        {
            rows.Add(read(reader));
        }

        return rows;
    }
}
