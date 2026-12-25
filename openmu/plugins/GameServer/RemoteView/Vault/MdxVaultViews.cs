// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameServer.RemoteView.Vault;

using System.Reflection;
using System.Runtime.InteropServices;
using MUnique.OpenMU.DataModel.Configuration;
using MUnique.OpenMU.GameLogic;
using MUnique.OpenMU.GameLogic.MdxVault;
using MUnique.OpenMU.GameLogic.Views.NPC;
using MUnique.OpenMU.GameLogic.Views.Vault;
using MUnique.OpenMU.Network;
using MUnique.OpenMU.Network.Packets.ServerToClient;
using MUnique.OpenMU.Network.PlugIns;
using MUnique.OpenMU.PlugIns;

/// <summary>OpenMU's ShowVaultPlugIn, with the number of the vault told first.</summary>
[PlugIn]
[Display(Name = "MDx show vault", Description = "Shows whichever of the account's vaults is open.")]
[Guid("1d7c0e95-4a3b-4f68-b2d9-6f5e8c1a7b03")]
[MinimumClient(6, 3, ClientLanguage.Invariant)]
public class MdxShowVaultPlugIn : IShowVaultPlugIn
{
    private readonly RemotePlayer _player;

    public MdxShowVaultPlugIn(RemotePlayer player) => this._player = player;

    /// <inheritdoc />
    public async ValueTask ShowVaultAsync()
    {
        await Vaults.BeforeShownAsync(this._player).ConfigureAwait(false);
        if (this._player.Vault is not { } vault)
        {
            return;
        }

        await this._player.InvokeViewPlugInAsync<IOpenNpcWindowPlugIn>(p => p.OpenNpcWindowAsync(NpcWindow.VaultStorage)).ConfigureAwait(false);
        await this._player.InvokeViewPlugInAsync<IShowMerchantStoreItemListPlugIn>(p => p.ShowMerchantStoreItemListAsync(vault.ItemStorage.Items, StoreKind.Normal)).ConfigureAwait(false);
        await this._player.InvokeViewPlugInAsync<IUpdateVaultMoneyPlugIn>(p => p.UpdateVaultMoneyAsync(true)).ConfigureAwait(false);
        await this._player.InvokeViewPlugInAsync<IUpdateVaultStatePlugIn>(p => p.UpdateStateAsync()).ConfigureAwait(false);
    }
}

/// <summary>The zen of the vault that is open: OpenMU's own reads the account's first one.</summary>
[PlugIn]
[Display(Name = "MDx vault money", Description = "Shows the zen of the vault that is open.")]
[Guid("a27e5d14-8c09-4b7f-93e6-2f0d9b4c6a58")]
[MinimumClient(6, 3, ClientLanguage.Invariant)]
public class MdxVaultMoneyPlugIn : IUpdateVaultMoneyPlugIn
{
    /// <summary>`RemotePlayer.Connection` is internal to OpenMU, see ModulePacketViewPlugIn.</summary>
    private static readonly PropertyInfo ConnectionProperty =
        typeof(RemotePlayer).GetProperty("Connection", BindingFlags.Instance | BindingFlags.NonPublic | BindingFlags.Public)
        ?? throw new MissingMemberException(nameof(RemotePlayer), "Connection");

    private readonly RemotePlayer _player;

    public MdxVaultMoneyPlugIn(RemotePlayer player) => this._player = player;

    /// <inheritdoc />
    public async ValueTask UpdateVaultMoneyAsync(bool success)
    {
        if (ConnectionProperty.GetValue(this._player) is IConnection connection)
        {
            var stored = this._player.Vault?.ItemStorage.Money ?? this._player.Account?.Vault?.Money ?? 0;
            await connection.SendVaultMoneyUpdateAsync(success, success ? (uint)stored : 0, success ? (uint)this._player.Money : 0).ConfigureAwait(false);
        }
    }
}
