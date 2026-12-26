// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxStarter;

using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using System.Text.Json;
using Microsoft.Extensions.Logging;
using MUnique.OpenMU.DataModel;
using MUnique.OpenMU.DataModel.Configuration.Items;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic.Attributes;
using MUnique.OpenMU.GameLogic.MdxMaster;
using MUnique.OpenMU.GameLogic.Modules;
using MUnique.OpenMU.GameLogic.Offline;
using MUnique.OpenMU.GameLogic.Views.Modules;
using MUnique.OpenMU.Persistence;
using MUnique.OpenMU.PlugIns;
using Npgsql;

/// <summary>
/// The MD Shop's gift to a new account: one basic excellent +0 kit of the character's own class, once, into the vault.
/// Every piece has the one excellent option the player picked and no luck. The client half is `src/modules/mdx_starter`.
/// </summary>
[PlugIn]
[Display(Name = "MDx Starter Kit", Description = "One basic excellent kit for each new account, delivered to the vault.")]
[Guid("d2b7f6a4-3c1e-4e0b-9a57-6f0c5b8e4d13")]
public sealed class StarterKitPlugIn : IModulePacketPlugIn
{
    /// <summary>An account whose characters are all below this, without a reset, is a new one. Once offered, the kit waits for good.</summary>
    private const int NewcomerLevel = 10;
    private const int Options = 6;

    /// <summary>The kits by class family (class number / 4): DW DK Elf MG DL Summoner RF. The client's `KITS` (starter.ts) lists the same.</summary>
    private static readonly (string Part, byte Group, short Number)[][] Kits =
    [
        [("weapon", 5, 0), .. Set(2, 7, 8, 9, 10, 11), ("shield", 6, 0), ("ring", 13, 8), ("pendant", 13, 12)],
        [("weapon", 0, 1), .. Set(0, 7, 8, 9, 10, 11), ("shield", 6, 0), ("ring", 13, 8), ("pendant", 13, 13)],
        [("weapon", 4, 0), ("arrows", 4, 15), .. Set(10, 7, 8, 9, 10, 11), ("ring", 13, 8), ("pendant", 13, 13)],
        [("weapon", 0, 1), .. Set(0, 8, 9, 10, 11), ("shield", 6, 0), ("ring", 13, 8), ("pendant", 13, 13)],
        [("weapon", 2, 8), .. Set(5, 7, 8, 9, 10, 11), ("shield", 6, 0), ("ring", 13, 8), ("pendant", 13, 13)],
        [("weapon", 5, 14), .. Set(39, 7, 8, 9, 10, 11), ("ring", 13, 8), ("pendant", 13, 12)],
        [("weapon", 0, 32), .. Set(5, 7, 8, 9, 11), ("ring", 13, 8), ("pendant", 13, 13)],
    ];

    /// <summary>A full stack of large life and of large mana potions for everybody: a new character has no zen for the seller's.</summary>
    private static readonly (string Part, byte Group, short Number)[] Potions = [("potions", 14, 3), ("potions", 14, 6)];

    private static readonly ConditionalWeakTable<Player, SemaphoreSlim> Gates = new();
    private static readonly SemaphoreSlim TableGate = new(1);
    private static bool ready;

    /// <inheritdoc />
    public string Key => "mdx_starter";

    /// <inheritdoc />
    public async ValueTask HandlePacketAsync(Player player, ReadOnlyMemory<byte> payload)
    {
        if (payload.Length > 256 || player is OfflinePlayer || player.CurrentMap is null || player.SelectedCharacter?.CharacterClass is not { } characterClass
            || player.Account is not IIdentifiable account)
        {
            return;
        }

        var family = characterClass.Number >> 2;
        if (family < 0 || family >= Kits.Length)
        {
            return;
        }

        var gate = Gates.GetValue(player, _ => new SemaphoreSlim(1));
        await gate.WaitAsync().ConfigureAwait(false);
        try
        {
            using var document = JsonDocument.Parse(payload);
            var ask = document.RootElement;
            if (ask.ValueKind != JsonValueKind.Object || !ask.TryGetProperty("op", out var op) || op.ValueKind != JsonValueKind.String)
            {
                return;
            }

            await using var db = await OpenAsync().ConfigureAwait(false);
            var result = string.Empty;
            switch (op.GetString())
            {
                case "state":
                    await OfferAsync(player, db, account.Id).ConfigureAwait(false);
                    break;
                case "claim":
                    result = await ClaimAsync(player, db, account.Id, [.. Kits[family], .. Potions], ask).ConfigureAwait(false);
                    break;
                default:
                    return;
            }

            var open = await db.OneAsync<bool>("SELECT claimed_at IS NULL FROM mu_plugins.starter_kit WHERE account_id=@a", ("a", account.Id)).ConfigureAwait(false);
            var answer = JsonSerializer.SerializeToUtf8Bytes(new { open, family, result });
            await player.InvokeViewPlugInAsync<IModulePacketViewPlugIn>(p => p.SendModulePacketAsync(this.Key, answer)).ConfigureAwait(false);
        }
        catch (JsonException)
        {
            // Not from our client.
        }
        catch (Exception ex)
        {
            player.Logger.LogError(ex, "MDx starter kit failed for {Player}.", player.Name);
            var answer = JsonSerializer.SerializeToUtf8Bytes(new { open = true, family, result = "failed" });
            await player.InvokeViewPlugInAsync<IModulePacketViewPlugIn>(p => p.SendModulePacketAsync(this.Key, answer)).ConfigureAwait(false);
        }
        finally
        {
            gate.Release();
        }
    }

    private static (string Part, byte Group, short Number)[] Set(short number, params byte[] groups) => groups.Select(g => ("armor", g, number)).ToArray();

