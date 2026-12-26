// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic;

using System.Runtime.InteropServices;
using MUnique.OpenMU.DataModel;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic.PlugIns;
using MUnique.OpenMU.GameLogic.Views.Inventory;
using MUnique.OpenMU.PlugIns;

/// <summary>
/// Items do not wear out (`openmu/sql/mdx_no_wear.sql`). What did before, or comes from elsewhere worn, is mended for free: all an
/// account has at the character list, before a broken piece could be left out of a character's strength, and an item when it is moved.
/// </summary>
[PlugIn]
[Display(Name = "MDx no wear", Description = "Worn items are mended by themselves, for free.")]
[Guid("a4d61b7e-2c95-4f38-8b0a-7e13c5f9d264")]
public class MdxNoWearPlugIn : IPlayerStateChangedPlugIn, GameLogic.PlugIns.IItemMovedPlugIn
{
    /// <inheritdoc />
    public ValueTask PlayerStateChangedAsync(Player player, State previousState, State currentState)
    {
        if (currentState == PlayerState.CharacterSelection && player.Account is { } account)
        {
            foreach (var item in account.Characters.Select(c => c.Inventory).Append(account.Vault).OfType<ItemStorage>().SelectMany(s => s.Items))
            {
                Mend(item);
            }
        }

        return ValueTask.CompletedTask;
    }

    /// <inheritdoc />
    public async ValueTask ItemMovedAsync(Player player, Item item)
    {
        if (Mend(item))
        {
            await player.InvokeViewPlugInAsync<IItemDurabilityChangedPlugIn>(p => p.ItemDurabilityChangedAsync(item, false)).ConfigureAwait(false);
        }
    }

    private static bool Mend(Item item)
    {
        // The durability of arrows, potions and the like is how many there are.
        if (item.Definition is not { IsAmmunition: false } || !item.IsWearable() || item.Durability >= item.GetMaximumDurabilityOfOnePiece())
        {
            return false;
        }

        item.Durability = item.GetMaximumDurabilityOfOnePiece();
        return true;
    }
}
