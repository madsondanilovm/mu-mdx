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

                // Calendar periods use Brazilian time and survive reconnects.
                await using (var periods = new NpgsqlCommand("""
                    INSERT INTO mu_plugins.online_reward_period(account_id, day, week, day_seconds, week_seconds, week_claimed)
                    VALUES (@id, (now() AT TIME ZONE 'America/Sao_Paulo')::date,
                        date_trunc('week', now() AT TIME ZONE 'America/Sao_Paulo')::date, @seconds, @seconds, false)
                    ON CONFLICT(account_id) DO UPDATE SET
                        day_seconds = CASE WHEN online_reward_period.day = EXCLUDED.day
                            THEN online_reward_period.day_seconds + EXCLUDED.day_seconds ELSE EXCLUDED.day_seconds END,
                        week_seconds = CASE WHEN online_reward_period.week = EXCLUDED.week
                            THEN online_reward_period.week_seconds + EXCLUDED.week_seconds ELSE EXCLUDED.week_seconds END,
                        week_claimed = CASE WHEN online_reward_period.week = EXCLUDED.week
                            THEN online_reward_period.week_claimed ELSE false END,
                        day = EXCLUDED.day, week = EXCLUDED.week
                    """, db))
                {
                    periods.Parameters.AddWithValue("id", account.Id);
                    periods.Parameters.AddWithValue("seconds", seconds);
                    await periods.ExecuteNonQueryAsync().ConfigureAwait(false);
                }

                string result = "";
                bool weekly = op.GetString() == "claimWeekly";
                if (op.GetString() == "claim" || weekly)
                {
                    string? selected = weekly ? "feather" :
                        root.TryGetProperty("choice", out var choice) && choice.ValueKind == JsonValueKind.String
                            ? choice.GetString() : null;
                    var definition = selected switch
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
                            await using var debit = new NpgsqlCommand(weekly ? """
                                UPDATE mu_plugins.online_reward_period SET week_claimed = true
                                WHERE account_id = @id AND week_seconds >= 36000 AND NOT week_claimed
                                RETURNING week_seconds
                                """ : """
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
                await using var periodRead = new NpgsqlCommand("""
                    SELECT day_seconds, week_seconds, week_claimed FROM mu_plugins.online_reward_period WHERE account_id=@id
                    """, db);
                periodRead.Parameters.AddWithValue("id", account.Id);
                await using var reader = await periodRead.ExecuteReaderAsync().ConfigureAwait(false);
                int daySeconds = 0, weekSeconds = 0;
                bool weekClaimed = false;
                if (await reader.ReadAsync().ConfigureAwait(false))
                {
                    daySeconds = reader.GetInt32(0);
                    weekSeconds = reader.GetInt32(1);
                    weekClaimed = reader.GetBoolean(2);
                }
                var answer = JsonSerializer.SerializeToUtf8Bytes(new { seconds = balance, daySeconds, weekSeconds, weekClaimed, result });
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
                CREATE TABLE IF NOT EXISTS mu_plugins.online_reward_period (
                    account_id uuid PRIMARY KEY, day date NOT NULL, week date NOT NULL,
                    day_seconds integer NOT NULL DEFAULT 0, week_seconds integer NOT NULL DEFAULT 0,
                    week_claimed boolean NOT NULL DEFAULT false);
                """, db, tx);
            await cmd.ExecuteNonQueryAsync().ConfigureAwait(false);
            await tx.CommitAsync().ConfigureAwait(false);
            Volatile.Write(ref initialized, true);
        }
        finally { InitLock.Release(); }
    }
}
