// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxVault;

using System.Runtime.CompilerServices;
using System.Text.Json;
using Microsoft.Extensions.Logging;
using MUnique.OpenMU.DataModel;
using MUnique.OpenMU.DataModel.Configuration;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic.Marketplace;
using MUnique.OpenMU.GameLogic.NPC;
using MUnique.OpenMU.GameLogic.Views.Modules;
using MUnique.OpenMU.GameLogic.Views.Vault;
using MUnique.OpenMU.Persistence;
using Npgsql;

/// <summary>
/// An account's vaults: up to fifty, each as large as OpenMU's extended one. One is open at a time, as the vault NPC's
/// (`Player.Vault`), so moving items, zen and the pin are all OpenMU's own code. See ../../../readme.md.
/// </summary>
internal static class Vaults
{
    public const int Most = 50;

    /// <summary>The client draws two sheets of fifteen rows: what we put in never lies across both.</summary>
    private static readonly int SheetRows = InventoryConstants.WarehouseSize / InventoryConstants.RowSize;

    private static readonly ConditionalWeakTable<Player, State> States = new();

    public static ValueTask SayAsync(Player player, object answer)
    {
        var bytes = JsonSerializer.SerializeToUtf8Bytes(answer);
        return player.InvokeViewPlugInAsync<IModulePacketViewPlugIn>(p => p.SendModulePacketAsync("mdx_vaults", bytes));
    }

    public static async ValueTask<int> CountAsync(Player player, NpgsqlConnection db) =>
        player.Account is not { } account ? 1
        : GmSkins.MastersOf(account).Count > 0 ? Most
        : await VaultStore.CountAsync(db, ((IIdentifiable)account).Id).ConfigureAwait(false);

    /// <summary>Opens a vault wherever the player stands, or in place of the one that is open. The reason when it does not.</summary>
    public static async ValueTask<string> OpenAsync(Player player, int number)
    {
        if (player.Account is not { } account || player.CurrentMap is not { } map || !player.IsAlive)
        {
            return "Agora nao da para abrir o bau.";
        }

        var state = States.GetValue(player, _ => new State());
        await state.Gate.WaitAsync().ConfigureAwait(false);
        try
        {
            await using var db = await VaultStore.OpenAsync().ConfigureAwait(false);
            var count = await CountAsync(player, db).ConfigureAwait(false);
            if (number < 1 || number > count)
            {
                return number is > 0 and <= Most
                    ? $"Voce tem {count} de {Most} baus. Compre a Expansao de Bau no MD Shop e use-a para abrir o /bau {count + 1}."
                    : $"Use /bau 1 ate /bau {count}.";
            }

            if (player.GameContext.Configuration.Monsters.FirstOrDefault(m => m.NpcWindow == NpcWindow.VaultStorage) is not { } keeper)
            {
                return "Agora nao da para abrir o bau.";
            }

            var isSwitch = player.PlayerState.CurrentState == PlayerState.NpcDialogOpened && player.OpenedNpc?.Definition.NpcWindow == NpcWindow.VaultStorage;
            if (!isSwitch && !await player.PlayerState.TryAdvanceToAsync(PlayerState.NpcDialogOpened).ConfigureAwait(false))
            {
                return "Feche a janela, a troca ou a loja aberta antes de abrir o bau.";
            }

            try
            {
                var storage = await StorageAsync(player, account, state, db, number).ConfigureAwait(false);
                player.OpenedNpc = new NonPlayerCharacter(new MonsterSpawnArea { MonsterDefinition = keeper }, keeper, map);
                player.Vault = new Storage(InventoryConstants.WarehouseSize * 2, storage);
            }
            catch
            {
                player.Vault = null;
                player.OpenedNpc = null;
                await player.PlayerState.TryAdvanceToAsync(PlayerState.EnteredWorld).ConfigureAwait(false);
                throw;
            }
        }
        catch (Exception ex)
        {
            player.Logger.LogError(ex, "MDx vaults: {Player} could not open {Number}.", player.Name, number);
            return "O bau nao abriu. Tente de novo.";
        }
        finally
        {
            state.Gate.Release();
        }

        await player.InvokeViewPlugInAsync<IShowVaultPlugIn>(p => p.ShowVaultAsync()).ConfigureAwait(false);
        return string.Empty;
    }

