// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxShop;

using System.Globalization;
using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic.PlugIns.ChatCommands;
using MUnique.OpenMU.Persistence;
using MUnique.OpenMU.PlugIns;

/// <summary>`/coins name amount`: a game master sends MD Coins, as the shop's "send" page does.</summary>
[PlugIn]
[Display(Name = "MDx coins for game masters")]
[System.Runtime.InteropServices.Guid("b0c1f6b4-2f0e-4c55-9d0c-7a4a3f3c9e18")]
internal class MdxCoinsCommand : IChatCommandPlugIn
{
    public string Key => "/coins";
    public CharacterStatus MinCharacterStatusRequirement => CharacterStatus.GameMaster;

    public async ValueTask HandleCommandAsync(Player player, string command)
    {
        if (!MdxOwner.Gives(player) || player.Account is not IIdentifiable account)
        {
            return;
        }

        var words = command.Split(' ', StringSplitOptions.RemoveEmptyEntries);
        if (words.Length != 3 || !long.TryParse(words[2], NumberStyles.None, CultureInfo.InvariantCulture, out var amount))
        {
            await player.ShowBlueMessageAsync("Use: /coins nick quantidade").ConfigureAwait(false);
            return;
        }

        await using var db = await ShopStore.OpenAsync().ConfigureAwait(false);
        var error = await MdxShopPlugIn.SendCoinsAsync(player, account.Id, db, words[1], amount).ConfigureAwait(false);
        await player.ShowBlueMessageAsync(error switch
        {
            "" => $"{amount} MD Coins enviados para {words[1]}.",
            "nobody" => $"Nao existe jogador com o nick {words[1]}.",
            "self" => "Esse personagem e da sua propria conta.",
            _ => "Quantidade invalida: de 1 a 10000000.",
        }).ConfigureAwait(false);
    }
}
