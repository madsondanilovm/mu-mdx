namespace MUnique.OpenMU.GameLogic;

using MUnique.OpenMU.DataModel.Entities;
using MUnique.OpenMU.GameLogic.PlugIns.ChatCommands;
using MUnique.OpenMU.Persistence;
using MUnique.OpenMU.Persistence.EntityFramework;
using MUnique.OpenMU.PlugIns;
using Npgsql;

internal static class MdxNpcPrices
{
    private static readonly SemaphoreSlim Gate = new(1);
    private static Dictionary<(int Group, int Number), int>? prices;

    private static NpgsqlConnection Connection() => new(new ConfigFileDatabaseConnectionStringProvider()
        .GetConnectionSetting(typeof(EntityDataContext)).ConnectionString);

    private static async Task EnsureAsync(NpgsqlConnection db)
    {
        await using var cmd = new NpgsqlCommand("""
            CREATE SCHEMA IF NOT EXISTS mu_plugins;
            CREATE TABLE IF NOT EXISTS mu_plugins.npc_price (
                item_group integer NOT NULL, item_number integer NOT NULL,
                price integer NOT NULL CHECK (price >= 0),
                PRIMARY KEY (item_group, item_number))
            """, db);
        await cmd.ExecuteNonQueryAsync().ConfigureAwait(false);
    }

    private static async Task LoadAsync(NpgsqlConnection db)
    {
        if (prices is not null) return;
        await EnsureAsync(db).ConfigureAwait(false);
        await using var cmd = new NpgsqlCommand("SELECT item_group,item_number,price FROM mu_plugins.npc_price", db);
        await using var reader = await cmd.ExecuteReaderAsync().ConfigureAwait(false);
        var loaded = new Dictionary<(int, int), int>();
        while (await reader.ReadAsync().ConfigureAwait(false))
            loaded[(reader.GetInt32(0), reader.GetInt32(1))] = reader.GetInt32(2);
        prices = loaded;
    }

    internal static async Task<int?> GetAsync(int group, int number)
    {
        await Gate.WaitAsync().ConfigureAwait(false);
        try
        {
            if (prices is null)
            {
                await using var db = Connection();
                await db.OpenAsync().ConfigureAwait(false);
                await LoadAsync(db).ConfigureAwait(false);
            }
            return prices!.TryGetValue((group, number), out var price) ? price : null;
        }
        finally { Gate.Release(); }
    }

    internal static async Task<Dictionary<(int Group, int Number), int>> AllAsync()
    {
        await Gate.WaitAsync().ConfigureAwait(false);
        try
        {
            if (prices is null)
            {
                await using var db = Connection();
                await db.OpenAsync().ConfigureAwait(false);
                await LoadAsync(db).ConfigureAwait(false);
            }
            return new(prices!);
        }
        finally { Gate.Release(); }
    }

    internal static async Task SetAsync(int group, int number, int price)
    {
        await Gate.WaitAsync().ConfigureAwait(false);
        try
        {
            await using var db = Connection();
            await db.OpenAsync().ConfigureAwait(false);
            await LoadAsync(db).ConfigureAwait(false);
            await using var cmd = new NpgsqlCommand(price < 0
                ? "DELETE FROM mu_plugins.npc_price WHERE item_group=@g AND item_number=@n"
                : "INSERT INTO mu_plugins.npc_price VALUES (@g,@n,@p) ON CONFLICT (item_group,item_number) DO UPDATE SET price=EXCLUDED.price", db);
            cmd.Parameters.AddWithValue("g", group);
            cmd.Parameters.AddWithValue("n", number);
            if (price >= 0) cmd.Parameters.AddWithValue("p", price);
            await cmd.ExecuteNonQueryAsync().ConfigureAwait(false);
            if (price < 0) prices!.Remove((group, number));
            else prices![(group, number)] = price;
        }
        finally { Gate.Release(); }
    }
}

public class MdxNpcPriceArgs : ArgumentsBase
{
    [Argument("group")] public int Group { get; set; }
    [Argument("number")] public int Number { get; set; }
    [Argument("price")] public int Price { get; set; }
}

[PlugIn]
[Display(Name = "MDx NPC prices")]
[System.Runtime.InteropServices.Guid("e01539dc-861b-4f70-923c-678095db64ed")]
[ChatCommandHelp("/npcprice", typeof(MdxNpcPriceArgs), CharacterStatus.GameMaster)]
internal class MdxNpcPriceCommand : ChatCommandPlugInBase<MdxNpcPriceArgs>
{
    public override string Key => "/npcprice";
    public override CharacterStatus MinCharacterStatusRequirement => CharacterStatus.GameMaster;

    protected override async ValueTask DoHandleCommandAsync(Player player, MdxNpcPriceArgs args)
    {
        if (player.SelectedCharacter?.CharacterStatus < CharacterStatus.GameMaster) return;
        if (args.Group is < 0 or > 15 || args.Number is < 0 or > 511 || args.Price < -1)
        {
            await player.ShowBlueMessageAsync("Uso: /npcprice grupo numero preço (-1 restaura)").ConfigureAwait(false);
            return;
        }
        await MdxNpcPrices.SetAsync(args.Group, args.Number, args.Price).ConfigureAwait(false);
        await player.ShowBlueMessageAsync(args.Price < 0 ? "Preço padrão restaurado." : $"Preço NPC atualizado: {args.Price} zen.").ConfigureAwait(false);
    }
}
