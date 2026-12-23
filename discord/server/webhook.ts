/** Posting to a Discord channel through its webhook. The address is a secret: it is never logged. */

export type Embed = { title?: string; description?: string; color?: number; fields?: { name: string; value: string; inline?: boolean }[]; footer?: { text: string } };
export type Message = { embeds: Embed[] };

const WEBHOOK = /^https:\/\/(?:(?:ptb|canary)\.)?discord(?:app)?\.com\/api\/(?:v\d+\/)?webhooks\/\d+\/[\w-]+$/;
export const isWebhook = (url: string): boolean => WEBHOOK.test(url);

const NAME = 'MU MDx';
const TIMEOUT_MS = 10_000;
/** The longest a rate limit is waited out before the message is given up. */
const MAX_WAIT_S = 60;

type Body = Message | { name: string; avatar: string };

async function call(url: string, method: string, body: Body): Promise<Response> {
  for (let tries = 0; ; tries++) {
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      // Names from the game never ping anyone.
      body: JSON.stringify('embeds' in body ? { ...body, username: NAME, allowed_mentions: { parse: [] } } : body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (res.status !== 429 || tries >= 2) return res;
    const wait = Number(res.headers.get('retry-after') ?? 5);
    if (!(wait <= MAX_WAIT_S)) return res;
    await new Promise(done => setTimeout(done, wait * 1000));
  }
}

/** Posts; returns the message's id, or null when Discord refused it. */
export async function post(webhook: string, message: Message): Promise<string | null> {
  const res = await call(`${webhook}?wait=true`, 'POST', message);
  if (!res.ok) {
    console.warn(`discord: a message was refused (HTTP ${res.status})`);
    return null;
  }
  return ((await res.json()) as { id: string }).id;
}

/** Rewrites a message; false when it is gone, so the caller posts a new one. */
export async function edit(webhook: string, id: string, message: Message): Promise<boolean> {
  const res = await call(`${webhook}/messages/${id}`, 'PATCH', message);
  if (res.status === 404) return false;
  if (!res.ok) console.warn(`discord: the status could not be rewritten (HTTP ${res.status})`);
  return true;
}

/** Gives the webhook its name and picture; messages already posted keep the old one. */
export async function dress(webhook: string, jpeg: Uint8Array): Promise<boolean> {
  const res = await call(webhook, 'PATCH', { name: NAME, avatar: `data:image/jpeg;base64,${Buffer.from(jpeg).toString('base64')}` });
  if (!res.ok) console.warn(`discord: the picture was refused (HTTP ${res.status})`);
  return res.ok;
}

/** Takes a message of ours away. */
export async function remove(webhook: string, id: string): Promise<void> {
  await fetch(`${webhook}/messages/${id}`, { method: 'DELETE', signal: AbortSignal.timeout(TIMEOUT_MS) });
}
