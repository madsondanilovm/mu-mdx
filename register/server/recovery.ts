import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import bcrypt from 'bcryptjs';
import type { Sql } from 'postgres';
import { normalizeSecurityAnswer, validSecurityAnswer } from '../../src/modules/servers/securityQuestions';
import { createAccount, AccountState, validate, hashPassword } from './accounts';

const digest = (code: string) => createHash('sha256').update(code).digest('hex');
const newCode = () => randomBytes(16).toString('hex').toUpperCase();

export async function ensureRecovery(sql: Sql) {
  await sql`CREATE SCHEMA IF NOT EXISTS mu_plugins`;
  await sql`CREATE TABLE IF NOT EXISTS mu_plugins.account_recovery (
    account_id uuid PRIMARY KEY REFERENCES data."Account"("Id") ON DELETE CASCADE,
    question text NOT NULL, answer_hash text NOT NULL, code_hash text NOT NULL
  )`;
}

export async function registerWithRecovery(sql: Sql, body: Record<string, unknown>) {
  if (!validSecurityAnswer(body.question, body.answer)) return { error: 'Choose a security question and enter an answer of 3–100 characters.' };
  await ensureRecovery(sql);
  const code = newCode();
  const error = await createAccount(sql, body.username as string, body.password as string, AccountState.Normal,
    { question: body.question as string, answer: body.answer, codeHash: digest(code) });
  return error ? { error } : { code };
}

export async function recoverAccount(sql: Sql, body: Record<string, unknown>) {
  const invalid = { error: 'Recovery details are invalid. Contact Discord support if you need help.' };
  if (validate({ username: body.username, password: body.password })
    || !validSecurityAnswer(body.question, body.answer)
    || typeof body.code !== 'string' || !/^[A-F0-9]{32}$/i.test(body.code)) return invalid;
  await ensureRecovery(sql);
  const [row] = await sql<{ id: string; question: string; answer_hash: string; code_hash: string }[]>`
    SELECT a."Id" AS id, r.question, r.answer_hash, r.code_hash
    FROM data."Account" a JOIN mu_plugins.account_recovery r ON r.account_id=a."Id"
    WHERE lower(a."LoginName")=lower(${body.username as string}) LIMIT 1`;
  if (!row || row.question !== body.question) return invalid;
  const supplied = Buffer.from(digest(body.code.toUpperCase()), 'hex');
  const stored = Buffer.from(row.code_hash, 'hex');
  if (stored.length !== supplied.length || !timingSafeEqual(Uint8Array.from(stored), Uint8Array.from(supplied))
    || !await bcrypt.compare(normalizeSecurityAnswer(body.answer), row.answer_hash)) return invalid;
  const code = newCode();
  const passwordHash = await hashPassword(body.password as string);
  const changed = await sql.begin(async tx => {
    const updated = await tx`UPDATE mu_plugins.account_recovery SET code_hash=${digest(code)}
      WHERE account_id=${row.id} AND code_hash=${row.code_hash} RETURNING account_id`;
    if (!updated.length) return false;
    await tx`UPDATE data."Account" SET "PasswordHash"=${passwordHash} WHERE "Id"=${row.id}`;
    return true;
  });
  return changed ? { code } : invalid;
}
