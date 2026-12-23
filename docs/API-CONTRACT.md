# External API integration contract

## Status and boundaries

The existing documented public external API preview exposes only `GET /v1/status`, with its proposed public origin `https://api.synorex.group`. This project does not establish that the domain or endpoint is currently deployed. All `/v1/aikit/*` paths below are a **proposed server contract**, not existing production endpoints. A platform backend implementation, security review, and live integration testing are release gates. Do not repurpose browser session cookies or mobile application tokens.

## Proposed endpoints

All responses are JSON. Except status and device authorization, require a short-lived, explicitly issued AI Kit bearer credential. Apply server-side authorization to every request. All workspace IDs are opaque strings. Action IDs use 1–200 ASCII letters, digits, underscores or hyphens.

| Method | Path | Expected response |
| --- | --- | --- |
| GET | /v1/status | Public connectivity status; not a guarantee of business readiness |
| POST | /v1/aikit/auth/device | deviceCode, userCode, verificationUri, expiresIn (seconds), interval (seconds) |
| POST | /v1/aikit/auth/token | status: pending, slow_down, denied, expired, or authorized; authorized includes accessToken and expiresAt (ISO timestamp) |
| GET | /v1/aikit/me | Account identity and scope, no secrets |
| GET | /v1/aikit/workspaces | workspaces array |
| GET | /v1/aikit/capabilities?workspace=... | capabilities array |
| POST | /v1/aikit/actions/read | Read result |
| POST | /v1/aikit/actions/preview | actionId, workspace, status, summary, exact impact and costs, expiration, official approval URL if required |
| GET | /v1/aikit/actions/:id?workspace=... | actionId, workspace, status, result or failure where appropriate |
| POST | /v1/aikit/actions/execute | Operation status and stable result for the approved actionId |

Device token request: {deviceCode}. The authorization page must require the user's actual Synorex login, clearly identify requested scope, and support deny, expiry, and revocation. Use unguessable expiring device codes, rate limits and a single-use exchange. Return pending/slow_down as JSON successful responses for the current client protocol. Use proper OAuth/device authorization review before production.

Capability entries include id, description, available (boolean), effect (read or write), inputSchema (JSON Schema), and any requirements, such as subscription, usage or pricing. Discovery must filter by account and workspace; it is not the sole authorization check.

Read/preview body: {workspace, capability, input}. A read must be side-effect-free; a preview must not purchase, charge, deploy or change business state. The server validates input against its own schemas and rejects unknown capabilities.

Execute body: {workspace, actionId}. The server, not the client, must verify the same user, workspace, immutable action payload, expiry, permissions, cost, and independent explicit approval. Approval must be recorded through the official user interface and cannot be set by an agent command. Atomic idempotency tied to actionId prevents duplicate deployment. Commerce mutations are not permitted through AI Kit; purchases and charges must use the web portal. The action-status response must include the immutable capability identifier. Recheck permissions and approval at execution; return existing result after a duplicate request. If cost or payload changes, invalidate approval and require a new preview. The client does not automatically retry writes.

Use HTTP 401 for invalid/expired credentials, 403 for access denied, 404 for unavailable resource or endpoint, 409 for state conflicts and 429 for rate limits. Do not return secrets, raw payment data or detailed internal error traces. Audit access, preview, approval and execution without logging tokens. Define data retention, revocation and support procedures before release.

## Capability coverage

The toolkit is deliberately catalogue-driven: domain registration, hosting, databases, business modules, and future services need backend implementations and permission checks, not hard-coded CLI commands. Publish actual capability IDs and input schemas only after verification. No real registration, deployment, or payment is attempted by the test suite.

## Initial container release contract

See [CONTAINER-PUBLISHING.md](CONTAINER-PUBLISHING.md) for the planned first commercial integration. All Container, Domain and Email purchases and activation are web-only. The client permits writes only for `deployment.release.publish` and refuses to execute other action types.
