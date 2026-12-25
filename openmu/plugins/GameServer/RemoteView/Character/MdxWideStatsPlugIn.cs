// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameServer.RemoteView.Character;

using System.Reflection;
using System.Runtime.InteropServices;
using Microsoft.Extensions.Logging;
using MUnique.OpenMU.AttributeSystem;
using MUnique.OpenMU.GameLogic.Attributes;
using MUnique.OpenMU.GameLogic.Views.Character;
using MUnique.OpenMU.Network;
using MUnique.OpenMU.Network.Packets.ServerToClient;
using MUnique.OpenMU.Network.PlugIns;
using MUnique.OpenMU.PlugIns;

/// <summary>
/// Health, shield, mana and AG in the 32-bit packets our client reads. The Season 6 ones have 16 bits, so a Dark
/// Knight's Swell Life past 65535 health showed as next to none. Changes within <see cref="Gather"/> go out as one,
/// and the last one always does.
/// </summary>
[PlugIn]
[Display(Name = "MDx wide stats", Description = "Sends health, shield, mana and AG over 65535 as they are.")]
[Guid("2f6f0f6c-91b5-4f1d-8a34-6d0f2b7c55e1")]
[MinimumClient(6, 3, ClientLanguage.Invariant)]
public class MdxWideStatsPlugIn : IUpdateStatsPlugIn
{
    private const int Maximum = 1;
    private const int Current = 2;

    private static readonly TimeSpan Gather = TimeSpan.FromMilliseconds(40);
    private static readonly HashSet<AttributeDefinition> Maximums = [Stats.MaximumHealth, Stats.MaximumShield, Stats.MaximumMana, Stats.MaximumAbility];
    private static readonly HashSet<AttributeDefinition> Currents =
        [Stats.CurrentHealth, Stats.CurrentShield, Stats.CurrentMana, Stats.CurrentAbility, Stats.AttackSpeed, Stats.MagicSpeed];

    /// <summary>`RemotePlayer.Connection` is internal to OpenMU, see ModulePacketViewPlugIn.</summary>
    private static readonly PropertyInfo ConnectionProperty =
        typeof(RemotePlayer).GetProperty("Connection", BindingFlags.Instance | BindingFlags.NonPublic | BindingFlags.Public)
        ?? throw new MissingMemberException(nameof(RemotePlayer), "Connection");

    private readonly RemotePlayer _player;
    private int _changed;
    private int _sending;

    public MdxWideStatsPlugIn(RemotePlayer player) => this._player = player;

    /// <inheritdoc />
    public ValueTask UpdateStatsAsync(AttributeDefinition attribute, float value)
    {
        var kind = Maximums.Contains(attribute) ? Maximum : Currents.Contains(attribute) ? Current : 0;
        if (kind != 0)
        {
            Interlocked.Or(ref this._changed, kind);
            if (Interlocked.Exchange(ref this._sending, 1) == 0)
            {
                _ = this.SendAsync();
            }
        }

        return ValueTask.CompletedTask;
    }

    private static uint Whole(float value) => value > 0 ? (uint)value : 0;

    private async Task SendAsync()
    {
        try
        {
            do
            {
                try
                {
                    await Task.Delay(Gather).ConfigureAwait(false);
                    var changed = Interlocked.Exchange(ref this._changed, 0);
                    if (this._player.Attributes is not { } stats || ConnectionProperty.GetValue(this._player) is not IConnection { Connected: true } connection)
                    {
                        return;
                    }

                    if ((changed & Maximum) != 0)
                    {
                        await connection.SendMaximumStatsExtendedAsync(
                            Whole(stats[Stats.MaximumHealth]), Whole(stats[Stats.MaximumShield]), Whole(stats[Stats.MaximumMana]), Whole(stats[Stats.MaximumAbility])).ConfigureAwait(false);
                    }

                    if ((changed & Current) != 0)
                    {
                        await connection.SendCurrentStatsExtendedAsync(
                            Whole(stats[Stats.CurrentHealth]), Whole(stats[Stats.CurrentShield]), Whole(stats[Stats.CurrentMana]), Whole(stats[Stats.CurrentAbility]),
                            (ushort)stats[Stats.AttackSpeed], (ushort)stats[Stats.MagicSpeed]).ConfigureAwait(false);
                    }
                }
                finally
                {
                    Volatile.Write(ref this._sending, 0);
                }
            }
            while (Volatile.Read(ref this._changed) != 0 && Interlocked.Exchange(ref this._sending, 1) == 0);
        }
        catch (Exception ex)
        {
            this._player.Logger.LogDebug(ex, "MDx wide stats: not sent to {Player}.", this._player.Name);
        }
    }
}