    /// <summary>Whatever opened it (the NPC too): puts a game master's gear in at the first time and tells the client which one it is.</summary>
    public static async ValueTask BeforeShownAsync(Player player)
    {
        if (player.Vault is not { } vault || player.Account is not { } account)
        {
            return;
        }

        var number = 1;
        if (States.TryGetValue(player, out var state) && state.Loaded.FirstOrDefault(l => ReferenceEquals(l.Value, vault.ItemStorage)) is { Value: not null } open)
        {
            number = open.Key;
        }

        try
        {
            await using var db = await VaultStore.OpenAsync().ConfigureAwait(false);
            foreach (var wizard in GmSkins.MastersOf(account))
            {
                await GiftAsync(player, vault, ((IIdentifiable)account).Id, db, number, wizard).ConfigureAwait(false);
            }

            await SayAsync(player, new { vault = number, vaults = await CountAsync(player, db).ConfigureAwait(false) }).ConfigureAwait(false);
        }
        catch (Exception ex)
        {
            // The vault itself opens all the same.
            player.Logger.LogError(ex, "MDx vaults: {Player}'s number {Number} was not told.", player.Name, number);
        }
    }

    private static async ValueTask<ItemStorage> StorageAsync(Player player, Account account, State state, NpgsqlConnection db, int number)
    {
        if (number == 1)
        {
            return account.Vault ??= player.PersistenceContext.CreateNew<ItemStorage>();
        }

        // Loaded once a session: its items live in the player's own context from then on, saved with everything else of his.
        if (state.Loaded.TryGetValue(number, out var known))
        {
            return known;
        }

        var accountId = ((IIdentifiable)account).Id;
        var id = await VaultStore.StorageAsync(db, accountId, number).ConfigureAwait(false);
        ItemStorage storage;
        if (id == Guid.Empty)
        {
            // In the database before it is named: a name never points at nothing.
            storage = player.PersistenceContext.CreateNew<ItemStorage>();
            if (!await player.SaveProgressAsync().ConfigureAwait(false))
            {
                await player.PersistenceContext.DeleteAsync(storage).ConfigureAwait(false);
                throw new InvalidOperationException("The new vault could not be saved.");
            }

            await VaultStore.NameAsync(db, accountId, number, ((IIdentifiable)storage).Id).ConfigureAwait(false);
        }
        else
        {
            storage = await LoadAsync(player, id).ConfigureAwait(false) ?? throw new InvalidOperationException($"Vault {id} is gone.");
        }

        return state.Loaded[number] = storage;
    }

    /// <summary>As the marketplace takes a box over (MarketplaceEscrowAction.AdoptAsync).</summary>
    private static async ValueTask<ItemStorage?> LoadAsync(Player player, Guid id)
    {
        var configuration = player.GameContext.Configuration;
        using var loader = player.GameContext.PersistenceContextProvider.CreateNewTypedContext(typeof(ItemStorage), true, configuration);
        if (await loader.GetByIdAsync<ItemStorage>(id).ConfigureAwait(false) is not { } storage)
        {
            return null;
        }

        loader.Detach(storage);
        foreach (var item in storage.Items)
        {
            loader.Detach(item);
            MarketplaceEscrowAction.Rehome(item, configuration);
        }

        player.PersistenceContext.Attach(storage);
        return storage;
    }

    private static async ValueTask GiftAsync(Player player, IStorage vault, Guid account, NpgsqlConnection db, int number, bool wizard)
    {
        if (await VaultStore.IsGiftedAsync(db, account, number, wizard).ConfigureAwait(false))
        {
            return;
        }

        var added = 0;
        foreach (var definition in GmSkins.For(player.GameContext.Configuration, number, wizard))
        {
            var item = GmSkins.Best(player.PersistenceContext, definition);
            if (await PlaceAsync(vault, item).ConfigureAwait(false))
            {
                added++;
            }
            else
            {
                await player.PersistenceContext.DeleteAsync(item).ConfigureAwait(false);
            }
        }

        // None: the rules with the new items have not run yet. They come at a later opening.
        if (added > 3 && await player.SaveProgressAsync().ConfigureAwait(false))
        {
            await VaultStore.GiftedAsync(db, account, number, wizard).ConfigureAwait(false);
            player.Logger.LogInformation("MDx vaults: {Count} pieces for {Player} in vault {Number}.", added, player.Name, number);
        }
    }

    private static async ValueTask<bool> PlaceAsync(IStorage vault, Item item)
    {
        for (var row = 0; row < SheetRows * 2; row++)
        {
            for (var column = 0; (row % SheetRows) + item.Definition!.Height <= SheetRows && column + item.Definition.Width <= InventoryConstants.RowSize; column++)
            {
                if (await vault.AddItemAsync((byte)((row * InventoryConstants.RowSize) + column), item).ConfigureAwait(false))
                {
                    return true;
                }
            }
        }

        return false;
    }

    private sealed class State
    {
        public SemaphoreSlim Gate { get; } = new(1);

        public Dictionary<int, ItemStorage> Loaded { get; } = [];
    }
}
