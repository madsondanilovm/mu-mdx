// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxMaster;

using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using System.Text.Json;
using Microsoft.Extensions.Logging;
using MUnique.OpenMU.DataModel;
using MUnique.OpenMU.DataModel.Configuration;
using MUnique.OpenMU.DataModel.Configuration.Items;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic.Attributes;
using MUnique.OpenMU.GameLogic.MdxShop;
using MUnique.OpenMU.GameLogic.Modules;
using MUnique.OpenMU.GameLogic.Offline;
using MUnique.OpenMU.GameLogic.PlayerActions;
using MUnique.OpenMU.GameLogic.PlugIns.ChatCommands;
using MUnique.OpenMU.GameLogic.Resets;
using MUnique.OpenMU.GameLogic.Views.Inventory;
using MUnique.OpenMU.GameLogic.Views.Login;
using MUnique.OpenMU.GameLogic.Views.Modules;
using MUnique.OpenMU.Persistence;
using MUnique.OpenMU.PlugIns;
using Npgsql;

/// <summary>
/// Master Reset: a character trades all its resets for one, saves them up and swaps them for equipment of its
/// choice. One option costs one, three (the most) cost three; third wings cost ten. Luck is an option like any other.
/// The client half is `src/modules/mdx_master`.
/// </summary>
[PlugIn]
[Display(Name = "MDx Master Reset", Description = "Trades all resets for a Master Reset, and Master Resets for equipment.")]
[Guid("4f0a8a52-6b7e-4d0a-8c39-2e5d7b91c6a4")]
public sealed class MasterResetPlugIn : IModulePacketPlugIn
{
    /// <summary>What it costs besides the resets.</summary>
    internal const int Zen = 1_000_000_000;

    internal const int MaxOptions = 3;
    internal const int WingCost = 10;
    internal const byte ItemLevel = 15;

    /// <summary>Resets it takes where the reset rules name no limit.</summary>
    private const int DefaultResets = 50;
    private const string Luck = "luck";

    private static readonly HashSet<short> ThirdWings = [36, 37, 38, 39, 40, 43, 50];
    private static readonly HashSet<string> Gear = ["weapons", "armors", "jewelry"];
    private static readonly ConditionalWeakTable<Player, SemaphoreSlim> Gates = new();
    private static Dictionary<string, (ItemDefinition Item, int Classes)>? rewards;

    /// <inheritdoc />
    public string Key => "mdx_master";

    /// <inheritdoc />
    public async ValueTask HandlePacketAsync(Player player, ReadOnlyMemory<byte> payload)
    {
        if (payload.Length > 256 || player.CurrentMap is null)
        {
            return;
        }

        try
        {
            using var document = JsonDocument.Parse(payload);
            var ask = document.RootElement;
            var op = ask.ValueKind == JsonValueKind.Object ? Text(ask, "op") : null;
            if (op == "list")
            {
                await SendAsync(player, new { op, rows = Rewards(player.GameContext.Configuration).Values.Select(Row) }).ConfigureAwait(false);
                return;
            }

            if (op is not ("state" or "reset" or "claim"))
            {
                return;
            }

            var result = op switch
            {
                "reset" => await ResetAsync(player).ConfigureAwait(false),
                "claim" => await ClaimAsync(player, ask).ConfigureAwait(false),
                _ => string.Empty,
            };
            if (op == "reset" && result.Length == 0)
            {
                // He is back at the character list, and asks again when he enters.
                return;
            }

            await SendStateAsync(player, result).ConfigureAwait(false);
        }
        catch (JsonException)
        {
            // Not from our client.
        }
        catch (Exception ex)
        {
            player.Logger.LogError(ex, "MDx Master Reset failed for {Player}.", player.Name);
            await SendAsync(player, new { op = "result", result = "failed" }).ConfigureAwait(false);
        }
    }

