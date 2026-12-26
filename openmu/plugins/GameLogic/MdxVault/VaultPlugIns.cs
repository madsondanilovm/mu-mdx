// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxVault;

using System.Collections;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text.Json;
using Microsoft.Extensions.Logging;
using MUnique.OpenMU.DataModel;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic.Modules;
using MUnique.OpenMU.GameLogic.Offline;
using MUnique.OpenMU.GameLogic.PlayerActions.ItemConsumeActions;
using MUnique.OpenMU.GameLogic.PlugIns;
using MUnique.OpenMU.GameLogic.PlugIns.ChatCommands;
using MUnique.OpenMU.Persistence;
using MUnique.OpenMU.PlugIns;

/// <summary>`/bau` says how many vaults the account has, `/bau 3` chooses the third: it opens at a vault keeper.</summary>
[PlugIn]
[Display(Name = "MDx vaults command", Description = "/bau: how many vaults one has; /bau 1 to /bau 50 chooses the one the vault keepers open.")]
[Guid("0b5b2a17-9c3e-4c8f-8c0b-5d1e2f7a6b31")]
public class VaultCommand : IChatCommandPlugIn
{
    /// <inheritdoc />
    public virtual string Key => "/bau";

    /// <inheritdoc />
    public CharacterStatus MinCharacterStatusRequirement => CharacterStatus.Normal;

    /// <inheritdoc />
    public async ValueTask HandleCommandAsync(Player player, string command)
    {
        if (player is OfflinePlayer)
        {
            return;
        }

        var words = command.Split(' ', StringSplitOptions.RemoveEmptyEntries);
        if (words.Length < 2)
        {
            await using var db = await VaultStore.OpenAsync().ConfigureAwait(false);
            var count = await Vaults.CountAsync(player, db).ConfigureAwait(false);
            await player.ShowBlueMessageAsync(count == 1 ? $"Voce tem 1 de {Vaults.Most} baus: fale com o guarda do bau para abrir." : $"Voce tem {count} de {Vaults.Most} baus: escolha com /bau 1 ate /bau {count} e fale com o guarda do bau.").ConfigureAwait(false);
            if (count < Vaults.Most)
            {
                await player.ShowBlueMessageAsync("Quer mais? Compre a Expansao de Bau no MD Shop e use o item.").ConfigureAwait(false);
            }

            return;
        }

        await player.ShowBlueMessageAsync(await Vaults.ChooseAsync(player, int.TryParse(words[1], out var number) ? number : 0).ConfigureAwait(false)).ConfigureAwait(false);
    }
}

/// <summary>The same, as it is spelt.</summary>
[PlugIn]
[Display(Name = "MDx vaults command, accented", Description = "/baú, the same as /bau.")]
[Guid("4e1f7c52-6d2a-4a55-9f6e-8b0c3a9d1e74")]
public class AccentedVaultCommand : VaultCommand
{
    /// <inheritdoc />
    public override string Key => "/baú";
}

/// <summary>The client's side of it (`src/modules/mdx_vaults`): how many there are, and the arrows on the window. Every vault is the extended one.</summary>
[PlugIn]
[Display(Name = "MDx vaults", Description = "Up to fifty vaults an account, all of double size, and the inventory expansions.")]
[Guid("d9a3c6e8-1f47-4b2d-a7c5-3e8b6f0d2a19")]
public sealed class VaultsPlugIn : IModulePacketPlugIn, IPlayerStateChangedPlugIn
{
    /// <inheritdoc />
    public string Key => "mdx_vaults";

    /// <inheritdoc />
    public async ValueTask HandlePacketAsync(Player player, ReadOnlyMemory<byte> payload)
    {
        if (payload.Length > 64 || player is OfflinePlayer || player.SelectedCharacter is not { } character)
        {
            return;
        }

        try
        {
            using var document = JsonDocument.Parse(payload);
            var ask = document.RootElement;
            if (ask.ValueKind != JsonValueKind.Object)
            {
                return;
            }

            if (ask.TryGetProperty("open", out var open) && open.ValueKind == JsonValueKind.Number && open.TryGetInt32(out var number))
            {
                if (await Vaults.OpenAsync(player, number).ConfigureAwait(false) is { Length: > 0 } reason)
                {
                    await player.ShowBlueMessageAsync(reason).ConfigureAwait(false);
                }

                return;
            }

            await using var db = await VaultStore.OpenAsync().ConfigureAwait(false);
            await Vaults.SayAsync(player, new { vaults = await Vaults.CountAsync(player, db).ConfigureAwait(false), extensions = character.InventoryExtensions }).ConfigureAwait(false);
        }
        catch (JsonException)
        {
            // Not from our client.
        }
        catch (Exception ex)
        {
            player.Logger.LogError(ex, "MDx vaults failed for {Player}.", player.Name);
        }
    }

    /// <inheritdoc />
    public ValueTask PlayerStateChangedAsync(Player player, State previousState, State currentState)
    {
        if (previousState == PlayerState.CharacterSelection && currentState == PlayerState.EnteredWorld && player is not OfflinePlayer && player.Account is { IsVaultExtended: false } account)
        {
            account.IsVaultExtended = true;
        }

        return ValueTask.CompletedTask;
    }
}

