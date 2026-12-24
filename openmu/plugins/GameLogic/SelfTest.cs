namespace MUnique.OpenMU.GameLogic;
using System.Runtime.InteropServices;
using MUnique.OpenMU.GameLogic.Attributes;
using MUnique.OpenMU.GameLogic.Offline;
using MUnique.OpenMU.GameLogic.PlugIns;
using MUnique.OpenMU.PlugIns;
[PlugIn]
[Guid("a1f2a6de-54b7-4b0e-9c39-0a7e6d2f8b99")]
public class SelfTest : IPeriodicTaskPlugIn
{
    private static int done;
    private static readonly DateTime Start = DateTime.UtcNow.AddSeconds(15);
    public async ValueTask ExecuteTaskAsync(GameContext g)
    {
        if (g is not IGameServerContext { Id: 0 } || DateTime.UtcNow < Start || Interlocked.Exchange(ref done, 1) == 1) return;
        foreach (var (login, name) in new[] { ("Pesadelo", "Pesadelow"), ("madsondan", "MD") })
        {
            try
            {
                var p = new OfflinePlayer(g);
                var ok = await p.InitializeAsync(login, name);
                var a = p.Attributes!;
                Console.WriteLine($"ZZ {name} ok={ok} class={p.SelectedCharacter!.CharacterClass!.Name} gm={p.SelectedCharacter.CharacterStatus} hp={a[Stats.MaximumHealth]} sd={a[Stats.MaximumShield]} def={a[Stats.DefensePvm]} rate={a[Stats.DefenseRatePvm]} wiz={a[Stats.MaximumWizBaseDmg]} skills={p.SkillList!.Skills.Count()} items={p.Inventory!.Items.Count()} worn={p.Inventory.EquippedItems.Count()}");
                foreach (var i in p.Inventory.Items.Where(i => i.Definition!.Number >= 100 && i.Definition.Group is >= 7 and <= 11).Take(5))
                    Console.WriteLine($"ZZ  {i.Definition!.Name} slot={i.ItemSlot} wearable={i.Definition.QualifiedCharacters.Contains(p.SelectedCharacter.CharacterClass)} meets={p.CompliesRequirements(i)} sets={i.Definition.PossibleItemSetGroups.Count} dur={i.Durability}/{i.GetMaximumDurabilityOfOnePiece()}");
            }
            catch (Exception ex) { Console.WriteLine("ZZ FAIL " + ex); }
        }
    }
    public void ForceStart() { }
}
