// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxVault;

using Npgsql;

/// <summary>Whose vaults are whose. The first is OpenMU's own; the storage of each other one is a plain `ItemStorage` that only this table names.</summary>
internal static class VaultStore
{
    private static readonly SemaphoreSlim Gate = new(1);
    private static bool ready;

    public static async ValueTask<NpgsqlConnection> OpenAsync()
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
                    CREATE TABLE IF NOT EXISTS mu_plugins.vault_count (account_id uuid PRIMARY KEY, vaults integer NOT NULL CHECK (vaults BETWEEN 1 AND 50));
                    CREATE TABLE IF NOT EXISTS mu_plugins.vault (account_id uuid NOT NULL, number integer NOT NULL, storage_id uuid NOT NULL UNIQUE, PRIMARY KEY (account_id, number));
                    CREATE TABLE IF NOT EXISTS mu_plugins.vault_gift (account_id uuid NOT NULL, number integer NOT NULL, wizard boolean NOT NULL, PRIMARY KEY (account_id, number, wizard));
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

    public static async ValueTask<int> CountAsync(NpgsqlConnection db, Guid account) =>
        Math.Max(1, await db.OneAsync<int>("SELECT vaults FROM mu_plugins.vault_count WHERE account_id=@a", ("a", account)).ConfigureAwait(false));

    /// <summary>One vault more; the new number of them, or 0 when the account has them all.</summary>
    public static async ValueTask<int> AddAsync(NpgsqlConnection db, Guid account, int most) => await db.OneAsync<int>("""
        INSERT INTO mu_plugins.vault_count(account_id, vaults) VALUES (@a, 2)
        ON CONFLICT (account_id) DO UPDATE SET vaults = mu_plugins.vault_count.vaults + 1 WHERE mu_plugins.vault_count.vaults < @m RETURNING vaults
        """, ("a", account), ("m", most)).ConfigureAwait(false);

    public static ValueTask<Guid> StorageAsync(NpgsqlConnection db, Guid account, int number) =>
        db.OneAsync<Guid>("SELECT storage_id FROM mu_plugins.vault WHERE account_id=@a AND number=@n", ("a", account), ("n", number));

    public static async ValueTask NameAsync(NpgsqlConnection db, Guid account, int number, Guid storage) =>
        await db.RunAsync("INSERT INTO mu_plugins.vault VALUES (@a, @n, @s)", ("a", account), ("n", number), ("s", storage)).ConfigureAwait(false);

    public static ValueTask<bool> IsGiftedAsync(NpgsqlConnection db, Guid account, int number, bool wizard) =>
        db.OneAsync<bool>("SELECT true FROM mu_plugins.vault_gift WHERE account_id=@a AND number=@n AND wizard=@w", ("a", account), ("n", number), ("w", wizard));

    public static async ValueTask GiftedAsync(NpgsqlConnection db, Guid account, int number, bool wizard) =>
        await db.RunAsync("INSERT INTO mu_plugins.vault_gift VALUES (@a, @n, @w) ON CONFLICT DO NOTHING", ("a", account), ("n", number), ("w", wizard)).ConfigureAwait(false);
}
