// MU MDx — site. Lê config.js e busca ranking/status na API do servidor.
(function () {
  const C = window.MDX || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const fmt = (n) => (typeof n === 'number' ? n.toLocaleString('pt-BR') : '–');

  // ---------- links do jogo ----------
  function gameLinks() {
    const { protocol, hostname, port } = location;
    const isIp = /^\d+\.\d+\.\d+\.\d+$/.test(hostname) || hostname === 'localhost';
    if (isIp) {
      // Modo IP do instalador: cliente na porta 80, cadastro na 8081.
      return { jogar: `${protocol}//${hostname}/`, cadastro: `${protocol}//${hostname}:8081/` };
    }
    const base = hostname.replace(/^www\./, '');
    return { jogar: `https://play.${base}/`, cadastro: `https://register.${base}/` };
  }
  const auto = gameLinks();
  const linkJogar = C.linkJogar || auto.jogar;
  const linkCadastro = C.linkCadastro || auto.cadastro;
  $$('.js-jogar').forEach((a) => (a.href = linkJogar));
  $$('.js-cadastro').forEach((a) => (a.href = linkCadastro));

  // ---------- textos ----------
  $('#slogan').textContent = C.slogan || '';
  $('#subtitulo').textContent = C.subtitulo || '';
  $('#ano').textContent = new Date().getFullYear();

  // notícias
  const news = C.noticias || [];
  $('#news').innerHTML = news
    .map((n, i) => `
      <article class="news-card${i === 0 ? ' featured' : ''}">
        <div class="news-meta"><span class="tag">${esc(n.tag)}</span><span>${esc(n.data)}</span></div>
        <h3>${esc(n.titulo)}</h3>
        <p>${esc(n.texto)}</p>
      </article>`)
    .join('');

  // informações do servidor
  const labels = {
    versao: 'Versão', experiencia: 'Experiência', drop: 'Drop', levelMaximo: 'Level máximo',
    masterLevel: 'Master Level', reset: 'Reset', pvp: 'PvP', navegadores: 'Navegadores',
  };
  $('#info').innerHTML = Object.entries(C.servidor || {})
    .map(([k, v]) => `<tr><td>${esc(labels[k] || k)}</td><td>${esc(v)}</td></tr>`)
    .join('');

  // regras
  $('#rules').innerHTML = (C.regras || []).map((r) => `<li>${esc(r)}</li>`).join('');

  // doação
  const d = C.doacao || {};
  if (!d.ativa) $$('[data-if="doacao"]').forEach((el) => el.classList.add('hidden'));
  $('#doacao-texto').textContent = d.texto || '';
  $('#pix-chave').textContent = d.chavePix || '';
  $('#pix-nome').textContent = d.nomeRecebedor ? `Recebedor: ${d.nomeRecebedor}` : '';
  $('#pix-copiar').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(d.chavePix || ''); toast('Chave Pix copiada!'); }
    catch { toast('Não deu para copiar. Selecione a chave e copie manualmente.'); }
  });

  // contatos
  const ct = C.contato || {};
  const links = [];
  if (ct.whatsapp) links.push(`<a class="btn btn-ghost" href="https://wa.me/${esc(ct.whatsapp)}" target="_blank" rel="noopener">WhatsApp</a>`);
  if (ct.discord) links.push(`<a class="btn btn-ghost" href="${esc(ct.discord)}" target="_blank" rel="noopener">Discord</a>`);
  if (ct.instagram) links.push(`<a class="btn btn-ghost" href="${esc(ct.instagram)}" target="_blank" rel="noopener">Instagram</a>`);
  $('#contatos').innerHTML = links.join('');

  // ---------- menu mobile ----------
  const nav = $('.nav'), btn = $('.menu-btn');
  btn.addEventListener('click', () => { const o = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', o); });
  const groups = $$('.nav-group');
  groups.forEach(group => group.addEventListener('toggle', () => {
    if (group.open) groups.filter(other => other !== group).forEach(other => { other.open = false; });
  }));
  $$('.nav a').forEach((a) => a.addEventListener('click', () => {
    nav.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
    groups.forEach(group => { group.open = false; });
  }));
  document.addEventListener('click', e => {
    if (!nav.contains(e.target)) groups.forEach(group => { group.open = false; });
  });

  // ---------- toast ----------
  let tt;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2200);
  }

  // ---------- API (ranking / status) ----------
  const API = '/api/register';
  async function get(path) {
    const r = await fetch(API + path, { headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }

  async function loadStatus() {
    const pill = $('#status-pill'), txt = $('#status-text');
    try {
      const s = await get('/status');
      const online = s.serverUp ? Math.max(30, s.online + (C.onlineDisplayOffset || 0)) : 0;
      $('#st-online').textContent = fmt(online);
      $('#st-contas').textContent = fmt(s.accounts);
      $('#st-chars').textContent = fmt(s.characters);
      $('#st-guilds').textContent = fmt(s.guilds);
      pill.classList.toggle('up', !!s.serverUp);
      pill.classList.toggle('down', !s.serverUp);
      txt.textContent = s.serverUp ? `Servidor online · ${fmt(online)} jogando` : 'Servidor em manutenção';
    } catch {
      pill.classList.add('down');
      txt.textContent = 'Status indisponível';
    }
  }

  async function loadRanking() {
    const body = $('#rank-players tbody');
    try {
      const { players, updatedAt } = await get('/ranking');
      body.innerHTML = players.length
        ? players.map((p, i) => `<tr>
            <td class="pos">${i + 1}</td><td class="name">${esc(p.name)}</td><td>${esc(p.class)}</td>
            <td>${fmt(p.level)}</td><td>${fmt(p.master_level)}</td><td>${fmt(p.resets)}</td><td>${esc(p.guild || '—')}</td></tr>`).join('')
        : '<tr><td colspan="7" class="muted">Nenhum personagem ainda. Seja o primeiro!</td></tr>';
      $('#rank-updated').textContent = `Atualizado às ${new Date(updatedAt).toLocaleTimeString('pt-BR')}`;
    } catch {
      body.innerHTML = '<tr><td colspan="7" class="muted">Ranking indisponível no momento.</td></tr>';
    }
  }

  async function loadGuilds() {
    const body = $('#rank-guilds tbody');
    try {
      const { guilds } = await get('/guilds');
      body.innerHTML = guilds.length
        ? guilds.map((g, i) => `<tr><td class="pos">${i + 1}</td><td class="name">${esc(g.name)}</td><td>${fmt(g.members)}</td><td>${fmt(g.score)}</td></tr>`).join('')
        : '<tr><td colspan="4" class="muted">Nenhuma guild criada ainda.</td></tr>';
    } catch {
      body.innerHTML = '<tr><td colspan="4" class="muted">Ranking de guilds indisponível.</td></tr>';
    }
  }

  $$('.tab').forEach((t) => t.addEventListener('click', () => {
    $$('.tab').forEach((x) => x.classList.toggle('active', x === t));
    $('#rank-players').classList.toggle('hidden', t.dataset.tab !== 'players');
    $('#rank-guilds').classList.toggle('hidden', t.dataset.tab !== 'guilds');
  }));

  loadStatus(); loadRanking(); loadGuilds();
  setInterval(loadStatus, 15_000);
})();