    /// <summary>"" when it was done, else why not: resets, level, zen, pk, busy or failed.</summary>
    internal static async ValueTask<string> ResetAsync(Player player)
    {
        if (player is OfflinePlayer || player.Account is not IIdentifiable account || player.SelectedCharacter is not IIdentifiable { } known)
        {
            return "failed";
        }

        var gate = Gates.GetValue(player, _ => new SemaphoreSlim(1));
        await gate.WaitAsync().ConfigureAwait(false);
        try
        {
            if (Missing(player) is { Length: > 0 } missing)
            {
                return missing;
            }

            await using var db = await MasterStore.OpenAsync().ConfigureAwait(false);
            await MasterStore.BeginAsync(db, known.Id, account.Id).ConfigureAwait(false);
            if (!player.TryRemoveMoney(Zen))
            {
                await MasterStore.SettleAsync(db, known.Id, false).ConfigureAwait(false);
                return "zen";
            }

            var character = player.SelectedCharacter!;
            player.Attributes![Stats.Resets] = 0;
            player.Attributes[Stats.Level] = 1;
            character.Experience = 0;
            character.LevelUpPoints = 0;
            foreach (var stat in character.CharacterClass!.StatAttributes.Where(s => s.IncreasableByPlayer))
            {
                player.Attributes[stat.Attribute] = stat.BaseValue;
            }

            // Home, as OpenMU's own reset: no level 1 wakes up on the hardest map.
            if (character.CharacterClass.HomeMap is { } home
                && await player.GameContext.GetMapAsync((ushort)home.Number).ConfigureAwait(false) is { SafeZoneSpawnGate: { } gateHome })
            {
                character.PositionX = (byte)Rand.NextInt(gateHome.X1, gateHome.X2);
                character.PositionY = (byte)Rand.NextInt(gateHome.Y1, gateHome.Y2);
                character.CurrentMap = gateHome.Map;
            }

            if (await player.SaveProgressAsync().ConfigureAwait(false))
            {
                await MasterStore.SettleAsync(db, known.Id, true).ConfigureAwait(false);
                player.Logger.LogInformation("MDx Master Reset: {Player} did one.", player.Name);
            }
            else
            {
                // Settled when he comes back, by what his character then is.
                player.Logger.LogError("MDx Master Reset: {Player} could not be saved.", player.Name);
            }

            await new LogoutAction().LogoutAsync(player, LogoutType.BackToCharacterSelection).ConfigureAwait(false);
            return string.Empty;
        }
        finally
        {
            gate.Release();
        }
    }

    /// <summary>What the player still lacks for a Master Reset; empty when nothing.</summary>
    internal static string Missing(Player player)
    {
        var (resets, level) = Rules(player);
        return player.Attributes is not { } attributes || player.SelectedCharacter is not { } character ? "failed"
            : (int)attributes[Stats.Resets] < resets ? "resets"
            : player.Level < level ? "level"
            : character.PlayerKillCount > 0 || character.State > HeroState.Normal ? "pk"
            : player.Money < Zen ? "zen"
            : player.PlayerState.CurrentState != PlayerState.EnteredWorld || player.CurrentMiniGame is not null ? "busy"
            : string.Empty;
    }

    internal static (int Resets, int Level) Rules(Player player)
    {
        var rules = player.GameContext.FeaturePlugIns.GetPlugIn<ResetFeaturePlugIn>()?.Configuration;
        return (rules?.ResetLimit is > 0 and var limit ? limit : DefaultResets, rules?.RequiredLevel ?? 400);
    }

    private static async ValueTask SendStateAsync(Player player, string result)
    {
        if (player.SelectedCharacter is not IIdentifiable known || player.Attributes is not { } attributes)
        {
            return;
        }

        var (resets, level) = Rules(player);
        await using var db = await MasterStore.OpenAsync().ConfigureAwait(false);
        var gate = Gates.GetValue(player, _ => new SemaphoreSlim(1));
        await gate.WaitAsync().ConfigureAwait(false);
        try
        {
            await MasterStore.SettleAsync(db, known.Id, (int)attributes[Stats.Resets] < resets).ConfigureAwait(false);
        }
        finally
        {
            gate.Release();
        }

        var (done, available) = await MasterStore.ReadAsync(db, known.Id).ConfigureAwait(false);
        await SendAsync(player, new { op = "state", done, available, resets = (int)attributes[Stats.Resets], need = resets, level, zen = Zen, missing = Missing(player), result }).ConfigureAwait(false);
    }

