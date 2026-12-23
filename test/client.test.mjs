import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SynorexClient, validateOrigin } from '../sdk/client.mjs';
const exec = promisify(execFile);

async function fixture(t) {
  const requests = [];
  const server = createServer(async (req, res) => {
    let body = '';
    for await (const chunk of req) body += chunk;
    requests.push({ url: req.url, method: req.method, auth: req.headers.authorization, body: body ? JSON.parse(body) : null });
    const send = (data, status = 200) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(data)); };
    if (req.url === '/v1/status') return send({ stage: 'preview', status: 'ok' });
    if (req.headers.authorization !== 'Bearer fixture-token') return send({}, 401);
    if (req.url === '/v1/aikit/workspaces') return send({ workspaces: [{ id: 'demo' }] });
    if (req.url === '/v1/aikit/capabilities?workspace=demo') return send({ capabilities: [
      { id: 'example.read', effect: 'read', available: true, inputSchema: { type: 'object' } },
      { id: 'example.write', effect: 'write', available: true },
      { id: 'deployment.release.publish', effect: 'write', available: true },
      { id: 'deployment.containers.list', effect: 'read', available: true },
      { id: 'deployment.revisions.list', effect: 'read', available: true },
      { id: 'hidden', effect: 'read', available: false },
    ] });
    if (req.url === '/v1/aikit/actions/read') return send({ result: 'fixture' });
    if (req.url === '/v1/aikit/actions/preview') return send({ actionId: 'pending', status: 'pending' });
    if (req.url === '/v1/aikit/actions/pending?workspace=demo') return send({ actionId: 'pending', workspace: 'demo', status: 'pending' });
    if (req.url === '/v1/aikit/actions/approved?workspace=demo') return send({ actionId: 'approved', workspace: 'demo', status: 'approved', capability: 'deployment.release.publish' });
    if (req.url === '/v1/aikit/actions/commerce?workspace=demo') return send({ actionId:'commerce',workspace:'demo',status:'approved',capability:'domain.purchase' });
    if (req.url === '/v1/aikit/actions/execute') return send({ status: 'completed' });
    return send({}, 404);
  });
  server.listen(0, '127.0.0.1'); await once(server, 'listening');
  t.after(() => new Promise(resolve => server.close(resolve)));
  const origin = 'http://127.0.0.1:' + server.address().port;
  return { origin, requests, client: new SynorexClient({ origin, token: 'fixture-token' }) };
}

test('public status never sends credentials', async t => {
  const { client, requests } = await fixture(t);
  assert.equal((await client.status()).status, 'ok');
  assert.equal(requests[0].auth, undefined);
});
test('origins and paths are constrained', async () => {
  for (const origin of ['http://api.synorex.group', 'https://example.org', 'https://api.synorex.group/other', 'https://user:pass@api.synorex.group']) {
    assert.throws(() => validateOrigin(origin));
  }
  const client = new SynorexClient({ token: 'x' });
  await assert.rejects(client.request('/v1/../../outside'), /Invalid API path/);
});
test('capability discovery and read invocation', async t => {
  const { client, requests } = await fixture(t);
  assert.equal((await client.workspaces()).workspaces[0].id, 'demo');
  assert.equal((await client.run('demo', 'example.read', { q: 'test' })).result, 'fixture');
  assert.deepEqual(requests.at(-1).body, { workspace: 'demo', capability: 'example.read', input: { q: 'test' } });
  await assert.rejects(client.run('demo', 'hidden', {}), /not available/);
  await assert.rejects(client.run('demo', 'example.write', {}), /preview and approval/);
});
test('writes require server approval and never retry automatically', async t => {
  const { client, requests } = await fixture(t);
  await assert.rejects(client.preview('demo', 'example.write', {}), /Only container revision publishing/);
  assert.equal((await client.preview('demo', 'deployment.release.publish', {containerId:'demo-container',repository:'https://github.com/example/site',commit:'a'.repeat(40)})).status, 'pending');
  await assert.rejects(client.execute('demo', 'pending'), /not confirmed/);
  await assert.rejects(client.execute('demo','commerce'), /Only approved container revision/);
  assert.equal(requests.filter(r => r.url === '/v1/aikit/actions/execute').length, 0);
  assert.equal((await client.execute('demo', 'approved')).status, 'completed');
  assert.equal(requests.filter(r => r.url === '/v1/aikit/actions/execute').length, 1);
});
test('missing auth and unavailable endpoints fail closed', async t => {
  const { origin, client } = await fixture(t);
  await assert.rejects(new SynorexClient({ origin }).workspaces(), /Sign in/);
  await assert.rejects(client.whoami(), /not available/);
});
test('CLI works with local test server and returns JSON', async t => {
  const { origin } = await fixture(t);
  const dir = await mkdtemp(join(tmpdir(), 'aikit-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const env = { ...process.env, SYNOREX_API_ORIGIN: origin, SYNOREX_ACCESS_TOKEN: 'fixture-token', SYNOREX_CONFIG_DIR: dir };
  const run = (...args) => exec(process.execPath, ['cli/index.mjs', ...args], { env });
  assert.match((await run('--help')).stdout, /Synorex AI Kit/);
  assert.equal(JSON.parse((await run('status')).stdout).status, 'ok');
  assert.equal(JSON.parse((await run('run', 'example.read', '--workspace', 'demo', '--input', '{}')).stdout).result, 'fixture');
  await assert.rejects(run('run', 'example.write', '--workspace', 'demo'), /preview and approval/);
  await assert.rejects(run('execute', 'pending', '--workspace', 'demo'), /not confirmed/);
});

test('device authorization does not attach existing bearer credentials', async () => {
  const calls = [];
  const client = new SynorexClient({ token: 'must-not-send', fetchImpl: async (url, options) => {
    calls.push({ url: url.pathname, headers: options.headers, body: options.body });
    return new Response(JSON.stringify({ status: 'pending' }), { status: 200 });
  } });
  await client.startLogin();
  await client.pollLogin('device-code');
  assert.equal(calls[0].headers.authorization, undefined);
  assert.equal(calls[1].headers.authorization, undefined);
  assert.deepEqual(JSON.parse(calls[1].body), { deviceCode: 'device-code' });
  assert.throws(() => client.actionStatus('demo', '..'), /Invalid action ID/);
});


test('CLI services exposes official website links without API access', async () => {
  const result=await exec(process.execPath,['cli/index.mjs','services']);
  const data=JSON.parse(result.stdout);
  assert.equal(data.purchaseAndActivation,'web-only');
  assert.equal(data.links.containers,'https://app.synorex.group/app/deployment/applications');
});
