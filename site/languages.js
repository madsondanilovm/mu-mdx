(function () {
  const select = document.querySelector('#site-language');
  const translations = {
    'Menu': ['Menu', 'Menú'], 'Informações': ['Information', 'Información'],
    'Jogadores e Guilds': ['Players and guilds', 'Jugadores y gremios'],
    'Início': ['Home', 'Inicio'], 'Notícias': ['News', 'Noticias'], 'Servidor': ['Server', 'Servidor'],
    'Doação': ['Donate', 'Donación'], 'Regras': ['Rules', 'Reglas'], 'Criar conta': ['Create account', 'Crear cuenta'],
    'Jogar agora': ['Play now', 'Jugar ahora'], '▶ Jogar agora': ['▶ Play now', '▶ Jugar ahora'],
    'Criar conta grátis': ['Create free account', 'Crear cuenta gratis'],
    'Novo por aqui?': ['New here?', '¿Nuevo por aquí?'], 'Crie sua conta grátis': ['Create your free account', 'Crea tu cuenta gratis'],
    'Escolha um login e uma senha, sem e-mail. Depois é só entrar e criar seu personagem.': ['Pick a login and a password, no e-mail. Then sign in and create your character.', 'Elige un usuario y una contraseña, sin correo. Luego entra y crea tu personaje.'],
    'Já tenho conta, quero entrar': ['I have an account, let me in', 'Ya tengo cuenta, quiero entrar'],
    'Online agora': ['Online now', 'Conectados ahora'], 'Contas': ['Accounts', 'Cuentas'],
    'Personagens': ['Characters', 'Personajes'], 'Direto no navegador': ['Play in your browser', 'Directo en el navegador'],
    'Nada para baixar ou instalar. Abriu, jogou.': ['No download or installation needed.', 'Sin descargas ni instalación.'],
    'Asas de 3º nível': ['Third-level wings', 'Alas de nivel 3'],
    'Tormenta, Ilusão, Ruína e outras asas lendárias.': ['Storm, Illusion, Ruin and other legendary wings.', 'Tormenta, Ilusión, Ruina y otras alas legendarias.'],
    'Mapa de comércio para negociar com outros jogadores.': ['A trading map to trade with other players.', 'Mapa de comercio para negociar con otros jugadores.'],
    'Anti-hack': ['Anti-cheat', 'Antitrampas'],
    'Servidor autoritativo: o que vale é o que o servidor decide.': ['The server validates game actions.', 'El servidor valida las acciones del juego.'],
    'Fique por dentro': ['Stay informed', 'Mantente al día'], 'Itens lendários': ['Legendary items', 'Objetos legendarios'],
    'Equipe seu herói': ['Equip your hero', 'Equipa a tu héroe'], 'Informações': ['Information', 'Información'],
    'O servidor': ['The server', 'El servidor'], 'Como começar': ['Getting started', 'Cómo empezar'],
    'Crie sua conta': ['Create your account', 'Crea tu cuenta'], 'Clique em Jogar agora': ['Click Play now', 'Pulsa Jugar ahora'],
    'Crie seu personagem': ['Create your character', 'Crea tu personaje'], 'Divirta-se!': ['Have fun!', '¡Diviértete!'],
    ' — leva 10 segundos, só login e senha.': [' — just a login and password.', ' — solo necesitas usuario y contraseña.'],
    ' — o jogo abre no navegador.': [' — the game opens in your browser.', ' — el juego se abre en el navegador.'],
    ' — Dark Knight, Dark Wizard, Elf, MG, Dark Lord, Summoner ou Rage Fighter.': [' — Dark Knight, Dark Wizard, Elf, MG, Dark Lord, Summoner or Rage Fighter.', ' — Dark Knight, Dark Wizard, Elf, MG, Dark Lord, Summoner o Rage Fighter.'],
    ' — primeira vez carrega os gráficos; depois é bem mais rápido.': [' — the first load downloads graphics.', ' — la primera carga descarga los gráficos.'],
    'Os mais fortes': ['The strongest', 'Los más fuertes'], 'Jogadores': ['Players', 'Jugadores'],
    'Personagem': ['Character', 'Personaje'], 'Classe': ['Class', 'Clase'], 'Membros': ['Members', 'Miembros'],
    'Pontos': ['Points', 'Puntos'], 'Apoie o servidor': ['Support the server', 'Apoya al servidor'],
    'Doação via Pix': ['Donate via Pix', 'Donación por Pix'], 'Chave Pix': ['Pix key', 'Clave Pix'],
    'Copiar chave': ['Copy key', 'Copiar clave'], 'Jogo limpo': ['Fair play', 'Juego limpio'],
    'Versão': ['Version', 'Versión'], 'Experiência': ['Experience', 'Experiencia'],
    'Level máximo': ['Max level', 'Nivel máximo'], 'Navegadores': ['Browsers', 'Navegadores'],
    'Carregando ranking…': ['Loading ranking…', 'Cargando ranking…'], 'Carregando…': ['Loading…', 'Cargando…'],
    'O Mu web pioneiro, com câmera em primeira pessoa.': ['The pioneering web MU, with a first-person camera.', 'El MU web pionero, con cámara en primera persona.'],
    'Sem download, sem instalação. Crie sua conta e entre em Lorencia em segundos.': ['Create an account and enter Lorencia in seconds.', 'Crea tu cuenta y entra en Lorencia en segundos.'],
  };
  let lang = 'pt';
  try { lang = localStorage.getItem('mdx-site-language') || navigator.language.slice(0, 2); } catch {}
  if (!['pt', 'en', 'es'].includes(lang)) lang = 'pt';
  const originals = new WeakMap();
  function translate(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.parentElement?.closest('script,style,select')) continue;
      if (!originals.has(node)) originals.set(node, node.nodeValue);
      const original = originals.get(node);
      const trimmed = original.trim();
      const exact = translations[original];
      const pair = exact || translations[trimmed];
      const value = lang === 'pt' || !pair ? original : exact ? pair[lang === 'en' ? 0 : 1]
        : original.replace(trimmed, pair[lang === 'en' ? 0 : 1]);
      if (node.nodeValue !== value) node.nodeValue = value;
    }
  }
  function launcher() {
    const ua = navigator.userAgent;
    const platform = /Android/i.test(ua) ? 'android' : /iPhone|iPad|iPod/i.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'ios' : 'windows';
    const labels = {
      pt: ['Instalar launcher', 'Abrir jogo', 'Abra o jogo e use Opções → Instalar app. No iPhone, use Compartilhar → Adicionar à Tela de Início.'],
      en: ['Install launcher', 'Open game', 'Open the game and use Options → Install app. On iPhone, use Share → Add to Home Screen.'],
      es: ['Instalar launcher', 'Abrir juego', 'Abre el juego y usa Opciones → Instalar app. En iPhone, usa Compartir → Añadir a pantalla de inicio.'],
    }[lang];
    const url = window.MDX?.launchers?.[platform];
    document.querySelector('#launcher-title').textContent = labels[0];
    document.querySelector('#launcher-help').textContent = url
      ? ({ pt: 'Launcher nativo para Windows. O jogo abre no navegador.', en: 'Native Windows launcher. The game opens in your browser.', es: 'Launcher nativo para Windows. El juego se abre en el navegador.' }[lang])
      : labels[2];
    const link = document.querySelector('#launcher-link');
    link.textContent = url ? ({ pt: 'Baixar launcher', en: 'Download launcher', es: 'Descargar launcher' }[lang]) : labels[1];
    link.href = url || (window.MDX?.linkJogar || document.querySelector('.js-jogar').href);
  }
  function apply() {
    document.documentElement.lang = lang;
    select.value = lang;
    translate(document.body);
    launcher();
    document.querySelectorAll('.js-jogar, .js-cadastro').forEach(a => {
      const url = new URL(a.href);
      url.searchParams.set('lang', lang);
      a.href = url.toString();
    });
    try { localStorage.setItem('mdx-site-language', lang); } catch {}
  }
  select.addEventListener('change', () => { lang = select.value; apply(); });
  apply();
  new MutationObserver(records => {
    if (lang === 'pt') return;
    for (const record of records) for (const node of record.addedNodes) {
      if (node.nodeType === Node.ELEMENT_NODE) translate(node);
      else if (node.nodeType === Node.TEXT_NODE) {
        const original = node.nodeValue;
        originals.set(node, original);
        const pair = translations[original.trim()];
        if (pair) node.nodeValue = original.replace(original.trim(), pair[lang === 'en' ? 0 : 1]);
      }
    }
  }).observe(document.body, { childList: true, subtree: true });
})();