/// <summary>The Vault Expansion: used from the bag, it gives the account one vault more.</summary>
[PlugIn]
[Display(Name = "MDx vault expansion", Description = "Item 14/163: one vault more for the account, up to fifty.")]
[Guid("8f2d4b60-7a1c-4d9e-b3f8-0c6a5e9d7b42")]
public sealed class VaultExpansionConsumeHandler : BaseConsumeHandlerPlugIn
{
    /// <inheritdoc />
    public override ItemIdentifier Key => new(163, 14);

    /// <inheritdoc />
    public override async ValueTask<bool> ConsumeItemAsync(Player player, Item item, Item? targetItem, FruitUsage fruitUsage)
    {
        if (!this.CheckPreconditions(player, item) || player.Account is not { } account)
        {
            return false;
        }

        await using var db = await VaultStore.OpenAsync().ConfigureAwait(false);
        var count = GmSkins.MastersOf(account).Count > 0 ? 0 : await VaultStore.AddAsync(db, ((IIdentifiable)account).Id, Vaults.Most).ConfigureAwait(false);
        if (count == 0)
        {
            await player.ShowBlueMessageAsync($"Voce ja tem os {Vaults.Most} baus.").ConfigureAwait(false);
            return false;
        }

        await this.ConsumeSourceItemAsync(player, item).ConfigureAwait(false);
        await Vaults.SayAsync(player, new { vaults = count }).ConfigureAwait(false);
        await player.ShowBlueMessageAsync($"Bau novo! Agora voce tem {count}: escolha com /bau {count} e fale com o guarda do bau.").ConfigureAwait(false);
        return true;
    }
}

/// <summary>The Inventory Expansion: used from the bag, it opens 32 squares more for the character, four times at most.</summary>
[PlugIn]
[Display(Name = "MDx inventory expansion", Description = "Item 14/162: 32 more inventory squares for the character, up to four times.")]
[Guid("c6e91d3f-2b58-4f7a-9d04-7e1b8a5c3f26")]
public sealed class InventoryExpansionConsumeHandler : BaseConsumeHandlerPlugIn
{
    private static readonly int Squares = InventoryConstants.RowsOfOneExtension * InventoryConstants.RowSize;

    /// <inheritdoc />
    public override ItemIdentifier Key => new(162, 14);

    /// <inheritdoc />
    public override async ValueTask<bool> ConsumeItemAsync(Player player, Item item, Item? targetItem, FruitUsage fruitUsage)
    {
        if (!this.CheckPreconditions(player, item) || player.SelectedCharacter is not { } character)
        {
            return false;
        }

        if (character.InventoryExtensions >= InventoryConstants.MaximumNumberOfExtensions)
        {
            await player.ShowBlueMessageAsync("Seu inventario ja esta no tamanho maximo.").ConfigureAwait(false);
            return false;
        }

        await this.ConsumeSourceItemAsync(player, item).ConfigureAwait(false);
        character.InventoryExtensions++;
        try
        {
            Grow(player);
            await Vaults.SayAsync(player, new { extensions = character.InventoryExtensions }).ConfigureAwait(false);
            await player.ShowBlueMessageAsync($"Inventario expandido: +{Squares} espacos ({character.InventoryExtensions} de {InventoryConstants.MaximumNumberOfExtensions}). Clique no + do inventario.").ConfigureAwait(false);
        }
        catch (Exception ex) when (ex is MissingMemberException or TargetException or ArgumentException)
        {
            player.Logger.LogError(ex, "MDx: the inventory of {Player} could not grow while he plays.", player.Name);
            await player.ShowBlueMessageAsync("Inventario expandido: saia e entre de novo com o personagem para usar os espacos novos.").ConfigureAwait(false);
        }

        return true;
    }

    /// <summary>
    /// OpenMU sizes the inventory when a character enters. The new squares join the live one here: its item list lets their
    /// slots through (`ItemStorageAdapter`), and one more storage goes behind the extensions it has.
    /// </summary>
    private static void Grow(Player player)
    {
        const BindingFlags hidden = BindingFlags.Instance | BindingFlags.NonPublic | BindingFlags.Public;
        if (player.Inventory is not Storage inventory)
        {
            throw new MissingMemberException(nameof(Player), nameof(Player.Inventory));
        }

        var items = inventory.ItemStorage.Items;
        var size = items.GetType().GetField("_itemSlotCount", hidden) ?? throw new MissingMemberException(items.GetType().Name, "_itemSlotCount");
        var extensions = typeof(Storage).GetProperty(nameof(Storage.Extensions), hidden)?.GetSetMethod(true) ?? throw new MissingMemberException(nameof(Storage), nameof(Storage.Extensions));
        size.SetValue(items, player.InventorySize);
        var known = inventory.Extensions.ToList();
        known.Add(new Storage(Squares, 0, InventoryConstants.FirstExtensionItemSlotIndex + (known.Count * Squares), inventory.ItemStorage));
        extensions.Invoke(inventory, [known]);
    }
}
