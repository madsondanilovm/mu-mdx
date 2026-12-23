// `mu bitflow`: the BitFlow Pay keys the MD Shop takes Pix with. Pasted hidden, kept in mu.env only.
import type { Config } from '../config';
import { Stack } from '../docker';
import type { Paths } from '../paths';
import { saveState } from '../state';
import { ui } from '../ui';

const isKey = (v: string) => (v === '' || /^[\x21-\x7e]{8,300}$/.test(v) && !/['"]/.test(v) ? undefined : 'Isso não parece uma chave da BitFlow.');
const isDocument = (v: string) => (v === '' || /^\d{11}$/.test(v.replace(/\D/g, '')) ? undefined : 'O CPF tem 11 números.');

export async function bitflow(c: Config, p: Paths): Promise<void> {
  ui.intro('BitFlow Pay');
  ui.info('No painel da BitFlow: Integrações > API PIX. O texto colado não aparece na tela.');
  const ask = async (what: string, now: string, valid: (v: string) => string | undefined) =>
    (await ui.secret(`${what}${now ? ' (Enter mantém o atual)' : ''}`, valid)) || now;
  const next = {
    ...c,
    bitflowId: await ask('client_id', c.bitflowId, isKey),
    bitflowSecret: await ask('client_secret', c.bitflowSecret, isKey),
    bitflowDocument: (await ask('CPF de quem recebe', c.bitflowDocument, isDocument)).replace(/\D/g, ''),
  };
  saveState(next, p);
  await ui.task('Conectando (o jogo reinicia)', () => new Stack(next, p).upAndRejoin());
  ui.outro('Pronto. O MD Shop já aceita Pix.');
}
