// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic;

using System.Collections.Concurrent;
using Microsoft.Extensions.Logging;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic.NPC;
using MUnique.OpenMU.GameLogic.PlugIns;
using MUnique.OpenMU.GameLogic.PlugIns.ChatCommands;
using MUnique.OpenMU.GameLogic.PlugIns.ChatCommands.Arguments;
using MUnique.OpenMU.GameLogic.Views.World;
using MUnique.OpenMU.Pathfinding;
using MUnique.OpenMU.PlugIns;
using Nito.AsyncEx;

/// <summary>Where the owner put the NPCs of the map, kept over restarts. An NPC is known by its map, number and original tile.</summary>
internal static class NpcPlaces
{
    private static readonly SemaphoreSlim Gate = new(1);
    private static ConcurrentDictionary<(short Map, short Npc, byte X, byte Y), Point>? places;

    private static (short Map, short Npc, byte X, byte Y) KeyOf(NonPlayerCharacter npc) =>
        ((short)npc.CurrentMap.MapId, npc.Definition.Number, npc.SpawnArea.X1, npc.SpawnArea.Y1);

    public static async ValueTask<Point?> OfAsync(NonPlayerCharacter npc) =>
        (await LoadAsync().ConfigureAwait(false)).TryGetValue(KeyOf(npc), out var place) ? place : null;

    /// <summary>Null puts it back to its original tile.</summary>
    public static async ValueTask SetAsync(NonPlayerCharacter npc, Point? place)
    {
        var known = await LoadAsync().ConfigureAwait(false);
        var key = KeyOf(npc);
        (string, object?)[] values = [("m", key.Map), ("n", key.Npc), ("ox", (short)key.X), ("oy", (short)key.Y), ("x", (short)(place?.X ?? 0)), ("y", (short)(place?.Y ?? 0))];
        await using var db = await MdxDb.OpenAsync().ConfigureAwait(false);
        if (place is { } to)
        {
            await db.RunAsync("""
                INSERT INTO mu_plugins.npc_place(map, npc, from_x, from_y, x, y) VALUES (@m,@n,@ox,@oy,@x,@y)
                ON CONFLICT (map, npc, from_x, from_y) DO UPDATE SET x = EXCLUDED.x, y = EXCLUDED.y
                """, values).ConfigureAwait(false);
            known[key] = to;
        }
        else
        {
            await db.RunAsync("DELETE FROM mu_plugins.npc_place WHERE map=@m AND npc=@n AND from_x=@ox AND from_y=@oy", values[..4]).ConfigureAwait(false);
            known.TryRemove(key, out _);
        }
    }

    private static async ValueTask<ConcurrentDictionary<(short Map, short Npc, byte X, byte Y), Point>> LoadAsync()
    {
        if (places is { } ready)
        {
            return ready;
        }

        await Gate.WaitAsync().ConfigureAwait(false);
        try
        {
            if (places is null)
            {
                await using var db = await MdxDb.OpenAsync().ConfigureAwait(false);
                await db.RunAsync("""
                    CREATE SCHEMA IF NOT EXISTS mu_plugins;
                    CREATE TABLE IF NOT EXISTS mu_plugins.npc_place (
                        map smallint NOT NULL, npc smallint NOT NULL, from_x smallint NOT NULL, from_y smallint NOT NULL,
                        x smallint NOT NULL, y smallint NOT NULL, PRIMARY KEY (map, npc, from_x, from_y));
                    """).ConfigureAwait(false);
                var rows = await db.ListAsync("SELECT map, npc, from_x, from_y, x, y FROM mu_plugins.npc_place", r =>
                    KeyValuePair.Create((r.GetInt16(0), r.GetInt16(1), (byte)r.GetInt16(2), (byte)r.GetInt16(3)), new Point((byte)r.GetInt16(4), (byte)r.GetInt16(5)))).ConfigureAwait(false);
                places = new ConcurrentDictionary<(short Map, short Npc, byte X, byte Y), Point>(rows);
            }

            return places;
        }
        finally
        {
            Gate.Release();
        }
    }
}

/// <summary>Puts a moved NPC on its place whenever its map comes up.</summary>
[PlugIn]
[Display(Name = "MDx NPC places", Description = "Keeps the NPCs where the owner moved them with /movenpc.")]
[System.Runtime.InteropServices.Guid("a3f7c1de-2a63-4b0f-8a4c-51f4f7be2c90")]
public class NpcPlacesPlugIn : IObjectAddedToMapPlugIn
{
    /// <inheritdoc />
    public ValueTask ObjectAddedToMapAsync(GameMap map, ILocateable addedObject)
    {
        // Only once the map has finished adding it: moving it from inside that call would wait for itself.
        if (addedObject is NonPlayerCharacter npc and not Monster)
        {
            _ = Task.Run(() => PlaceAsync(map, npc));
        }

        return ValueTask.CompletedTask;
    }

    private static async Task PlaceAsync(GameMap map, NonPlayerCharacter npc)
    {
        try
        {
            if (await NpcPlaces.OfAsync(npc).ConfigureAwait(false) is { } place && npc.Position != place)
            {
                await Task.Delay(500).ConfigureAwait(false);
                await map.MoveAsync(npc, place, new AsyncLock(), MoveType.Teleport).ConfigureAwait(false);
            }
        }
        catch (Exception ex)
        {
            Console.Error.WriteLine($"MDx NPC places: {npc.Definition.Number} stays where it was. {ex.Message}");
        }
    }
}

/// <summary>`/movenpc id x y`: the owner, and nobody else, moves an NPC in sight for good; to 0 0 it goes back to its original tile.</summary>
[PlugIn]
[Display(Name = "MDx Move NPC")]
[System.Runtime.InteropServices.Guid("6d54eb60-9aa0-4e67-8c31-adeb6d5b6501")]
[ChatCommandHelp("/movenpc", typeof(MoveMonsterCommandArgs), CharacterStatus.GameMaster)]
internal class MoveNpcCommand : ChatCommandPlugInBase<MoveMonsterCommandArgs>
{
    public override string Key => "/movenpc";

    public override CharacterStatus MinCharacterStatusRequirement => CharacterStatus.GameMaster;

    protected override async ValueTask DoHandleCommandAsync(Player player, MoveMonsterCommandArgs args)
    {
        if (player.CurrentMap is not { } map)
        {
            return;
        }

        if (!MdxOwner.Plays(player))
        {
            await player.ShowBlueMessageAsync("So o dono do servidor pode mover NPCs.").ConfigureAwait(false);
            return;
        }

        var npc = player.ObservingBuckets.SelectMany(b => b).OfType<NonPlayerCharacter>().FirstOrDefault(n => n.Id == (ushort)args.Id && n is not Monster);
        var back = args is { X: 0, Y: 0 };
        if (npc is null || (!back && !map.Terrain.WalkMap[args.X, args.Y]))
        {
            await player.ShowBlueMessageAsync("NPC nao encontrado ou lugar invalido.").ConfigureAwait(false);
            return;
        }

        var target = back ? new Point(npc.SpawnArea.X1, npc.SpawnArea.Y1) : args.Coordinates;
        await NpcPlaces.SetAsync(npc, back ? null : target).ConfigureAwait(false);
        await map.MoveAsync(npc, target, new AsyncLock(), MoveType.Teleport).ConfigureAwait(false);
        player.Logger.LogInformation("MDx NPC places: {Name} moved {Npc} to {Target}.", player.Name, npc.Definition.Designation, target);
        await player.ShowBlueMessageAsync(back ? "NPC de volta ao lugar original." : "NPC movido e salvo.").ConfigureAwait(false);
    }
}
