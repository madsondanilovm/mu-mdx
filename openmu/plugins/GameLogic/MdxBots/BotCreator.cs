// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxBots;

using Microsoft.Extensions.Logging;
using MUnique.OpenMU.DataModel;
using MUnique.OpenMU.DataModel.Configuration;
using MUnique.OpenMU.DataModel.Configuration.Items;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic.Attributes;
using MUnique.OpenMU.Persistence;

/// <summary>Creates the accounts of <see cref="BotRoster"/> that are missing.</summary>
internal static class BotCreator
{
    private const byte StrongItemLevel = 9;
    private const byte AverageItemLevel = 5;
    private const int StrongMoney = 20_000_000;
    private const int AverageMoney = 3_000_000;

    public static async ValueTask EnsureAsync(IGameContext gameContext, ILogger logger)
    {
        var generator = BotInternals.NewGenerator(gameContext, logger);
        for (var index = 0; index < BotRoster.Accounts; index++)
        {
            using var context = gameContext.PersistenceContextProvider.CreateNewPlayerContext(gameContext.Configuration);
            var login = BotRoster.LoginName(index);
            if (await context.GetAccountByLoginNameAsync(login).ConfigureAwait(false) is not null)
            {
                continue;
            }

            var account = context.CreateNew<Account>();
            account.LoginName = login;
            account.PasswordHash = BCrypt.Net.BCrypt.HashPassword(Guid.NewGuid().ToString(), 4);
            account.IsBot = true;
            account.Vault = context.CreateNew<ItemStorage>();
            for (byte slot = 0; slot < BotRoster.PerAccount; slot++)
            {
                var profile = BotRoster.All[(index * BotRoster.PerAccount) + slot];
                var characterClass = gameContext.Configuration.CharacterClasses.First(c => c.Number == profile.Class);
                var name = await FreeNameAsync(context, profile.Name).ConfigureAwait(false);
                BotInternals.CreateCharacter(generator, context, account, name, characterClass, profile.Level, slot, gameContext.ExperienceTable);
                if (profile.Role != BotRole.Newbie)
                {
                    var average = BotRoster.Levels(profile.Role);
                    GearUp(gameContext, account.Characters.First(c => c.CharacterSlot == slot), average ? AverageItemLevel : StrongItemLevel, average ? AverageMoney : StrongMoney);
                }
            }

            await context.SaveChangesAsync().ConfigureAwait(false);
            logger.LogInformation("MDx bots: created {Login} with {Names}.", login, string.Join(", ", account.Characters.Select(c => c.Name)));
        }
    }

    /// <summary>The name, or with a digit when a player already has it (ten letters at most).</summary>
    internal static async ValueTask<string> FreeNameAsync(IPlayerContext context, string wanted)
    {
        var name = wanted;
        for (var n = 2; await context.GetAccountByCharacterNameAsync(name).ConfigureAwait(false) is not null; n++)
        {
            name = $"{wanted[..Math.Min(wanted.Length, 9)]}{n % 10}";
        }

        return name;
    }

    /// <summary>The best ordinary set and weapon the character can wear, in place of the starter gear.</summary>
    internal static void GearUp(IGameContext gameContext, Character character, byte itemLevel, int money)
    {
        var inventory = character.Inventory!;
        inventory.Money = money;
        var worn = inventory.Items.Where(i => i.ItemSlot < InventoryConstants.EquippableSlotsCount && i.Definition is { IsAmmunition: false }).ToList();
        var armor = worn.Where(i => i.Definition!.Group is >= 7 and <= 11).ToList();
        var candidates = gameContext.Configuration.Items.Where(d => d.DropsFromMonsters && d.MaximumSockets == 0 && d.QualifiedCharacters.Contains(character.CharacterClass!)).ToList();

        foreach (var weapon in worn.Where(i => i.Definition!.Group <= 5))
        {
            var old = weapon.Definition!;
            Replace(weapon, candidates.Where(d => d.Group == old.Group && !d.IsAmmunition && d.ItemSlot == old.ItemSlot).OrderByDescending(d => d.DropLevel).FirstOrDefault(d => CanWear(character, d, itemLevel)), itemLevel);
        }

        var set = candidates.Where(d => d.Group == 8).OrderByDescending(d => d.DropLevel)
            .FirstOrDefault(chest => armor.All(i => candidates.Any(d => d.Group == i.Definition!.Group && d.Number == chest.Number && CanWear(character, d, itemLevel))));
        foreach (var piece in armor)
        {
            Replace(piece, set is null ? null : candidates.First(d => d.Group == piece.Definition!.Group && d.Number == set.Number), itemLevel);
        }
    }

    private static void Replace(Item item, ItemDefinition? definition, byte itemLevel)
    {
        item.Definition = definition ?? item.Definition;
        item.Level = itemLevel;
        item.Durability = item.Definition!.Durability;
    }

    private static bool CanWear(Character character, ItemDefinition definition, byte itemLevel)
    {
        var item = new TemporaryItem { Definition = definition, Level = itemLevel };
        return definition.Requirements.Select(item.GetRequirement).All(need => need.Value <= StatOf(character, need.Attr));
    }

    private static float StatOf(Character character, AttributeSystem.AttributeDefinition total)
    {
        var stat = total == Stats.TotalStrength ? Stats.BaseStrength
            : total == Stats.TotalAgility ? Stats.BaseAgility
            : total == Stats.TotalVitality ? Stats.BaseVitality
            : total == Stats.TotalEnergy ? Stats.BaseEnergy
            : total == Stats.TotalLeadership ? Stats.BaseLeadership
            : total;
        return character.Attributes.FirstOrDefault(a => a.Definition == stat)?.Value ?? 0;
    }
}
