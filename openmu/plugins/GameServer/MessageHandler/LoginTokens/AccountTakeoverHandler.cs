// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameServer.MessageHandler.LoginTokens;

using System.Text;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic;
using MUnique.OpenMU.GameLogic.LoginTokens;
using MUnique.OpenMU.GameLogic.PlayerActions;
using MUnique.OpenMU.GameServer.MessageHandler.Marketplace;
using MUnique.OpenMU.GameServer.RemoteView;
using MUnique.OpenMU.Network;
using MUnique.OpenMU.Network.Packets;
using MUnique.OpenMU.Network.Xor;
using MUnique.OpenMU.Persistence;
using MUnique.OpenMU.PlugIns;

// Separate encrypted subpackets keep ordinary logins unchanged.
[PlugIn]
[Display(Name = "Password Session Takeover")]
[System.Runtime.InteropServices.Guid("750d2fe9-7fc4-4d47-a0da-6326344dbf06")]
[BelongsToGroup(MarketplaceGroupHandler.GroupKey)]
internal class PasswordTakeoverHandler : ISubPacketHandlerPlugIn
{
    public bool IsEncryptionExpected => true;
    public byte Key => 0x06;
    public ValueTask HandlePacketAsync(Player player, Memory<byte> packet)
        => AccountTakeover.HandleAsync(player, packet, false);
}

[PlugIn]
[Display(Name = "Token Session Takeover")]
[System.Runtime.InteropServices.Guid("cbba76de-16dc-40fd-97b7-bd0f8aa02507")]
[BelongsToGroup(MarketplaceGroupHandler.GroupKey)]
internal class TokenTakeoverHandler : ISubPacketHandlerPlugIn
{
    public bool IsEncryptionExpected => true;
    public byte Key => 0x07;
    public ValueTask HandlePacketAsync(Player player, Memory<byte> packet)
        => AccountTakeover.HandleAsync(player, packet, true);
}

internal static class AccountTakeover
{
    public static async ValueTask HandleAsync(Player player, Memory<byte> packet, bool useToken)
    {
        if (packet.Length < 51 || player.Account is not null) return;
        var nameBytes = packet.Slice(4, 10).ToArray();
        var decryptor = new Xor3Decryptor(0);
        decryptor.Decrypt(nameBytes);
        var username = nameBytes.AsSpan().ExtractString(0, 10, Encoding.UTF8);
        var secret = packet.Slice(14, 32).ToArray();
        var version = ClientVersionResolver.Resolve(packet.Span.Slice(46, 5));
        if (player is RemotePlayer remote) remote.ClientVersion = version;

        // Verify the new connection's credentials before touching any old session.
        AccountState? state;
        string password = string.Empty;
        if (useToken)
        {
            var issued = await LoginTokenStore.Instance.FindAsync(secret).ConfigureAwait(false);
            using var context = player.GameContext.PersistenceContextProvider.CreateNewPlayerContext(player.GameContext.Configuration);
            var account = await context.GetAccountByLoginNameAsync(username).ConfigureAwait(false);
            state = issued is { } token && account is { IsTemplate: false } && account is MUnique.OpenMU.Persistence.IIdentifiable { Id: var id }
                && id == token.AccountId && LoginTokenStore.Fingerprint(account.PasswordHash).AsSpan().SequenceEqual(token.Fingerprint)
                ? account.State : null;
        }
        else
        {
            var passwordBytes = secret.AsSpan(0, 10).ToArray();
            decryptor.Decrypt(passwordBytes);
            password = passwordBytes.AsSpan().ExtractString(0, 10, Encoding.UTF8);
            state = await player.PersistenceContext.AuthenticateAsync(username, password).ConfigureAwait(false);
        }

        if (state is not null && state != AccountState.Banned && state != AccountState.TemporarilyBanned)
        {
            var players = await player.GameContext.GetPlayersAsync().ConfigureAwait(false);
            var previous = players.FirstOrDefault(p => p != player && string.Equals(p.Account?.LoginName, username, StringComparison.OrdinalIgnoreCase));
            if (previous is not null) await previous.DisconnectAsync().ConfigureAwait(false);
        }

        // OpenMU performs its normal validation and reports the final result.
        if (useToken) await new LoginTokenAction().LoginAsync(player, username, secret).ConfigureAwait(false);
        else await new LoginAction().LoginAsync(player, username, password).ConfigureAwait(false);
    }
}
