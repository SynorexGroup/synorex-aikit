---
name: synorex
description: Discover and use authorized Synorex platform capabilities from the AI Kit CLI.
---

# Synorex

Read the repository's AGENTS.md and README.md for release status and safe setup. This skill is a portable instruction file; host-specific installation and automatic discovery depend on the AI environment.

- Purchase and activation (web only): `synorex services`
- Existing containers: `synorex containers --workspace <id>`
- Release preview from committed Git source: `synorex deploy <container-id> --workspace <id> --source <path>`
- Actual release history: `synorex revisions <container-id> --workspace <id>`
- Connectivity: `synorex status`
- Account: `synorex login`, `synorex whoami`, `synorex workspaces`
- Discovery: `synorex capabilities --workspace <id>`
- Schema: `synorex describe <capability-id> --workspace <id>`
- Read: `synorex run <capability-id> --workspace <id> --input '<JSON>'`
- Preview: `synorex preview <capability-id> --workspace <id> --input '<JSON>'`
- Approval status: `synorex action-status <action-id> --workspace <id>`
- Execute server-approved action: `synorex execute <action-id> --workspace <id>`

Use only capabilities verified by the current catalogue. Do not invent IDs or inputs. Never put credentials or payment details in prompts, commands, or input JSON. Use the official user authorization and approval screens. Report missing endpoints as unavailable.

All Container, Domain and Email purchases, activation, upgrades, renewals and payments must be done on the Synorex website. Confirm the source commit is pushed to the configured GitHub repository. Use the exact server-approved deployment action and check runtime results; do not claim the preview or checkout is a deployment.
