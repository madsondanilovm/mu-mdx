# site

O site do MU MDx (portal), servido no domínio raiz (`mumdx.com.br`) pelo Caddy. São arquivos
estáticos, sem build: `install/stack/web.Dockerfile` copia esta pasta para `/srv/site`.

- `config.js`: textos, rates, notícias, Pix, contatos e regras. É o único arquivo que precisa editar.
- `index.html`, `styles.css`, `app.js`: a página.
- `assets/`: imagem de fundo e ícones de itens (tirados de `public/`).

O ranking e o status vêm do serviço register (`register/server/stats.ts`) em `/api/register/ranking`,
`/api/register/guilds` e `/api/register/status`, no mesmo domínio. Contas GM e banidas ficam fora do ranking.
