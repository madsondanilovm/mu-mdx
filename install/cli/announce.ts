// Tells the players of an update before the game stops, and their pages when it is back (src/app/updateLock.ts).
import type { Stack } from './docker';

const API = 'http://127.0.0.1:8080/api';
const READY = '/srv/client/ready.json';
const sleep = (seconds: number) => new Promise(done => setTimeout(done, seconds * 1000));

const ask = (stack: Stack, path: string) => stack.exec('openmu-startup', ['wget', '-qO-', '-T', '5', `${API}/${path}`]);

/** One line to every game server; the client reads the number, one of before it shows the rest. */
async function say(stack: Stack, seconds: number, text: string): Promise<void> {
  const msg = encodeURIComponent(`[MDX-UPDATE ${seconds}] ${text}`);
  for (let id = 0; id < 20; id++) if ((await ask(stack, `send/${id}?msg=${msg}`)).code !== 0) return;
}

export const playersIn = (status: string): number => Number(/"players":\s*(\d+)/.exec(status)?.[1] ?? 0);

/** Never stops an update: a game which does not answer has nobody to tell. */
export async function announceUpdate(stack: Stack, seconds = 60): Promise<void> {
  if (playersIn((await ask(stack, 'status')).out) > 0) {
    await say(stack, seconds, `Atualizacao do jogo em ${seconds} segundos. Game update in ${seconds} seconds.`);
    await sleep(seconds);
  }
  await stack.exec('web', ['rm', '-f', READY]);
  await say(stack, 0, 'Atualizacao do jogo. Game update.');
  await sleep(2);
}

/** The game answers: the locked pages may come back. */
export async function markReady(stack: Stack): Promise<void> {
  for (let tries = 0; tries < 60 && (await ask(stack, 'status')).code !== 0; tries++) await sleep(3);
  await stack.exec('web', ['sh', '-c', `echo '{"ready":true}' > ${READY}`]);
}
