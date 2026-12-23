#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { setTimeout as delay } from 'node:timers/promises';
import { SynorexClient, DEFAULT_ORIGIN, validateOrigin } from '../sdk/client.mjs';
import { loadSession, saveSession, clearSession } from './session.mjs';
import { readFile } from 'node:fs/promises';
import { committedSource } from './release.mjs';
import { CONTAINERS_CAPABILITY, REVISIONS_CAPABILITY, RELEASE_CAPABILITY, PORTAL } from '../sdk/release.mjs';

const HELP = `Synorex AI Kit 0.2.0 (preview)
Usage: synorex <command> [options]

  status                       Check public API connectivity
  login                        Sign in via browser device authorization (requires server support)
  logout                       Remove saved local credentials
  whoami                       Inspect authenticated account
  workspaces                   List authorized workspaces
  capabilities                 Discover available capabilities
  describe <id>                Inspect one capability and input schema
  run <id>                     Invoke a read-only capability
  services                     Show official web purchase and activation links
  containers                   List authorized existing containers
  revisions <container-id>     List actual release history
  deploy <container-id>        Preview release of the current committed Git revision
  preview <id>                 Preview a consequential operation
  action-status <action-id>    Check approval or execution status
  execute <action-id>          Execute only a server-approved action

Options: --workspace <id>, --input <JSON>, --input-file <path>, --source <directory>, --json,
         --help, --version
The external account and capability endpoints require a corresponding backend release.`;

const print = value => process.stdout.write(JSON.stringify(value, null, 2) + '\n');
function required(value, name) {
  if (typeof value !== 'string' || !value.trim()) throw new Error(name + ' is required.');
  return value;
}
async function readInput(options) {
  if (options.input && options['input-file']) throw new Error('Choose --input or --input-file, not both.');
  const value = JSON.parse(options['input-file'] ? await readFile(options['input-file'], 'utf8') : options.input || '{}');
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Input must be a JSON object.');
  return value;
}
async function login(client) {
  const result = await client.startLogin();
  const url = new URL(result.verificationUri);
  if (url.username || url.password || !['https://app.synorex.group', 'https://api.synorex.group', client.origin].includes(url.origin)) {
    throw new Error('Unexpected authorization origin.');
  }
  if (typeof result.deviceCode !== 'string' || typeof result.userCode !== 'string' ||
      !Number.isFinite(result.expiresIn) || result.expiresIn <= 0 || result.expiresIn > 1800) {
    throw new Error('Invalid device authorization response.');
  }
  process.stderr.write('Open ' + url.href + '\nEnter code: ' + result.userCode + '\n');
  const deadline = Date.now() + result.expiresIn * 1000;
  let interval = Math.max(5, Number(result.interval) || 5) * 1000;
  while (Date.now() < deadline) {
    await delay(interval);
    if (Date.now() >= deadline) break;
    const response = await client.pollLogin(result.deviceCode);
    if (response.status === 'pending') continue;
    if (response.status === 'slow_down') { interval += 5000; continue; }
    if (response.status !== 'authorized' || typeof response.accessToken !== 'string' || !response.accessToken ||
        !Number.isFinite(Date.parse(response.expiresAt)) || Date.parse(response.expiresAt) <= Date.now()) {
      throw new Error('Authorization was denied, expired, or invalid.');
    }
    await saveSession({ origin: client.origin, token: response.accessToken, expiresAt: response.expiresAt });
    return { signedIn: true, expiresAt: response.expiresAt };
  }
  throw new Error('Authorization expired. Run login again.');
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { workspace: { type: 'string' }, input: { type: 'string' }, source: { type: 'string' },
      'input-file': { type: 'string' }, json: { type: 'boolean' },
      help: { type: 'boolean' }, version: { type: 'boolean' } },
  });
  const [command, id, ...extra] = positionals;
  if (values.version) return console.log('0.2.0');
  if (!command || command === 'help' || values.help) return console.log(HELP);
  if (extra.length) throw new Error('Unexpected arguments.');
  const commands = ['status', 'login', 'logout', 'whoami', 'workspaces', 'capabilities', 'describe', 'run', 'preview', 'action-status', 'execute', 'services', 'containers', 'revisions', 'deploy'];
  if (!commands.includes(command)) throw new Error('Unknown command. Run synorex --help.');
  if (command === 'services') return print({purchaseAndActivation:'web-only',links:PORTAL});
  if (command === 'logout') {
    await clearSession();
    return print({ signedOut: true, note: 'Local credentials removed. Revoke server access separately; environment tokens remain until unset.' });
  }
  const origin = validateOrigin(process.env.SYNOREX_API_ORIGIN || DEFAULT_ORIGIN);
  const session = ['status', 'login'].includes(command) ? {} : await loadSession(origin);
  const client = new SynorexClient({ origin, token: session.token });
  if (command === 'status') return print(await client.status());
  if (command === 'login') return print(await login(client));
  if (command === 'whoami') return print(await client.whoami());
  if (command === 'workspaces') return print(await client.workspaces());
  const workspace = required(values.workspace, '--workspace');
  if (command === 'capabilities') return print(await client.capabilities(workspace));
  if (command === 'containers') return print(await client.run(workspace, CONTAINERS_CAPABILITY, {}));
  if (command === 'revisions') return print(await client.run(workspace, REVISIONS_CAPABILITY, {containerId:required(id,'Container ID')}));
  if (command === 'deploy') {
    if (values.input || values['input-file']) throw new Error('Deploy uses the committed local source; use --source to select it.');
    const input = await committedSource(values.source, required(id,'Container ID'));
    const preview = await client.preview(workspace, RELEASE_CAPABILITY, input);
    return print({release:input,preview,next:'Approve the exact release in Synorex, then use execute with its action ID. A preview is not a deployment.'});
  }
  const action = required(id, 'Capability or action ID');
  if (command === 'describe') return print(await client.capability(workspace, action));
  if (command === 'run') return print(await client.run(workspace, action, await readInput(values)));
  if (command === 'preview') return print(await client.preview(workspace, action, await readInput(values)));
  if (command === 'action-status') return print(await client.actionStatus(workspace, action));
  if (command === 'execute') return print(await client.execute(workspace, action));
}
main().catch(error => {
  process.stderr.write(JSON.stringify({ error: error.message, status: error.status || null }) + '\n');
  process.exitCode = 1;
});
