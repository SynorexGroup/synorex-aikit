import { homedir } from 'node:os';
import { join } from 'node:path';
import { mkdir, readFile, writeFile, rename, chmod, rm, lstat } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';

export function sessionPath() {
  return join(process.env.SYNOREX_CONFIG_DIR || join(homedir(), '.synorex-aikit'), 'session.json');
}
export async function loadSession(origin) {
  if (process.env.SYNOREX_ACCESS_TOKEN) return { token: process.env.SYNOREX_ACCESS_TOKEN, origin };
  try {
    const path = sessionPath();
    const stat = await lstat(path);
    if (!stat.isFile() || stat.isSymbolicLink()) throw new Error('Unsafe session file.');
    if (process.platform !== 'win32' && (stat.mode & 0o077)) throw new Error('Session file permissions must be owner-only.');
    const session = JSON.parse(await readFile(path, 'utf8'));
    return session.origin === origin && typeof session.token === 'string' &&
      (!session.expiresAt || Date.parse(session.expiresAt) > Date.now()) ? session : {};
  } catch (err) {
    if (err.code === 'ENOENT') return {};
    throw err;
  }
}
export async function saveSession(session) {
  const path = sessionPath();
  const dir = join(path, '..');
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const stat = await lstat(dir);
  if (!stat.isDirectory() || stat.isSymbolicLink()) throw new Error('Unsafe session directory.');
  if (process.platform !== 'win32') await chmod(dir, 0o700);
  const tmp = path + '.' + randomUUID();
  try {
    await writeFile(tmp, JSON.stringify(session), { mode: 0o600, flag: 'wx' });
    await rename(tmp, path);
  } finally { await rm(tmp, { force: true }); }
}
export async function clearSession() {
  await rm(sessionPath(), { force: true });
}
