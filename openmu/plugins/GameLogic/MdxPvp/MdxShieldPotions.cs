// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxPvp;

using System.Runtime.InteropServices;
using MUnique.OpenMU.GameLogic.PlayerActions.ItemConsumeActions;
using MUnique.OpenMU.PlugIns;

/// <summary>
/// OpenMU's large shield potion fills the whole shield, twice a second: nobody could fall. These give a little each
/// (`POTION` in tools/balance/pvp.py), so drinking well wins time and no more. `sql/mdx_support.sql` turns OpenMU's six off.
/// </summary>
[PlugIn]
[Display(Name = "MDx large shield potion", Description = "1% of the shield, twice a second.")]
[Guid("a1f0c9d2-0b7e-4b1f-8f6a-1d3c5e7f9a01")]
public class MdxLargeShieldPotion : ShieldPotionConsumeHandlerPlugIn
{
    /// <inheritdoc />
    public override ItemIdentifier Key => ItemConstants.LargeShieldPotion;

    /// <inheritdoc />
    protected override double RecoverPercentage => 1;
}

/// <summary>The medium one.</summary>
[PlugIn]
[Display(Name = "MDx medium shield potion", Description = "0.75% of the shield, twice a second.")]
[Guid("a1f0c9d2-0b7e-4b1f-8f6a-1d3c5e7f9a02")]
public class MdxMediumShieldPotion : ShieldPotionConsumeHandlerPlugIn
{
    /// <inheritdoc />
    public override ItemIdentifier Key => ItemConstants.MediumShieldPotion;

    /// <inheritdoc />
    protected override double RecoverPercentage => 0.75;
}

/// <summary>The small one.</summary>
[PlugIn]
[Display(Name = "MDx small shield potion", Description = "0.5% of the shield, twice a second.")]
[Guid("a1f0c9d2-0b7e-4b1f-8f6a-1d3c5e7f9a03")]
public class MdxSmallShieldPotion : ShieldPotionConsumeHandlerPlugIn
{
    /// <inheritdoc />
    public override ItemIdentifier Key => ItemConstants.SmallShieldPotion;

    /// <inheritdoc />
    protected override double RecoverPercentage => 0.5;
}

/// <summary>Health and shield in one.</summary>
[PlugIn]
[Display(Name = "MDx large complex potion")]
[Guid("a1f0c9d2-0b7e-4b1f-8f6a-1d3c5e7f9a04")]
public class MdxLargeComplexPotion() : ComplexPotionConsumeHandlerPlugIn(new LargeHealthPotionConsumeHandlerPlugIn(), new MdxLargeShieldPotion())
{
    /// <inheritdoc />
    public override ItemIdentifier Key => ItemConstants.LargeComplexPotion;
}

/// <summary>The medium one.</summary>
[PlugIn]
[Display(Name = "MDx medium complex potion")]
[Guid("a1f0c9d2-0b7e-4b1f-8f6a-1d3c5e7f9a05")]
public class MdxMediumComplexPotion() : ComplexPotionConsumeHandlerPlugIn(new MediumHealthPotionConsumeHandlerPlugIn(), new MdxMediumShieldPotion())
{
    /// <inheritdoc />
    public override ItemIdentifier Key => ItemConstants.MediumComplexPotion;
}

/// <summary>The small one.</summary>
[PlugIn]
[Display(Name = "MDx small complex potion")]
[Guid("a1f0c9d2-0b7e-4b1f-8f6a-1d3c5e7f9a06")]
public class MdxSmallComplexPotion() : ComplexPotionConsumeHandlerPlugIn(new SmallHealthPotionConsumeHandlerPlugIn(), new MdxSmallShieldPotion())
{
    /// <inheritdoc />
    public override ItemIdentifier Key => ItemConstants.SmallComplexPotion;
}
