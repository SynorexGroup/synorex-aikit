# Container publishing contract — first commercial release

This contract is planned, not a live deployment API. The initial AI Kit release must only operate existing, purchased and provisioned containers. Container purchase, domain registration, email subscription, renewal, upgrades, cancellation, billing and payment happen in the official Synorex web portal. Never create an order or charge through an AI Kit endpoint.

## Source and CLI

Use an existing linked GitHub repository, and an immutable full 40-character commit SHA. The CLI inspects the committed local Git source; requires a clean working tree; strips the SSH transport representation; rejects credentials and non-GitHub URLs; and sends only the container ID, canonical repository URL and commit SHA. It does not push, upload arbitrary files, run a build locally, create a container or publish without consent. The user or their authorized coding assistant prepares, tests and pushes the revision using their existing Git credentials. The backend retrieves and builds the exact commit via the existing approved source integration; never take a client-supplied credential.

| Capability | Effect | Input and response |
| --- | --- | --- |
| deployment.containers.list | read | {} → authorized containers with id, name, activation/payment/provisioning status, repository, current revision |
| deployment.revisions.list | read | {containerId} → actual revision states, source commit, timestamps, safe build/deployment status, published URL when confirmed |
| deployment.release.publish | write | {containerId, repository, commit} → immutable release preview, actionId, approval URL, expiry, target and effect |

Use the shared catalogue and read/preview/execute/status endpoints in API-CONTRACT.md. Action status must return capability = deployment.release.publish for an approved release. Reject all unimplemented or commerce operations on the server as well as in the CLI.

## Backend release requirements

1. Reuse organization/company access rules and require the appropriate container-deployment permission; select the exact application by workspace and ID. Ensure the container is already paid, provisioned, active, not cancelled or suspended, and has an actual deployable runtime binding. Payment alone is insufficient. Check subscription and capacity, and decline actions that would incur charges; direct the user to the portal.
2. Match the canonical repository against the application's authorized configured source, verify repository access and the commit exists and is available via the approved source integration. Bind approval to the exact container, repository, commit, source configuration/version and runtime target.
3. The browser approval page identifies the signed-in user, workspace, container, source commit, effects, and any downtime. Record consent server-side. Do not offer payment through this flow. Expired or changed targets require a fresh preview.
4. Persist a revision and an idempotent job atomically; enqueue once per approved action. Build in an isolated, resource-limited environment, with no customer/control-plane secrets in arbitrary build code. Use a pinned artifact digest for the deployment. Never pass local source paths or arbitrary shell commands to a runtime.
5. Integrate a real container build/publish runner. Track queued, building, deploying, verifying, succeeded, failed, or cancelled from actual runtime signals. Report success only after health verification and recording the active revision; keep the previous healthy revision serving if deployment fails. No fake or manually inferred success.
6. Return safe logs/status and published URL only when verified. Support retry by explicit new approval or idempotent action replay; never create duplicate releases or charges. Link the actual revision list to the existing Containers Revisions page.

Existing Synorex source stores container purchase requests and repository links. Automated publishing and real revision history must be built and verified before availability is advertised. Account login, external routing, database migrations, source authorization, runtime integration, and end-to-end release tests are release gates.

## Acceptance tests

- Without an existing active paid/provisioned container: deny deployment, show official web purchase link; no order or charge.
- Wrong organization, company, repository, commit, user or revoked connection: deny.
- Pending/expired consent and changed source configuration: deny; no job.
- Real synthetic container: push known commit, preview, approve, publish, verify health and exact revision.
- Build failure and health failure: preserve previous healthy revision; show failed status.
- Repeated execute request: one job, no duplicate charges.
- No purchase/checkout, secret upload, or generic shell execution via external API.
