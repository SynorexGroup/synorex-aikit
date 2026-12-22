---
name: synorex
description: Discover and use authorized Synorex platform capabilities from the AI Kit CLI.
---

# Synorex

Read the repository's AGENTS.md and README.md for release status and safe setup. This skill is a portable instruction file; host-specific installation and automatic discovery depend on the AI environment.

- Connectivity: `synorex status`
- Account: `synorex login`, `synorex whoami`, `synorex workspaces`
- Discovery: `synorex capabilities --workspace <id>`
- Schema: `synorex describe <capability-id> --workspace <id>`
- Read: `synorex run <capability-id> --workspace <id> --input '<JSON>'`
- Preview: `synorex preview <capability-id> --workspace <id> --input '<JSON>'`
- Approval status: `synorex action-status <action-id> --workspace <id>`
- Execute server-approved action: `synorex execute <action-id> --workspace <id>`

Use only capabilities verified by the current catalogue. Do not invent IDs or inputs. Never put credentials or payment details in prompts, commands, or input JSON. Use the official user authorization and approval screens. Report missing endpoints as unavailable.
