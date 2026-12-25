// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxVault;

using MUnique.OpenMU.DataModel.Configuration;
using MUnique.OpenMU.DataModel.Configuration.Items;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.Persistence;

/// <summary>
/// The game masters' own gear: fifty skins of it for the Blade Master and fifty for the Grand Master, a skin a vault.
/// The numbers are those of `sql/mdx_gm_skins.sql` and of the client's `versions/shared/items/mdxSkins.ts`.
/// </summary>
internal static class GmSkins
{
    public const int Count = 50;
    private const int FirstNumber = 110;
    private const int FirstWing = 300;

    /// <summary>The characters whose account has every vault, and the class whose gear waits in them.</summary>
    private static readonly (string Name, bool Wizard)[] Masters = [("MD", false), ("Pesadelow", true)];

    /// <summary>Whether it is one of them: they are never sold.</summary>
    public static bool Is(ItemDefinition item) => item.Group is 0 or (>= 5 and <= 11)
        ? item.Number is >= FirstNumber and < FirstNumber + (2 * Count)
        : item.Group == 12 && item.Number is >= FirstWing and < FirstWing + (2 * Count);

    /// <summary>The classes (wizard or not) of the game masters on the account; none for anybody else.</summary>
    public static IReadOnlyList<bool> MastersOf(Account account) => Masters
        .Where(m => account.Characters.Any(c => c.CharacterStatus >= CharacterStatus.GameMaster && string.Equals(c.Name, m.Name, StringComparison.OrdinalIgnoreCase)))
        .Select(m => m.Wizard).ToList();

    /// <summary>What waits in a vault, the largest pieces first: they have to fit.</summary>
    public static IEnumerable<ItemDefinition> For(GameConfiguration configuration, int vault, bool wizard)
    {
        var skin = vault - 1;
        var worn = FirstNumber + skin + (wizard ? Count : 0);
        var weapon = (byte)(wizard ? 5 : 0);
        IEnumerable<(byte Group, int Number)> pieces =
        [
            (weapon, FirstNumber + Count + skin), (12, FirstWing + skin + (wizard ? Count : 0)), (weapon, FirstNumber + skin), (weapon, FirstNumber + skin),
            (8, worn), (7, worn), (9, worn), (10, worn), (11, worn), (6, worn), (13, 8), (13, 9), (13, wizard ? 12 : 13),
        ];
        return pieces.Select(p => configuration.Items.FirstOrDefault(i => i.Group == p.Group && i.Number == p.Number)).Where(i => i is not null)!;
    }

    /// <summary>The best there is of it: the top level, luck, the highest additional option and every excellent (a wing's own) one.</summary>
    public static Item Best(IContext context, ItemDefinition definition)
    {
        var item = context.CreateNew<Item>();
        item.Definition = definition;
        item.Level = Math.Min((byte)15, definition.MaximumItemLevel);
        item.HasSkill = definition.Skill is not null;
        var options = definition.PossibleItemOptions.SelectMany(o => o.PossibleOptions).ToList();
        foreach (var option in options.Where(o => Equals(o.OptionType, ItemOptionTypes.Luck) || Equals(o.OptionType, ItemOptionTypes.Excellent) || Equals(o.OptionType, ItemOptionTypes.Wing)))
        {
            Add(option, 0);
        }

        // A third wing has three to choose from: number 3 is the one for damage or wizardry.
        var additional = options.Where(o => Equals(o.OptionType, ItemOptionTypes.Option)).ToList();
        if ((additional.FirstOrDefault(o => o.Number == 3) ?? additional.FirstOrDefault()) is { } best)
        {
            Add(best, best.LevelDependentOptions.Select(l => l.Level).DefaultIfEmpty(1).Where(l => l <= 4).DefaultIfEmpty(1).Max());
        }

        item.Durability = item.GetMaximumDurabilityOfOnePiece();
        return item;

        void Add(IncreasableItemOption option, int level)
        {
            var link = context.CreateNew<ItemOptionLink>();
            link.ItemOption = option;
            link.Level = level;
            item.ItemOptions.Add(link);
        }
    }
}
