// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic;

using MUnique.OpenMU.DataModel.Configuration.Items;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic.Attributes;
using MUnique.OpenMU.GameLogic.PlugIns.ChatCommands;
using MUnique.OpenMU.PlugIns;

/// <summary>`/fenrir`: a game master's golden Horn of Fenrir at his feet. `/item` cannot write the Fenrir options.</summary>
[PlugIn]
[Display(Name = "MDx golden Fenrir for game masters")]
[System.Runtime.InteropServices.Guid("5f0b7a52-6c1d-4f0e-9d0a-6a3c1f2e7d41")]
internal class MdxGmFenrirCommand : IChatCommandPlugIn
{
    private const int PetGroup = 13;
    private const int HornOfFenrir = 37;

    public string Key => "/fenrir";
    public CharacterStatus MinCharacterStatusRequirement => CharacterStatus.GameMaster;

    public async ValueTask HandleCommandAsync(Player player, string command)
    {
        if (player.SelectedCharacter is not { CharacterStatus: >= CharacterStatus.GameMaster } || player.CurrentMap is not { } map
            || player.GameContext.Configuration.Items.FirstOrDefault(d => d.Group == PetGroup && d.Number == HornOfFenrir) is not { } horn)
        {
            return;
        }

        var item = new TemporaryItem { Definition = horn, Durability = horn.Durability, HasSkill = horn.Skill is not null };
        foreach (var option in horn.PossibleItemOptions.SelectMany(o => o.PossibleOptions).Where(o => Equals(o.OptionType, ItemOptionTypes.GoldFenrir)))
        {
            item.ItemOptions.Add(new ItemOptionLink { ItemOption = option });
        }

        await map.AddAsync(new DroppedItem(item, map.Terrain.GetRandomCoordinate(player.Position, 1), map, player)).ConfigureAwait(false);
        await player.ShowBlueMessageAsync("Fenrir dourado aos seus pes: pegue e equipe no lugar do pet.").ConfigureAwait(false);
    }
}
