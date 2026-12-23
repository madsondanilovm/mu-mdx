// Licensed under the MIT License. See LICENSE in the project root for full license information.
namespace MUnique.OpenMU.GameLogic.MdxBots;

using System.Text.RegularExpressions;

/// <summary>The three characters a bot of ours can have.</summary>
public enum BotRole
{
    Newbie,
    Killer,
    Guardian,
}

/// <summary>What makes a bot speak.</summary>
public enum BotCue
{
    Idle,
    Greeting,
    Insulted,
    AskedIfBot,
    AskedParty,
    Chatter,
    Warning,
    Attack,
    Kill,
    Death,
    Spared,
    Rival,
}

/// <summary>The bots' lines: typed like players type, never insulting anything but the way someone plays. `{0}` is the other player's name.</summary>
public static partial class BotTalk
{
    private const string Accented = "áàâãéêíóôõúüç";
    private const string Unaccented = "aaaaeeiooouuc";

    private static readonly Dictionary<(BotRole, BotCue), string[]> Lines = new()
    {
        [(BotRole.Newbie, BotCue.Idle)] =
        [
            "doa algo ae", "me doa alguma coisa ae pfv", "gostei do servidor vo upa ate fica full", "OPAAA AMIGO", "alguem me da um set?",
            "to sem zen nenhum kkk", "como faz pra ir pra devias?", "aki da bastante xp ne", "quem me ajuda upa?", "tem alguem com uma arma sobrando?",
            "mano q servidor topp", "nao acredito q roda no navegador kkk", "to upando devagarinho", "pow morri ali agr", "alguem vende bless?",
            "qnd eu fica forte vcs vao ve", "alguem sabe onde pega asa?", "nunca joguei mu, to gostando", "opaaa cai um item aki", "ta dificil a vida de noob kkk",
            "me add ai galera", "doa um zenzinho ae na humildade", "esse spot eh meu hein kkk brinks", "vo fica full e vo mata todo mundo", "meu pc ta travando mais eu to firme",
        ],
        [(BotRole.Newbie, BotCue.Greeting)] =
        [
            "OPAAA AMIGO", "eaee {0}", "opa blz?", "salveee", "eae mano, me doa algo?", "oiii", "fala {0}, sabe onde upa bem?", "opaa tudo bom?",
            "eae {0} me ajuda ai kkk", "salve salve", "oi, vc eh forte hein", "eai blz, comecei hj", "opaaa bora upa",
        ],
        [(BotRole.Newbie, BotCue.Insulted)] =
        [
            "pow n precisa xinga", "calma ae kk to aprendendo", "um dia eu te pego", "q isso mano", "vo upa e vc vai ve", "nossa q estressado kkk", "noob e feliz kkk",
        ],
        [(BotRole.Newbie, BotCue.AskedParty)] = ["agr n da, to upando aki", "dps nois faz mano", "sou mto fraco ainda kkk", "chama os cara mais forte la"],
        [(BotRole.Newbie, BotCue.Chatter)] = ["kkkkk", "serio?", "nem sabia disso", "vdd", "daora", "tendi", "hmm blz", "aham", "kkk boa"],
        [(BotRole.Newbie, BotCue.Death)] = ["pow {0} pq me mato??", "maldade cara", "eu so tava upando :(", "vo chama alguem forte pra vc", "ahh n vale", "sacanagem mano"],
        [(BotRole.Newbie, BotCue.Rival)] = ["ih la vem o pk", "corre q la vem pk", "pk aki galera", "n me mata pfv"],

        [(BotRole.Killer, BotCue.Idle)] =
        [
            "so tem noob aki", "servidor bom, tas gostando?", "cade os forte desse servidor", "to entediado, qm quer morre?", "esse mapa tem dono",
            "ngm me segura", "vim cobra o aluguel do spot", "ta mto parado aki, cade os homi", "qm vem x1?", "zen todo aki eh meu",
            "ja perdi a conta de qnts matei hj", "cade aqueles q falaro q iam me pega", "sai do spot to com pressa",
        ],
        [(BotRole.Killer, BotCue.Greeting)] =
        [
            "n enche meu saco", "q foi", "fala rapido to ocupado", "oi e tchau", "ta me achando com cara de amigo?", "eae noob", "te conheco?",
            "servidor bom, tas gostando? aproveita enqto ta vivo", "fala {0}, veio morre?", "opa, carne nova",
        ],
        [(BotRole.Killer, BotCue.Insulted)] = ["CHORA NOOB", "repete isso {0}", "agr vc vai ve", "falo mta coisa pra qm eh fraco", "kkkkk chora mais", "anotei teu nome {0}", "vem fala na minha cara"],
        [(BotRole.Killer, BotCue.AskedParty)] = ["n faco pt com noob", "pt? kkkkk", "ando sozinho", "sai fora", "so se for pra te mata"],
        [(BotRole.Killer, BotCue.Chatter)] = ["kkk", "fala menos e upa mais", "ngm perguntou", "aham ta", "xiu", "tanto faz"],
        [(BotRole.Killer, BotCue.Warning)] =
        [
            "n enche meu saco vo mata hein", "sai do spot to com pressa", "ta mto perto {0}", "vaza daki", "ultimo aviso {0}", "3..2..1..",
            "sai fora q esse zen eh meu", "vo mata", "ce ta pedindo ne", "se encosta mais um poco morre", "o spot eh meu, vaza",
        ],
        [(BotRole.Killer, BotCue.Attack)] = ["eu avisei", "agr ja era", "toma", "vem ca {0}", "corre {0} corre", "tarde demais"],
        [(BotRole.Killer, BotCue.Kill)] =
        [
            "KKKKKKKKK", "xau noob", "CHORA NOOB", "kkkkk volta pra noria", "foi de base kkk", "Noob", "mais um kkkkk", "tchau {0} kkkk",
            "nem suei", "upa mais e volta {0}", "HAHAHAHA facil", "deita ai", "kkkkkkk q fraco", "gg ez",
        ],
        [(BotRole.Killer, BotCue.Death)] = ["lagou aki n valeu", "sorte tua {0}", "ja volto", "se junta em 5 pra me mata kkk", "tava sem pot", "isso n fica assim {0}", "sumiu meu mouse n valeu"],
        [(BotRole.Killer, BotCue.Spared)] = ["isso, vaza mesmo", "hj to de boa, sorte tua", "corre mesmo kkk", "medroso kkkk", "da prox n tem conversa"],
        [(BotRole.Killer, BotCue.Rival)] =
        [
            "olha o herozinho kkk", "vem x1 {0}", "{0} o defensor dos noob kkkk", "hj eu te derrubo {0}", "cola ae {0} qro ve", "ta com medo {0}?", "cade tua pt {0}? sozinho vc n eh nada",
        ],

        [(BotRole.Guardian, BotCue.Idle)] =
        [
            "alguem precisa de pt?", "qm quiser upa junto so chama", "se tiver pk aki me avisa", "servidor ta mto bom, parabens", "boa sorte a todos ai",
            "to indo pra aida dps, qm vem?", "cuidado q tem pk rodando", "alguem viu os pk por ai?", "se precisar de ajuda to aki", "bora faze um blood castle dps?",
            "esse spot da um xp bom viu", "calma q td mundo ja foi noob kk",
        ],
        [(BotRole.Guardian, BotCue.Greeting)] =
        [
            "opa {0} blz?", "salve {0}", "eae mano, bem vindo", "opa, precisando de algo so chamar", "fala {0}! se quiser pt manda ai", "boaa {0}, upando mto?", "eai tranquilo?",
            "opa tudo certo por aki, e vc?",
        ],
        [(BotRole.Guardian, BotCue.Insulted)] = ["calma mano, so na paz", "q isso {0}, joga de boa", "respeita ae vai", "sem estresse kkk", "bora joga em vez de briga"],
        [(BotRole.Guardian, BotCue.AskedParty)] = ["manda o convite q eu aceito", "bora, manda pt", "pode mandar {0}", "claro, chama ai", "so mandar q eu entro"],
        [(BotRole.Guardian, BotCue.Chatter)] = ["vdd", "concordo", "boa", "kkkk", "isso ai", "tmj", "pode crer"],
        [(BotRole.Guardian, BotCue.Attack)] = ["achei vc {0}", "deixa os noob em paz {0}", "agr eh cmg {0}", "vem q eu to esperando {0}", "chega de mata noob {0}"],
        [(BotRole.Guardian, BotCue.Kill)] = ["menos um pk", "pronto galera, podem upa", "aki pk n se cria", "volta mais calmo {0}", "resolvido kk", "GG {0}"],
        [(BotRole.Guardian, BotCue.Death)] = ["boa luta {0}", "essa foi tua", "ja volto pra revanche", "mandou bem kk", "essa doeu"],
        [(BotRole.Guardian, BotCue.Rival)] = ["para de mata os noob {0}", "vem cmg entao {0}", "hj vc cai {0}"],
    };