    private static async ValueTask<string> ClaimAsync(Player player, JsonElement ask)
    {
        if (player is OfflinePlayer || player.SelectedCharacter is not IIdentifiable known || Text(ask, "item") is not { } id
            || !Rewards(player.GameContext.Configuration).TryGetValue(id, out var reward)
            || player.GameContext.Configuration.Items.FirstOrDefault(i => i.Group == reward.Item.Group && i.Number == reward.Item.Number) is not { } definition
            || !ask.TryGetProperty("options", out var list) || list.ValueKind != JsonValueKind.Array || list.GetArrayLength() is < 1 or > MaxOptions)
        {
            return "failed";
        }

        var picks = list.EnumerateArray().Select(p => p.ValueKind == JsonValueKind.String ? p.GetString()! : string.Empty).Distinct().ToList();
        var options = picks.Select(pick => OptionOf(definition, pick)).ToList();
        if (picks.Count != list.GetArrayLength() || options.Any(o => o is null))
        {
            return "failed";
        }

        var gate = Gates.GetValue(player, _ => new SemaphoreSlim(1));
        await gate.WaitAsync().ConfigureAwait(false);
        try
        {
            // Never while a trade, a vault or a crafting has the bag open.
            if (player.Inventory is not { } inventory || player.PlayerState.CurrentState != PlayerState.EnteredWorld)
            {
                return "busy";
            }

            if (inventory.CheckInvSpace(new Item { Definition = definition, Durability = 1 }) is not { } slot)
            {
                return "bag";
            }

            await using var db = await MasterStore.OpenAsync().ConfigureAwait(false);
            var cost = IsWing(definition) ? WingCost : picks.Count;
            var spent = await MasterStore.SpendAsync(db, known.Id, id, string.Join(',', picks), cost).ConfigureAwait(false);
            if (spent == 0)
            {
                return "short";
            }

            var item = player.PersistenceContext.CreateNew<Item>();
            item.Definition = definition;
            item.Level = Math.Min(ItemLevel, definition.MaximumItemLevel);
            item.HasSkill = item.CanHaveSkill();
            foreach (var option in options)
            {
                var link = player.PersistenceContext.CreateNew<ItemOptionLink>();
                link.ItemOption = option;
                item.ItemOptions.Add(link);
            }

            item.Durability = item.GetMaximumDurabilityOfOnePiece();
            var added = await inventory.AddItemAsync(slot, item).ConfigureAwait(false);
            if (!added || !await player.SaveProgressAsync().ConfigureAwait(false))
            {
                if (added)
                {
                    await inventory.RemoveItemAsync(item).ConfigureAwait(false);
                }

                await player.PersistenceContext.DeleteAsync(item).ConfigureAwait(false);
                await MasterStore.RefundAsync(db, spent).ConfigureAwait(false);
                return added ? "failed" : "bag";
            }

            await MasterStore.DeliveredAsync(db, spent).ConfigureAwait(false);
            player.Logger.LogInformation("MDx Master Reset: {Player} took {Item} with {Options} for {Cost}.", player.Name, id, string.Join(',', picks), cost);
            await player.InvokeViewPlugInAsync<IItemAppearPlugIn>(p => p.ItemAppearAsync(item)).ConfigureAwait(false);
            return "ok";
        }
        finally
        {
            gate.Release();
        }
    }

    private static bool IsWing(ItemDefinition item) => item.Group == 12 && ThirdWings.Contains(item.Number);

