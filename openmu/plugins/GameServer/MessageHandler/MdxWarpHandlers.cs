namespace MUnique.OpenMU.GameServer.MessageHandler;

using System.Runtime.InteropServices;
using MUnique.OpenMU.GameLogic;
using MUnique.OpenMU.GameLogic.PlayerActions;
using MUnique.OpenMU.Network.Packets.ClientToServer;
using MUnique.OpenMU.Pathfinding;
using MUnique.OpenMU.Network.PlugIns;
using MUnique.OpenMU.PlugIns;

[PlugIn]
[Display(Name = "MDx warp list")]
[Guid("a46ca5a4-bf93-4a0b-a407-c83c5d2c1d31")]
internal class MdxWarpListHandler : IPacketHandlerPlugIn
{
    public bool IsEncryptionExpected => false;
    public byte Key => WarpCommandRequest.Code;
    public async ValueTask HandlePacketAsync(Player player, Memory<byte> packet)
    {
        WarpCommandRequest request = packet;
        var warp = player.GameContext.Configuration.WarpList?.FirstOrDefault(w => w.Index == request.WarpInfoIndex);
        if (warp is not null && await MdxMapTravel.AllowedAsync(player, warp.Gate).ConfigureAwait(false))
            await new WarpAction().WarpToAsync(player, warp).ConfigureAwait(false);
    }
}

[PlugIn]
[Display(Name = "MDx warp gate")]
[MinimumClient(1, 0, ClientLanguage.Invariant)]
[Guid("d1e6d283-3cfa-4a13-a921-f99623b87d91")]
internal class MdxWarpGateHandler : IPacketHandlerPlugIn
{
    public bool IsEncryptionExpected => false;
    public byte Key => EnterGateRequest.Code;
    public async ValueTask HandlePacketAsync(Player player, Memory<byte> packet)
    {
        if (packet.Length < EnterGateRequest.Length) return;
        EnterGateRequest request = packet;
        if (request.GateNumber == 0)
        {
            await new WizardTeleportAction().TryTeleportWithSkillAsync(player, new Point(request.TeleportTargetX, request.TeleportTargetY)).ConfigureAwait(false);
            return;
        }
        var gate = player.SelectedCharacter?.CurrentMap?.EnterGates.FirstOrDefault(g => g.Number == request.GateNumber);
        if (gate is not null && await MdxMapTravel.AllowedAsync(player, gate.TargetGate).ConfigureAwait(false))
            await new WarpGateAction().EnterGateAsync(player, gate).ConfigureAwait(false);
    }
}

[PlugIn]
[Display(Name = "MDx warp gate 075")]
[Guid("f7a3929e-6bc8-482c-bf9a-88f05b7d843e")]
internal class MdxWarpGate075Handler : IPacketHandlerPlugIn
{
    public bool IsEncryptionExpected => false;
    public byte Key => EnterGateRequest075.Code;
    public async ValueTask HandlePacketAsync(Player player, Memory<byte> packet)
    {
        if (packet.Length < EnterGateRequest075.Length) return;
        EnterGateRequest075 request = packet;
        if (request.GateNumber == 0)
        {
            await new WizardTeleportAction().TryTeleportWithSkillAsync(player, new Point(request.TeleportTargetX, request.TeleportTargetY)).ConfigureAwait(false);
            return;
        }
        var gate = player.SelectedCharacter?.CurrentMap?.EnterGates.FirstOrDefault(g => g.Number == request.GateNumber);
        if (gate is not null && await MdxMapTravel.AllowedAsync(player, gate.TargetGate).ConfigureAwait(false))
            await new WarpGateAction().EnterGateAsync(player, gate).ConfigureAwait(false);
    }
}
