// Licensed under the MIT License.
namespace MUnique.OpenMU.GameLogic.Rewards;

using System.Diagnostics;
using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using System.Text.Json;
using Microsoft.Extensions.Logging;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic.Modules;
using MUnique.OpenMU.GameLogic.PlugIns;
using MUnique.OpenMU.GameLogic.Views.Inventory;
using MUnique.OpenMU.GameLogic.Views.Modules;
using MUnique.OpenMU.Persistence;
using MUnique.OpenMU.Persistence.EntityFramework;
using MUnique.OpenMU.PlugIns;
using Npgsql;

/// <summary>Accrues online time on the server and awards one selected item per hour.</summary>
[PlugIn]
[Display(Name = "MDx Online Rewards", Description = "Server-validated online time rewards.")]
[Guid("3b3907bb-2389-438f-86db-78012d9cd22e")]
public sealed class OnlineRewardPlugIn : IModulePacketPlugIn
{
    private const int Hour = 3600;
    private static readonly ConditionalWeakTable<Player, Session> Sessions = new();
    private static readonly SemaphoreSlim InitLock = new(1);
    private static bool initialized;
    private sealed class Session
    {
        public long Last = Stopwatch.GetTimestamp();
        public readonly SemaphoreSlim Lock = new(1);
    }

    public string Key => "mdx_rewards";

    public async ValueTask HandlePacketAsync(Player player, ReadOnlyMemory<byte> payload)
    {
        if (payload.Length > 256 || player.CurrentMap is null || player.Account is not IIdentifiable account)
            return;
        try
        {
            using var doc = JsonDocument.Parse(payload);
            var root = doc.RootElement;
            if (!root.TryGetProperty("op", out var op) || op.ValueKind != JsonValueKind.String) return;
            var session = Sessions.GetValue(player, _ => new Session());
            await session.Lock.WaitAsync().ConfigureAwait(false);
            try
            {
                await using var db = new NpgsqlConnection(new ConfigFileDatabaseConnectionStringProvider()
                    .GetConnectionSetting(typeof(EntityDataContext)).ConnectionString);
                await db.OpenAsync().ConfigureAwait(false);
                await EnsureTableAsync(db).ConfigureAwait(false);
                var seconds = 0;
                if (op.GetString() == "pulse")
                {
                    var elapsed = Stopwatch.GetElapsedTime(session.Last).TotalSeconds;
                    if (elapsed >= 20)
                    {
                        session.Last = Stopwatch.GetTimestamp();
                        // Never count time spent disconnected, suspended or outside the world.
                        if (elapsed <= 45) seconds = (int)elapsed;
                    }
                }
                await using (var credit = new NpgsqlCommand("""
                    INSERT INTO mu_plugins.online_reward(account_id, seconds) VALUES (@id,@seconds)
                    ON CONFLICT(account_id) DO UPDATE SET seconds = LEAST(3600, mu_plugins.online_reward.seconds + EXCLUDED.seconds)
                    """, db))
                {
                    credit.Parameters.AddWithValue("id", account.Id);
                    credit.Parameters.AddWithValue("seconds", seconds);
                    await credit.ExecuteNonQueryAsync().ConfigureAwait(false);
                }

                string result = "";
                if (op.GetString() == "claim")
                {
                    if (!root.TryGetProperty("choice", out var choice) || choice.ValueKind != JsonValueKind.String) return;
                    var definition = choice.GetString() switch
                    {
                        "bless" => player.GameContext.Configuration.Items.FirstOrDefault(i => i.Group == 14 && i.Number == 13),
                        "chaos" => player.GameContext.Configuration.Items.FirstOrDefault(i => i.Group == 12 && i.Number == 15),
                        "life" => player.GameContext.Configuration.Items.FirstOrDefault(i => i.Group == 14 && i.Number == 16),
                        "feather" => player.GameContext.Configuration.Items.FirstOrDefault(i => i.Group == 13 && i.Number == 14),
                        _ => null,
                    };
                    if (definition is null || player.Inventory is not { } inventory) result = "unavailable";
                    else
                    {
                        var preview = new Item { Definition = definition, Durability = 1 };
                        var slot = inventory.CheckInvSpace(preview);
                        if (slot is null) result = "inventory";
                        else
                        {
                            await using var debit = new NpgsqlCommand("""
                                UPDATE mu_plugins.online_reward SET seconds = seconds - 3600
                                WHERE account_id = @id AND seconds >= 3600 RETURNING seconds
                                """, db);
                            debit.Parameters.AddWithValue("id", account.Id);
                            if (await debit.ExecuteScalarAsync().ConfigureAwait(false) is null) result = "wait";
                            else
                            {
                                // Debit first so a failed save cannot grant the same reward twice.
                                var item = player.PersistenceContext.CreateNew<Item>();
                                item.Definition = definition;
                                item.Durability = 1;
                                item.ItemSlot = (byte)slot.Value;
                                if (!await inventory.AddItemAsync(item).ConfigureAwait(false)) result = "unavailable";
                                else if (!await player.SaveProgressAsync().ConfigureAwait(false))
                                {
                                    await inventory.RemoveItemAsync(item).ConfigureAwait(false);
                                    player.PersistenceContext.Detach(item);
                                    result = "unavailable";
                                }
                                else
                                {
                                    await player.InvokeViewPlugInAsync<IItemAppearPlugIn>(p => p.ItemAppearAsync(item)).ConfigureAwait(false);
                                    result = "ok";
                                }
                            }
                        }
                    }
                }
                await using var read = new NpgsqlCommand("SELECT seconds FROM mu_plugins.online_reward WHERE account_id=@id", db);
                read.Parameters.AddWithValue("id", account.Id);
                var balance = (int)(await read.ExecuteScalarAsync().ConfigureAwait(false) ?? 0);
                var answer = JsonSerializer.SerializeToUtf8Bytes(new { seconds = balance, result });
                await player.InvokeViewPlugInAsync<IModulePacketViewPlugIn>(p => p.SendModulePacketAsync(Key, answer)).ConfigureAwait(false);
            }
            finally { session.Lock.Release(); }
        }
        catch (JsonException) { }
        catch (Exception ex) { player.Logger.LogError(ex, "MDx online reward failed"); }
    }

    private static async Task EnsureTableAsync(NpgsqlConnection db)
    {
        if (Volatile.Read(ref initialized)) return;
        await InitLock.WaitAsync().ConfigureAwait(false);
        try
        {
            if (initialized) return;
            await using var tx = await db.BeginTransactionAsync().ConfigureAwait(false);
            await using var cmd = new NpgsqlCommand("""
                SELECT pg_advisory_xact_lock(73842519);
                CREATE SCHEMA IF NOT EXISTS mu_plugins;
                CREATE TABLE IF NOT EXISTS mu_plugins.online_reward (
                    account_id uuid PRIMARY KEY, seconds integer NOT NULL CHECK (seconds BETWEEN 0 AND 3600));
                """, db, tx);
            await cmd.ExecuteNonQueryAsync().ConfigureAwait(false);
            await tx.CommitAsync().ConfigureAwait(false);
            Volatile.Write(ref initialized, true);
        }
        finally { InitLock.Release(); }
    }
}