    /// <summary>"1" to "6" is the excellent (a wing's own) option of that number, "luck" is luck.</summary>
    private static IncreasableItemOption? OptionOf(ItemDefinition item, string pick)
    {
        var options = item.PossibleItemOptions.SelectMany(o => o.PossibleOptions);
        if (pick == Luck)
        {
            return options.FirstOrDefault(o => Equals(o.OptionType, ItemOptionTypes.Luck));
        }

        var type = IsWing(item) ? ItemOptionTypes.Wing : ItemOptionTypes.Excellent;
        return int.TryParse(pick, out var number) ? options.FirstOrDefault(o => Equals(o.OptionType, type) && o.Number == number) : null;
    }

    /// <summary>The gear the MD Shop has that can be excellent, whatever its price there, and the third wings.</summary>
    private static Dictionary<string, (ItemDefinition Item, int Classes)> Rewards(GameConfiguration configuration)
    {
        if (Volatile.Read(ref rewards) is { } known)
        {
            return known;
        }

        var gear = ShopCatalogue.Build(configuration)
            .Where(p => p.Item is { IsAmmunition: false } item && Gear.Contains(p.Category) && OptionOf(item, "1") is not null)
            .Select(p => (Item: p.Item!, p.Classes));
        var wings = configuration.Items.Where(IsWing).Select(w => (Item: w, Classes: ShopCatalogue.ClassesOf(w)));
        var all = wings.Concat(gear).DistinctBy(r => (r.Item.Group, r.Item.Number)).ToDictionary(r => $"{r.Item.Group}-{r.Item.Number}");
        Volatile.Write(ref rewards, all);
        return all;
    }

    private static int[] Row((ItemDefinition Item, int Classes) reward) =>
        [reward.Item.Group, reward.Item.Number, reward.Classes, Math.Min(ItemLevel, reward.Item.MaximumItemLevel), IsWing(reward.Item) ? WingCost : 0, OptionOf(reward.Item, Luck) is null ? 0 : 1];

    private static string? Text(JsonElement ask, string name) =>
        ask.TryGetProperty(name, out var value) && value.ValueKind == JsonValueKind.String ? value.GetString() : null;

    private static ValueTask SendAsync(Player player, object answer)
    {
        var bytes = JsonSerializer.SerializeToUtf8Bytes(answer);
        return player.InvokeViewPlugInAsync<IModulePacketViewPlugIn>(p => p.SendModulePacketAsync("mdx_master", bytes));
    }
}

/// <summary>`/masterreset`: says what it takes, and does it when typed again within <see cref="ConfirmTime"/>.</summary>
[PlugIn]
[Display(Name = "MDx Master Reset command")]
[Guid("b91d3c07-52f4-4b1b-9e0e-7a64c2d8f035")]
internal class MasterResetCommand : IChatCommandPlugIn
{
    private static readonly TimeSpan ConfirmTime = TimeSpan.FromSeconds(20);
    private static readonly ConditionalWeakTable<Player, object> Asked = new();

    /// <inheritdoc />
    public string Key => "/masterreset";

    /// <inheritdoc />
    public CharacterStatus MinCharacterStatusRequirement => CharacterStatus.Normal;

    /// <inheritdoc />
    public async ValueTask HandleCommandAsync(Player player, string command)
    {
        var missing = MasterResetPlugIn.Missing(player);
        if (missing.Length == 0 && !(Asked.TryGetValue(player, out var at) && DateTime.UtcNow - (DateTime)at < ConfirmTime))
        {
            Asked.AddOrUpdate(player, DateTime.UtcNow);
            await player.ShowBlueMessageAsync("Master Reset: zera seus resets, nivel e pontos. Digite /masterreset de novo em 20s para confirmar.").ConfigureAwait(false);
            return;
        }

        Asked.Remove(player);
        if (missing.Length == 0)
        {
            missing = await MasterResetPlugIn.ResetAsync(player).ConfigureAwait(false);
        }

        var (resets, level) = MasterResetPlugIn.Rules(player);
        if (missing.Length > 0)
        {
            await player.ShowBlueMessageAsync($"Master Reset: precisa de {resets} resets, nivel {level}, 1 bilhao de zen, sem PK e sem janelas abertas.").ConfigureAwait(false);
        }
    }
}