    private static async ValueTask OfferAsync(Player player, NpgsqlConnection db, Guid account)
    {
        static float Of(Character character, AttributeSystem.AttributeDefinition stat) => character.Attributes.FirstOrDefault(a => a.Definition == stat)?.Value ?? 0;
        if (player.Account!.Characters.All(c => Of(c, Stats.Level) <= NewcomerLevel && Of(c, Stats.Resets) < 1))
        {
            // Level 1 without a reset is also what a Master Reset leaves.
            await MasterStore.EnsureAsync(db).ConfigureAwait(false);
            await db.RunAsync("""
                INSERT INTO mu_plugins.starter_kit(account_id) SELECT @a WHERE NOT EXISTS (SELECT 1 FROM mu_plugins.master_reset WHERE account_id=@a) ON CONFLICT DO NOTHING
                """, ("a", account)).ConfigureAwait(false);
        }
    }

    private static async ValueTask<string> ClaimAsync(Player player, NpgsqlConnection db, Guid account, (string Part, byte Group, short Number)[] kit, JsonElement ask)
    {
        var picks = new Dictionary<string, int>();
        foreach (var part in kit.Select(k => k.Part).Where(p => p is not ("arrows" or "potions")).Distinct())
        {
            if (!ask.TryGetProperty(part, out var value) || value.ValueKind != JsonValueKind.Number || !value.TryGetInt32(out var pick) || pick is < 1 or > Options)
            {
                return "pick";
            }

            picks[part] = pick;
        }

        var pieces = kit.Select(k => (k.Part, Definition: player.GameContext.Configuration.Items.FirstOrDefault(i => i.Group == k.Group && i.Number == k.Number))).ToList();
        if (pieces.Any(p => p.Definition is null))
        {
            return "failed";
        }

        // Claimed before it is handed over, so that no crash can hand it over twice.
        if (await db.RunAsync("UPDATE mu_plugins.starter_kit SET claimed_at=now(), character=@c WHERE account_id=@a AND claimed_at IS NULL", ("a", account), ("c", player.Name)).ConfigureAwait(false) != 1)
        {
            return "gone";
        }

        var error = await DeliverAsync(player, pieces!, picks).ConfigureAwait(false);
        if (error.Length > 0)
        {
            await db.RunAsync("UPDATE mu_plugins.starter_kit SET claimed_at=NULL, character=NULL WHERE account_id=@a", ("a", account)).ConfigureAwait(false);
            return error;
        }

        player.Logger.LogInformation("MDx starter kit: {Player} took it.", player.Name);
        return "ok";
    }

    private static async ValueTask<string> DeliverAsync(Player player, List<(string Part, ItemDefinition Definition)> pieces, Dictionary<string, int> picks)
    {
        // An open vault is a copy of its own: the kit would not show in it.
        if (player.Vault is not null || player.PlayerState.CurrentState != PlayerState.EnteredWorld)
        {
            return "busy";
        }

        player.Account!.Vault ??= player.PersistenceContext.CreateNew<ItemStorage>();
        var vault = new Storage(InventoryConstants.WarehouseSize * (player.Account.IsVaultExtended ? 2 : 1), player.Account.Vault);
        var added = new List<Item>();
        foreach (var (part, definition) in pieces)
        {
            var item = NewItem(player, definition, picks.GetValueOrDefault(part));
            if (!await vault.AddItemAsync(item).ConfigureAwait(false))
            {
                await player.PersistenceContext.DeleteAsync(item).ConfigureAwait(false);
                await TakeBackAsync().ConfigureAwait(false);
                return "vault";
            }

            added.Add(item);
        }

        if (await player.SaveProgressAsync().ConfigureAwait(false))
        {
            return string.Empty;
        }

        await TakeBackAsync().ConfigureAwait(false);
        return "failed";

        async ValueTask TakeBackAsync()
        {
            foreach (var item in added)
            {
                await vault.RemoveItemAsync(item).ConfigureAwait(false);
                await player.PersistenceContext.DeleteAsync(item).ConfigureAwait(false);
            }
        }
    }

    /// <summary>+0, no luck, no additional option: just the excellent option picked (0 for arrows and potions, which have none).</summary>
    private static Item NewItem(Player player, ItemDefinition definition, int pick)
    {
        var item = player.PersistenceContext.CreateNew<Item>();
        item.Definition = definition;
        item.HasSkill = pick > 0 && item.CanHaveSkill();
        if (pick > 0 && definition.PossibleItemOptions.SelectMany(o => o.PossibleOptions)
                .FirstOrDefault(o => Equals(o.OptionType, ItemOptionTypes.Excellent) && o.Number == pick) is { } option)
        {
            var link = player.PersistenceContext.CreateNew<ItemOptionLink>();
            link.ItemOption = option;
            item.ItemOptions.Add(link);
        }

        item.Durability = definition.IsAmmunition || definition.ItemSlot is null ? definition.Durability : item.GetMaximumDurabilityOfOnePiece();
        return item;
    }

    private static async ValueTask<NpgsqlConnection> OpenAsync()
    {
        var db = await MdxDb.OpenAsync().ConfigureAwait(false);
        if (Volatile.Read(ref ready))
        {
            return db;
        }

        await TableGate.WaitAsync().ConfigureAwait(false);
        try
        {
            if (!ready)
            {
                await db.RunAsync("""
                    CREATE SCHEMA IF NOT EXISTS mu_plugins;
                    CREATE TABLE IF NOT EXISTS mu_plugins.starter_kit (
                        account_id uuid PRIMARY KEY, offered_at timestamptz NOT NULL DEFAULT now(), claimed_at timestamptz, character text);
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
            TableGate.Release();
        }
    }
}
