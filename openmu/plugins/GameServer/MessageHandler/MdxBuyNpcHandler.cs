namespace MUnique.OpenMU.GameServer.MessageHandler;

using System.Runtime.InteropServices;
using MUnique.OpenMU.DataModel;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic;
using MUnique.OpenMU.GameLogic.PlayerActions.Items;
using MUnique.OpenMU.GameLogic.PlugIns;
using MUnique.OpenMU.GameLogic.Views.Inventory;
using MUnique.OpenMU.Network.Packets.ClientToServer;
using MUnique.OpenMU.PlugIns;

[PlugIn]
[Display(Name = "MDx NPC purchase")]
[Guid("5a206d72-8a3e-42c8-b695-1898dbabf715")]
internal class MdxBuyNpcHandler : IPacketHandlerPlugIn
{
    public bool IsEncryptionExpected => false;
    public byte Key => BuyItemFromNpcRequest.Code;

    public async ValueTask HandlePacketAsync(Player player, Memory<byte> packet)
    {
        BuyItemFromNpcRequest request = packet;
        var merchant = player.OpenedNpc;
        var source = merchant?.Definition?.MerchantStore?.Items.FirstOrDefault(i => i.ItemSlot == request.ItemSlot);
        if (source?.Definition is not { } definition)
        {
            await new BuyNpcItemAction().BuyItemAsync(player, request.ItemSlot).ConfigureAwait(false);
            return;
        }
        var price = await MdxNpcPrices.GetAsync(definition.Group, definition.Number).ConfigureAwait(false);
        if (price is null)
        {
            await new BuyNpcItemAction().BuyItemAsync(player, request.ItemSlot).ConfigureAwait(false);
            return;
        }

        if (player.Inventory is null) return;
        var stack = source.IsStackable() ? player.Inventory.Items.FirstOrDefault(i => source.CanCompletelyStackOn(i)) : null;
        var slot = stack is null ? player.Inventory.CheckInvSpace(source) : null;
        if (stack is null && slot is null)
        {
            await player.ShowBlueMessageAsync("Inventário cheio.").ConfigureAwait(false);
            return;
        }
        if (!player.TryRemoveMoney(price.Value))
        {
            await player.ShowBlueMessageAsync($"Preço: {price.Value} zen.").ConfigureAwait(false);
            await player.InvokeViewPlugInAsync<IUpdateMoneyPlugIn>(p => p.UpdateMoneyAsync()).ConfigureAwait(false);
            return;
        }
        if (stack is not null)
        {
            stack.Durability += source.Durability;
            await player.InvokeViewPlugInAsync<IItemDurabilityChangedPlugIn>(p => p.ItemDurabilityChangedAsync(stack, false)).ConfigureAwait(false);
            await player.InvokeViewPlugInAsync<IBuyNpcItemFailedPlugIn>(p => p.BuyNpcItemFailedAsync()).ConfigureAwait(false);
        }
        else
        {
            var item = player.PersistenceContext.CreateNew<Item>();
            item.AssignValues(source);
            item.ItemSlot = (byte)slot!.Value;
            await player.InvokeViewPlugInAsync<INpcItemBoughtPlugIn>(p => p.NpcItemBoughtAsync(item)).ConfigureAwait(false);
            await player.Inventory.AddItemAsync(item).ConfigureAwait(false);
            player.GameContext.PlugInManager.GetPlugInPoint<IItemBoughtFromMerchantPlugIn>()?.ItemBought(player, item, source, merchant!);
        }
        await player.InvokeViewPlugInAsync<IUpdateMoneyPlugIn>(p => p.UpdateMoneyAsync()).ConfigureAwait(false);
    }
}
