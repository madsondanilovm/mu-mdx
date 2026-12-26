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
/// Master Reset: every <see cref="Resets"/> resets a character did are worth one, for its level and zen; the resets go on
/// counting and the points stay. It saves them up and swaps them for equipment of its choice. One option costs one, three (the most) cost three; third wings cost ten. Luck is an option like any other.
/// Those are the first prices: the owner sets each piece's in the MD Shop.
/// The client half is `src/modules/mdx_master`.
/// </summary>
[PlugIn]
[Display(Name = "MDx Master Reset", Description = "A Master Reset for every 50 resets, and equipment for Master Resets.")]
[Guid("4f0a8a52-6b7e-4d0a-8c39-2e5d7b91c6a4")]
public sealed class MasterResetPlugIn : IModulePacketPlugIn
{
    /// <summary>What it costs besides the resets.</summary>
    internal const int Zen = 1_000_000_000;

    internal const int MaxOptions = 3;
    internal const byte ItemLevel = 15;

    /// <summary>Resets each Master Reset takes, counted once.</summary>
    internal const int Resets = 50;
    private const string Luck = "luck";

    private static readonly ConditionalWeakTable<Player, SemaphoreSlim> Gates = new();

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
                await using var db = await ShopStore.OpenAsync().ConfigureAwait(false);
                await SendAsync(player, new { op, rows = (await RewardsAsync(player, db).ConfigureAwait(false)).Values.Select(Row) }).ConfigureAwait(false);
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
            await using var db = await MasterStore.OpenAsync().ConfigureAwait(false);
            if (Missing(player, (await MasterStore.ReadAsync(db, known.Id).ConfigureAwait(false)).Done) is { Length: > 0 } missing)
            {
                return missing;
            }

            await MasterStore.BeginAsync(db, known.Id, account.Id).ConfigureAwait(false);
            if (!player.TryRemoveMoney(Zen))
            {
                await MasterStore.SettleAsync(db, known.Id, false).ConfigureAwait(false);
                return "zen";
            }

            await MdxResets.StartAgainAsync(player, 1).ConfigureAwait(false);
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
    internal static string Missing(Player player, int done)
    {
        return player.Attributes is not { } attributes || player.SelectedCharacter is not { } character ? "failed"
            : (int)attributes[Stats.Resets] < Need(done) ? "resets"
            : player.Level < Level(player) ? "level"
            : character.PlayerKillCount > 0 || character.State > HeroState.Normal ? "pk"
            : player.Money < Zen ? "zen"
            : player.PlayerState.CurrentState != PlayerState.EnteredWorld || player.CurrentMiniGame is not null ? "busy"
            : string.Empty;
    }

    /// <summary>Resets the next Master Reset takes, all the character ever did.</summary>
    internal static int Need(int done) => (done + 1) * Resets;

    internal static int Level(Player player) => player.GameContext.FeaturePlugIns.GetPlugIn<ResetFeaturePlugIn>()?.Configuration?.RequiredLevel ?? 400;

    private static async ValueTask SendStateAsync(Player player, string result)
    {
        if (player.SelectedCharacter is not IIdentifiable known || player.Attributes is not { } attributes)
        {
            return;
        }

        await using var db = await MasterStore.OpenAsync().ConfigureAwait(false);
        var gate = Gates.GetValue(player, _ => new SemaphoreSlim(1));
        await gate.WaitAsync().ConfigureAwait(false);
        try
        {
            await MasterStore.SettleAsync(db, known.Id, player.Level < Level(player)).ConfigureAwait(false);
        }
        finally
        {
            gate.Release();
        }

        var (done, available) = await MasterStore.ReadAsync(db, known.Id).ConfigureAwait(false);
        await SendAsync(player, new { op = "state", done, available, resets = (int)attributes[Stats.Resets], need = Need(done), level = Level(player), zen = Zen, missing = Missing(player, done), result }).ConfigureAwait(false);
    }

