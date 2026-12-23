namespace MUnique.OpenMU.GameLogic;

using System.Runtime.InteropServices;
using System.Text.Json;
using MUnique.OpenMU.GameLogic.Modules;
using MUnique.OpenMU.GameLogic.Views.Modules;
using MUnique.OpenMU.PlugIns;

[PlugIn]
[Display(Name = "MDx NPC price query")]
[Guid("c23b8d4f-2365-44d4-a2fc-f93ebeaad618")]
public sealed class MdxNpcPriceQuery : IModulePacketPlugIn
{
    public string Key => "mdx_npcprice";

    public async ValueTask HandlePacketAsync(Player player, ReadOnlyMemory<byte> payload)
    {
        if (payload.Length > 64 || player.CurrentMap is null || player.OpenedNpc is null) return;
        var prices = await MdxNpcPrices.AllAsync().ConfigureAwait(false);
        var answer = JsonSerializer.SerializeToUtf8Bytes(prices.Select(p => new { group = p.Key.Group, number = p.Key.Number, price = p.Value }));
        await player.InvokeViewPlugInAsync<IModulePacketViewPlugIn>(p => p.SendModulePacketAsync(Key, answer)).ConfigureAwait(false);
    }
}
