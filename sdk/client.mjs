import { RELEASE_CAPABILITY, PORTAL, releaseInput } from './release.mjs';

export const DEFAULT_ORIGIN = 'https://api.synorex.group';

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function validateOrigin(value = DEFAULT_ORIGIN) {
  const url = new URL(value);
  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (url.username || url.password || url.pathname !== '/' || url.search || url.hash ||
      (url.protocol !== 'https:' && !(loopback && url.protocol === 'http:'))) {
    throw new Error('API origin must be an HTTPS origin (HTTP is permitted only for local tests).');
  }
  if (url.origin !== DEFAULT_ORIGIN && !loopback) {
    throw new Error('Only the official Synorex API origin or a local test server is supported.');
  }
  return url.origin;
}

export class SynorexClient {
  constructor({ origin = DEFAULT_ORIGIN, token, fetchImpl = fetch } = {}) {
    this.origin = validateOrigin(origin);
    this.token = token;
    this.fetch = fetchImpl;
  }

  async request(path, { method = 'GET', body, publicRequest = false } = {}) {
    if (!path.startsWith('/v1/') || path.includes('\\') || path.startsWith('//')) {
      throw new Error('Invalid API path.');
    }
    const url = new URL(path, this.origin);
    if (url.origin !== this.origin || !url.pathname.startsWith('/v1/')) throw new Error('Invalid API path.');
    if (!publicRequest && !this.token) throw new ApiError('Sign in before using account capabilities.', 401);
    const headers = { accept: 'application/json' };
    if (body !== undefined) headers['content-type'] = 'application/json';
    if (!publicRequest) headers.authorization = 'Bearer ' + this.token;
    let response;
    try {
      response = await this.fetch(url, {
        method, headers, body: body === undefined ? undefined : JSON.stringify(body),
        redirect: 'error', signal: AbortSignal.timeout(15000),
      });
    } catch {
      throw new ApiError('Could not reach the Synorex API. Check connectivity and service availability.');
    }
    if (!response.ok) {
      const messages = {
        401: 'Authentication is required or expired. Sign in again.',
        403: 'This account or workspace is not authorized.',
        404: 'This endpoint is not available on the current API release.',
        409: 'The operation conflicts with current state. Check status before retrying.',
        429: 'Rate limit exceeded. Wait before retrying.',
      };
      throw new ApiError(messages[response.status] || 'Synorex API returned HTTP ' + response.status + '.', response.status);
    }
    try { return await response.json(); }
    catch { throw new ApiError('The Synorex API did not return valid JSON.', response.status); }
  }

  status() { return this.request('/v1/status', { publicRequest: true }); }
  startLogin() { return this.request('/v1/aikit/auth/device', { method: 'POST', publicRequest: true, body: {} }); }
  pollLogin(deviceCode) {
    return this.request('/v1/aikit/auth/token', { method: 'POST', publicRequest: true, body: { deviceCode } });
  }
  whoami() { return this.request('/v1/aikit/me'); }
  workspaces() { return this.request('/v1/aikit/workspaces'); }
  capabilities(workspace) {
    return this.request('/v1/aikit/capabilities?workspace=' + encodeURIComponent(workspace));
  }
  async capability(workspace, id) {
    const data = await this.capabilities(workspace);
    if (!Array.isArray(data.capabilities)) throw new ApiError('Invalid capability catalogue.');
    const item = data.capabilities.find(c => c.id === id && c.available === true);
    if (!item) throw new ApiError('Capability is not available for this workspace.', 403);
    if (!['read', 'write'].includes(item.effect)) throw new ApiError('Unknown capability effect.');
    return item;
  }
  async run(workspace, id, input) {
    const capability = await this.capability(workspace, id);
    if (capability.effect !== 'read') throw new ApiError('Write operations require a preview and approval.', 403);
    return this.request('/v1/aikit/actions/read', { method: 'POST', body: { workspace, capability: id, input } });
  }
  async preview(workspace, id, input) {
    if (id !== RELEASE_CAPABILITY) throw new ApiError('Only container revision publishing is supported for writes. Purchase and manage services at '+PORTAL.containers+'.', 403);
    input = releaseInput(input);
    const capability = await this.capability(workspace, id);
    if (capability.effect !== 'write') throw new ApiError('Only write operations require a preview.');
    return this.request('/v1/aikit/actions/preview', { method: 'POST', body: { workspace, capability: id, input } });
  }
  actionStatus(workspace, actionId) {
    if (typeof actionId !== 'string' || !/^[A-Za-z0-9_-]{1,200}$/.test(actionId)) throw new Error('Invalid action ID.');
    return this.request('/v1/aikit/actions/' + encodeURIComponent(actionId) + '?workspace=' + encodeURIComponent(workspace));
  }
  async execute(workspace, actionId) {
    const action = await this.actionStatus(workspace, actionId);
    if (action.status !== 'approved' || action.actionId !== actionId || action.workspace !== workspace) {
      throw new ApiError('The server has not confirmed explicit approval for this action.', 403);
    }
    if (action.capability !== RELEASE_CAPABILITY) {
      throw new ApiError('Only approved container revision publishing may be executed through AI Kit.', 403);
    }
    return this.request('/v1/aikit/actions/execute', { method: 'POST', body: { workspace, actionId } });
  }
}
