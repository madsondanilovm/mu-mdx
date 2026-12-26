// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameServer.MessageHandler;

using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using Microsoft.Extensions.Logging;
using MUnique.OpenMU.DataModel.Configuration.Items;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic;
using MUnique.OpenMU.GameLogic.MdxPvp;
using MUnique.OpenMU.GameLogic.PlayerActions;
using MUnique.OpenMU.GameLogic.PlayerActions.ItemConsumeActions;
using MUnique.OpenMU.GameLogic.Views.Inventory;
using MUnique.OpenMU.Network.Packets.ClientToServer;
using MUnique.OpenMU.Network.PlugIns;
using MUnique.OpenMU.PlugIns;

/// <summary>
/// OpenMU refuses every potion and scroll while it believes a window or an invitation is open, and says nothing of why: one left open
/// by mistake kept a player from drinking until he came back. Here a dialog is closed first, and an unanswered invitation goes on waiting.
/// It also has one half-second pause for all potions; here life, mana and shield have one each, so drinking one never refuses another.
/// </summary>
[PlugIn]
[Display(Name = "MDx item use", Description = "Potions and scrolls work whatever window or invitation is open, but never during a trade.")]
[Guid("6b1f4e2d-93a7-4c58-b0de-7a25c8f1d936")]
[MinimumClient(6, 3, ClientLanguage.Invariant)]
internal class MdxConsumeItemHandler : IPacketHandlerPlugIn
{
    private static readonly ConditionalWeakTable<Player, DateTime[]> Pauses = new();

    private readonly ItemConsumeAction _consume = new();
    private readonly CloseNpcDialogAction _close = new();

    /// <inheritdoc />
    public bool IsEncryptionExpected => false;

    /// <inheritdoc />
    public byte Key => ConsumeItemRequest.Code;

    /// <inheritdoc />
    public async ValueTask HandlePacketAsync(Player player, Memory<byte> packet)
    {
        ConsumeItemRequest message = packet;
        var fruit = message.FruitConsumption switch
        {
            ConsumeItemRequest.FruitUsage.AddPoints => FruitUsage.AddPoints,
            ConsumeItemRequest.FruitUsage.RemovePoints => FruitUsage.RemovePoints,
            _ => FruitUsage.Undefined,
        };
        var state = player.PlayerState.CurrentState;
        var isInvited = state == PlayerState.PartyRequest || state == PlayerState.GuildRequest || state == PlayerState.TradeRequested;

        // Never with items lying in the chaos machine.
        if (state == PlayerState.NpcDialogOpened && player.TemporaryStorage?.Items.Any() is not true)
        {
            player.Logger.LogInformation("MDx item use: {Player} still had {Npc} open.", player.Name, player.OpenedNpc?.Definition?.Designation);
            await this._close.CloseNpcDialogAsync(player).ConfigureAwait(false);
            if (player.PlayerState.CurrentState == PlayerState.NpcDialogOpened)
            {
                await player.PlayerState.TryAdvanceToAsync(PlayerState.EnteredWorld).ConfigureAwait(false);
            }
        }
        else if (isInvited)
        {
            await player.PlayerState.TryAdvanceToAsync(PlayerState.EnteredWorld).ConfigureAwait(false);
        }

        if (player.PlayerState.CurrentState != PlayerState.EnteredWorld)
        {
            player.Logger.LogWarning("MDx item use: {Player} could not use an item, he is in {State}.", player.Name, player.PlayerState.CurrentState);
        }

        var kind = KindOf(player.Inventory?.GetItem(message.ItemSlot)?.Definition);
        var pauses = Pauses.GetValue(player, _ => new DateTime[3]);
        if (kind >= 0)
        {
            player.PotionCooldownUntil = pauses[kind];
        }

        var item = player.Inventory?.GetItem(message.ItemSlot);
        if (item is not null && MdxFightPotions.For(player, item.Definition) is { } weak)
        {
            await DrinkAsync(player, item, weak).ConfigureAwait(false);
        }
        else
        {
            await this._consume.HandleConsumeRequestAsync(player, message.ItemSlot, message.TargetSlot, fruit).ConfigureAwait(false);
        }

        if (kind >= 0)
        {
            pauses[kind] = player.PotionCooldownUntil;
        }

        if (isInvited && player.PlayerState.CurrentState == PlayerState.EnteredWorld)
        {
            await player.PlayerState.TryAdvanceToAsync(state!).ConfigureAwait(false);
        }
    }

    /// <summary>As OpenMU's `ItemConsumeAction`, with a handler of ours.</summary>
    private static async ValueTask DrinkAsync(Player player, Item item, IItemConsumeHandlerPlugIn handler)
    {
        if (!await handler.ConsumeItemAsync(player, item, null, FruitUsage.Undefined).ConfigureAwait(false))
        {
            await player.InvokeViewPlugInAsync<IRequestedItemConsumptionFailedPlugIn>(p => p.RequestedItemConsumptionFailedAsync()).ConfigureAwait(false);
        }
        else if (item.Durability == 0)
        {
            await player.DestroyInventoryItemAsync(item).ConfigureAwait(false);
        }
        else
        {
            await player.InvokeViewPlugInAsync<IItemDurabilityChangedPlugIn>(p => p.ItemDurabilityChangedAsync(item, true)).ConfigureAwait(false);
        }
    }

    /// <summary>0 life (the complex ones too), 1 mana, 2 shield, -1 for anything else. The client's `potionKind` (src/modules/inventory/potions.ts).</summary>
    private static int KindOf(ItemDefinition? item) => item is not { Group: 14 } ? -1 : item.Number switch
    {
        <= 3 or (>= 38 and <= 40) => 0,
        <= 6 => 1,
        >= 35 and <= 37 => 2,
        _ => -1,
    };
}
