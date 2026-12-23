// <copyright file="VoiceRelayPlugIn.cs" company="MUnique">
// Licensed under the MIT License. See LICENSE file in the project root for full license information.
// </copyright>

namespace MUnique.OpenMU.GameLogic.Voice;

using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Text.Json;
using MUnique.OpenMU.GameLogic.Modules;
using MUnique.OpenMU.GameLogic.PlugIns;
using MUnique.OpenMU.GameLogic.Views.Modules;
using MUnique.OpenMU.PlugIns;

/// <summary>Relays WebRTC negotiation only between opted-in nearby players.</summary>
[PlugIn]
[Display(Name = "MDx Voice", Description = "Opt-in nearby voice signaling.")]
[Guid("d516fb66-25af-4c9e-9124-e8398cd4579f")]
public sealed class VoiceRelayPlugIn : IModulePacketPlugIn, IObjectRemovedFromMapPlugIn
{
    private const int Range = 12;
    private const int MaxPacket = 16384;
    private static readonly object Gate = new();
    private static readonly Dictionary<Player, Session> Sessions = new();

    private sealed class Session
    {
        public long Seen = Stopwatch.GetTimestamp();
        public long Window = Stopwatch.GetTimestamp();
        public int Signals;
    }

    /// <inheritdoc />
    public string Key => "mdx_voice";

    /// <inheritdoc />
    public async ValueTask HandlePacketAsync(Player player, ReadOnlyMemory<byte> payload)
    {
        if (payload.Length is < 2 or > MaxPacket || player.CurrentMap is not { } map)
        {
            return;
        }

        try
        {
            using var doc = JsonDocument.Parse(payload, new JsonDocumentOptions { MaxDepth = 8 });
            var root = doc.RootElement;
            if (root.ValueKind != JsonValueKind.Object || !root.TryGetProperty("op", out var op))
            {
                return;
            }

            Player? recipient = null;
            byte[]? answer = null;
            lock (Gate)
            {
                foreach (var stale in Sessions.Where(p => Stopwatch.GetElapsedTime(p.Value.Seen) > TimeSpan.FromSeconds(15)).Select(p => p.Key).ToArray())
                {
                    Sessions.Remove(stale);
                }

                switch (op.GetString())
                {
                    case "leave":
                        Sessions.Remove(player);
                        return;
                    case "join":
                        if (!Sessions.ContainsKey(player) && Sessions.Count >= 64)
                        {
                            answer = JsonSerializer.SerializeToUtf8Bytes(new { kind = "full" });
                            break;
                        }
                        Sessions[player] = new Session();
                        goto case "sync";
                    case "sync":
                        if (!Sessions.TryGetValue(player, out var session))
                        {
                            return;
                        }
                        session.Seen = Stopwatch.GetTimestamp();
                        var peers = map.GetAttackablesInRange(player.Position, Range).OfType<Player>()
                            .Where(p => p != player && Sessions.ContainsKey(p)).Select(p => p.Name).Distinct().ToArray();
                        answer = JsonSerializer.SerializeToUtf8Bytes(new { kind = "peers", self = player.Name, peers });
                        break;
                    case "signal":
                        if (!Sessions.TryGetValue(player, out var sender)
                            || !root.TryGetProperty("target", out var target) || target.ValueKind != JsonValueKind.String
                            || !root.TryGetProperty("data", out var data) || data.ValueKind != JsonValueKind.Object)
                        {
                            return;
                        }
                        if (Stopwatch.GetElapsedTime(sender.Window) >= TimeSpan.FromSeconds(1))
                        {
                            sender.Window = Stopwatch.GetTimestamp();
                            sender.Signals = 0;
                        }
                        if (++sender.Signals > 30)
                        {
                            return;
                        }
                        recipient = map.GetAttackablesInRange(player.Position, Range).OfType<Player>()
                            .FirstOrDefault(p => p != player && p.Name == target.GetString() && Sessions.ContainsKey(p));
                        if (recipient is null)
                        {
                            return;
                        }
                        answer = JsonSerializer.SerializeToUtf8Bytes(new { kind = "signal", from = player.Name, data });
                        break;
                }
            }

            if (answer is not null)
            {
                await (recipient ?? player).InvokeViewPlugInAsync<IModulePacketViewPlugIn>(
                    p => p.SendModulePacketAsync(this.Key, answer)).ConfigureAwait(false);
            }
        }
        catch (JsonException)
        {
            // Invalid signaling is ignored.
        }
        catch (InvalidOperationException)
        {
            // A field had an unexpected JSON type.
        }
    }

    /// <inheritdoc />
    public ValueTask ObjectRemovedFromMapAsync(GameMap map, ILocateable removedObject)
    {
        if (removedObject is Player player)
        {
            lock (Gate)
            {
                Sessions.Remove(player);
            }
        }
        return ValueTask.CompletedTask;
    }
}
