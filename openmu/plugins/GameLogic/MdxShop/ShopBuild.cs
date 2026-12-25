// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxShop;

using System.Text.RegularExpressions;
using MUnique.OpenMU.DataModel.Configuration.Items;

/// <summary>What a product offers to choose: nothing, a level and luck, or excellent (a third wing's own) options too.</summary>
internal enum ShopChoice
{
    None,
    Plain,
    Excellent,
    ThirdWing,
}

/// <summary>How a piece of gear was ordered, written "13le3": its level, l for luck, e and the number of each excellent (a third wing's own) option.</summary>
internal sealed record ShopBuild(byte Level, bool Luck, IReadOnlyList<int> Options)
{
    /// <summary>The level sold besides +0; jewelry stops at the highest it has.</summary>
    public const byte TopLevel = 13;

    public static readonly ShopBuild None = new(0, false, []);

    private static readonly Regex Pattern = new("^([0-9]{1,2})(l?)(e[1-6])*$", RegexOptions.CultureInvariant);
    private static readonly HashSet<short> ThirdWings = [36, 37, 38, 39, 40, 43, 50];

    public static bool IsThirdWing(ItemDefinition item) => item.Group == 12 && ThirdWings.Contains(item.Number);

    public static byte TopOf(ItemDefinition item) => Math.Min(TopLevel, item.MaximumItemLevel);

    public static ShopChoice ChoiceOf(ItemDefinition item) =>
        item.ItemSlot is null || item.IsAmmunition || item.MaximumItemLevel == 0 ? ShopChoice.None
        : IsThirdWing(item) ? ShopChoice.ThirdWing
        : OptionOf(item, 1) is not null ? ShopChoice.Excellent
        : ShopChoice.Plain;

    public static IncreasableItemOption? LuckOf(ItemDefinition item) =>
        item.PossibleItemOptions.SelectMany(o => o.PossibleOptions).FirstOrDefault(o => Equals(o.OptionType, ItemOptionTypes.Luck));

    /// <summary>The excellent (a third wing's own) option of that number.</summary>
    public static IncreasableItemOption? OptionOf(ItemDefinition item, int number)
    {
        var type = IsThirdWing(item) ? ItemOptionTypes.Wing : ItemOptionTypes.Excellent;
        return item.PossibleItemOptions.SelectMany(o => o.PossibleOptions).FirstOrDefault(o => Equals(o.OptionType, type) && o.Number == number);
    }

    public static ShopBuild? Parse(string? text)
    {
        if (string.IsNullOrEmpty(text))
        {
            return None;
        }

        return Pattern.Match(text) is { Success: true } match && byte.TryParse(match.Groups[1].Value, out var level)
            ? new(level, match.Groups[2].Length > 0, match.Groups[3].Captures.Select(c => c.Value[1] - '0').ToArray())
            : null;
    }

    /// <summary>Whether a player may order this: +0 or the top level, luck where there is one, one option at most.</summary>
    public bool IsFor(ItemDefinition? item)
    {
        if (item is null || ChoiceOf(item) is ShopChoice.None)
        {
            return this.Level == 0 && !this.Luck && this.Options.Count == 0;
        }

        return (this.Level == 0 || this.Level == TopOf(item)) && (!this.Luck || LuckOf(item) is not null)
            && this.Options.Count <= 1 && this.Options.All(o => OptionOf(item, o) is not null);
    }

    public override string ToString() =>
        this.Level == 0 && !this.Luck && this.Options.Count == 0 ? string.Empty : $"{this.Level}{(this.Luck ? "l" : string.Empty)}{string.Concat(this.Options.Select(o => $"e{o}"))}";
}