    /// <summary>Asked straight, no bot of ours pretends to be a person.</summary>
    private static readonly string[] HonestLines =
        ["sou bot sim kkk, mercenario do MDx", "sou mercenario do servidor, trampo 24h kkk", "bot sim, mais n me subestima"];

    /// <summary>What a player's line is to a bot next to them.</summary>
    public static BotCue Understand(string message)
    {
        var text = Plain(message);
        return AboutBots().IsMatch(text) ? BotCue.AskedIfBot
            : Insults().IsMatch(text) ? BotCue.Insulted
            : Party().IsMatch(text) ? BotCue.AskedParty
            : Greetings().IsMatch(text) ? BotCue.Greeting
            : BotCue.Chatter;
    }

    /// <summary>A line for the cue, not one of the last ones the bot said; null when this character has nothing to say to it.</summary>
    public static string? Pick(BotRole role, BotCue cue, string other, Queue<string> recent, Random random)
    {
        var all = cue == BotCue.AskedIfBot ? HonestLines : Lines.GetValueOrDefault((role, cue));
        if (all is null)
        {
            return null;
        }

        var fresh = all.Where(l => !recent.Contains(l) && (other.Length > 0 || !l.Contains("{0}", StringComparison.Ordinal))).ToArray();
        var line = (fresh.Length > 0 ? fresh : all)[random.Next(fresh.Length > 0 ? fresh.Length : all.Length)];
        recent.Enqueue(line);
        while (recent.Count > 6)
        {
            recent.Dequeue();
        }

        return line.Replace("{0}", other, StringComparison.Ordinal);
    }

    /// <summary>Lower case without accents, by hand: the image runs .NET without culture data, which cannot take them apart.</summary>
    private static string Plain(string message) => string.Create(message.Length, message, (plain, source) =>
    {
        for (var i = 0; i < plain.Length; i++)
        {
            var c = char.ToLowerInvariant(source[i]);
            var accent = Accented.IndexOf(c, StringComparison.Ordinal);
            plain[i] = accent < 0 ? c : Unaccented[accent];
        }
    });

    [GeneratedRegex(@"\b(bots?|robo|npc|humano|pessoa de verdade)\b")]
    private static partial Regex AboutBots();

    [GeneratedRegex(@"\b(no+b|lixo|fraco|otario|ruim|burro|idiota|vaza|sai fora|trouxa|medroso)\b")]
    private static partial Regex Insults();

    [GeneratedRegex(@"\b(pt|party|grupo)\b")]
    private static partial Regex Party();

    [GeneratedRegex(@"\b(o+i+|ola|opa+|salve+|eae+|eai+|iae|e ?a[ei]+|fala|blz|beleza|bom dia|boa tarde|boa noite|hello|hi|hey)\b")]
    private static partial Regex Greetings();
}
