// =====================================================================
//  MU MDx — configuração do site
//  Edite este arquivo para mudar textos, rates, notícias, Pix e contatos.
//  Não precisa mexer no resto do código.
// =====================================================================
window.MDX = {
  nome: 'MU MDx',
  // Ajuste apenas visual do portal. A API continua retornando a contagem real.
  onlineDisplayOffset: 29,
  slogan: 'O Mu web pioneiro, com câmera em primeira pessoa.',
  subtitulo: 'Sem download, sem instalação. Crie sua conta e entre em Lorencia em segundos.',

  // Links do jogo. Deixe vazio ('') para o site descobrir sozinho pelo domínio:
  //   mumdx.com.br  ->  https://play.mumdx.com.br  e  https://register.mumdx.com.br
  linkJogar: '',
  linkCadastro: '',
  // URLs de instaladores nativos, quando disponíveis.
  launchers: { windows: '/downloads/MU-MDx-Launcher.exe', android: '', ios: '' },

  // Informações do servidor (aparecem na seção "Servidor")
  servidor: {
    versao: 'Season 6 Episódio 3',
    experiencia: '50x',
    drop: '40%',
    levelMaximo: '400',
    masterLevel: 'Sim',
    reset: 'Nível 400, até 50 resets, 500 pontos por reset',
    pvp: 'Liberado (com sistema de PK)',
    navegadores: 'Chrome, Edge, Firefox e Opera',
  },

  // Notícias (a primeira aparece em destaque)
  noticias: [
    {
      data: '18/12/2026',
      tag: 'Lançamento',
      titulo: 'MU MDx está chegando!',
      texto: 'O servidor está em fase final de testes. Crie sua conta agora e garanta o seu nome de personagem antes da abertura oficial.',
    },
    {
      data: '18/12/2026',
      tag: 'Novidade',
      titulo: 'Asas de 3º nível e Loren Market',
      texto: 'Asas lendárias, shop dentro do jogo e o mapa de comércio Loren Market para negociar com outros jogadores.',
    },
    {
      data: '18/12/2026',
      tag: 'Segurança',
      titulo: 'Anti-hack no servidor',
      texto: 'Toda ação é validada no servidor. Uso de programas ilegais (speed hack, dupe, bots) resulta em banimento permanente.',
    },
  ],

  // Doação via Pix (voluntária, ajuda a manter o servidor no ar)
  doacao: {
    ativa: true,
    chavePix: 'COLOQUE-SUA-CHAVE-PIX-AQUI',
    nomeRecebedor: 'Madson Danilo',
    texto: 'O MU MDx é gratuito. Se você curte o servidor, pode apoiar com qualquer valor via Pix. Toda doação vai para a hospedagem e para novos conteúdos.',
  },

  // Contatos (deixe '' para esconder)
  contato: {
    whatsapp: '5582982328152',
    discord: 'https://discord.gg/rsatM3p2C',
    instagram: '',
  },

  regras: [
    'Proibido o uso de qualquer programa de terceiros: speed hack, auto-clicker, bots, editores de pacote ou cliente modificado.',
    'Proibido explorar bugs (duplicação de itens, zen, etc.). Encontrou um bug? Reporte à equipe e seja recompensado.',
    'Proibida a venda de contas, itens ou personagens por dinheiro real.',
    'Respeite os outros jogadores e a equipe. Ofensas, racismo e ameaças geram punição.',
    'Não se passe por membro da equipe (GM/ADM). A equipe nunca pede sua senha.',
    'Uma conta por pessoa para eventos com premiação.',
  ],
};
