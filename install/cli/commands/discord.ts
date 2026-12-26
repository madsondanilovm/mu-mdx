// `mu discord`: the webhooks of the two channels the game posts to. Pasted hidden, kept in mu.env only.
import { isWebhook } from '../../../discord/server/webhook';
import type { Config } from '../config';
import { Stack } from '../docker';
import type { Paths } from '../paths';
import { saveState } from '../state';
import { ui } from '../ui';

const valid = (v: string) => (v === '' || isWebhook(v) ? undefined : 'Isso não é um endereço de webhook do Discord.');

/** As the client checks it (src/modules/servers/serverManifest.ts). */
const isInvite = (v: string) => /^https:\/\/(?:discord\.gg|discord\.com\/invite)\/[\w-]{2,64}$/.test(v);

export async function discord(c: Config, p: Paths): Promise<void> {
  ui.intro('Discord');
  ui.info('No Discord: Editar canal > Integrações > Webhooks > Copiar URL. O texto colado não aparece na tela.');
  const ask = async (channel: string, now: string) =>
    (await ui.secret(`Webhook do canal de ${channel}${now ? ' (Enter mantém o atual)' : ' (Enter pula)'}`, valid)) || now;
  const next = { ...c, discordEvents: await ask('EVENTOS', c.discordEvents), discordNews: await ask('CORREÇÕES', c.discordNews) };
  next.discordInvite = await ui.text('Link de convite que os jogadores veem no chat (vazio: sem botão)', { initial: c.discordInvite, placeholder: 'https://discord.gg/...', validate: v => (v === '' || isInvite(v) ? undefined : 'Cole um link https://discord.gg/...') });
  saveState(next, p);
  await ui.task('Conectando', () => new Stack(next, p).up('discord'));
  ui.outro('Pronto. Em até um minuto os canais recebem a primeira mensagem.');
}