    private static async ValueTask<string> ClaimAsync(Player player, JsonElement ask)
    {
        if (player is OfflinePlayer || player.SelectedCharacter is not IIdentifiable known || Text(ask, "item") is not { } id
            || !ask.TryGetProperty("options", out var list) || list.ValueKind != JsonValueKind.Array || list.GetArrayLength() is < 1 or > MaxOptions)
        {
            return "failed";
        }

        await using var db = await MasterStore.OpenAsync().ConfigureAwait(false);
        await using var shop = await ShopStore.OpenAsync().ConfigureAwait(false);
        if (!(await RewardsAsync(player, shop).ConfigureAwait(false)).TryGetValue(id, out var reward)
            || player.GameContext.Configuration.Items.FirstOrDefault(i => i.Group == reward.Item!.Group && i.Number == reward.Item.Number) is not { } definition)
        {
            return "failed";
        }

        var picks = list.EnumerateArray().Select(p => p.ValueKind == JsonValueKind.String ? p.GetString()! : string.Empty).Distinct().ToList();
        var options = picks.Select(pick => pick == Luck ? ShopBuild.LuckOf(definition) : int.TryParse(pick, out var number) ? ShopBuild.OptionOf(definition, number) : null).ToList();
        if (picks.Count != list.GetArrayLength() || options.Any(o => o is null))
        {
            return "failed";
        }

        // What the player saw is what he pays.
        var cost = reward.Choice == ShopChoice.ThirdWing ? reward.MasterPrice : reward.MasterPrice * picks.Count;
        if (!ask.TryGetProperty("cost", out var seen) || !seen.TryGetInt32(out var agreed) || agreed != cost)
        {
            return "price";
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

    /// <summary>The MD Shop's gear that has options and a price in Master Resets.</summary>
    private static async ValueTask<Dictionary<string, ShopProduct>> RewardsAsync(Player player, NpgsqlConnection db) =>
        (await MdxShopPlugIn.CatalogueAsync(player, db).ConfigureAwait(false)).Values
            .Where(p => p is { OnSale: true, MasterPrice: > 0, Choice: ShopChoice.Excellent or ShopChoice.ThirdWing })
            .ToDictionary(p => $"{p.Item!.Group}-{p.Item.Number}");

    private static int[] Row(ShopProduct reward) =>
        [reward.Item!.Group, reward.Item.Number, reward.Classes, Math.Min(ItemLevel, reward.Item.MaximumItemLevel), reward.Choice == ShopChoice.ThirdWing ? 1 : 0, ShopBuild.LuckOf(reward.Item) is null ? 0 : 1, reward.MasterPrice];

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
        var done = 0;
        if (player.SelectedCharacter is IIdentifiable known)
        {
            await using var db = await MasterStore.OpenAsync().ConfigureAwait(false);
            (done, _) = await MasterStore.ReadAsync(db, known.Id).ConfigureAwait(false);
        }

        var missing = MasterResetPlugIn.Missing(player, done);
        if (missing.Length == 0 && !(Asked.TryGetValue(player, out var at) && DateTime.UtcNow - (DateTime)at < ConfirmTime))
        {
            Asked.AddOrUpdate(player, DateTime.UtcNow);
            await player.ShowBlueMessageAsync("Master Reset: volta ao nivel 1; seus resets e pontos ficam. Digite /masterreset de novo em 20s para confirmar.").ConfigureAwait(false);
            return;
        }

        Asked.Remove(player);
        if (missing.Length == 0)
        {
            missing = await MasterResetPlugIn.ResetAsync(player).ConfigureAwait(false);
        }

        if (missing.Length > 0)
        {
            await player.ShowBlueMessageAsync($"Master Reset: precisa de {MasterResetPlugIn.Need(done)} resets, nivel {MasterResetPlugIn.Level(player)}, 1 bilhao de zen, sem PK e sem janelas abertas.").ConfigureAwait(false);
        }
    }
}
