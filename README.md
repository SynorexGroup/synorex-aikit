# Synorex AI Kit

**Your AI. Your Synorex account. One connection to the platform.**

Synorex AI Kit is an installable toolkit designed to give your existing AI access to the Synorex platform. Keep using the AI you prefer, install AI Kit in its execution environment, and sign in with your Synorex account.

Instead of installing a separate integration for every service, your AI can discover and use the supported platform capabilities available to your account. As Synorex releases new services and AI Kit adds support for them, the same connection is designed to make those capabilities accessible without a separate product-specific integration.

> **Product preview:** AI Kit is currently in development. The experience, installation flow, commands, and capabilities described below are planned. An installable release and verified service coverage are not yet available from this repository.

[How it works](#how-it-works) · [What you can do](#what-you-can-do) · [Getting started](#getting-started) · [Security and control](#security-and-control) · [Roadmap](#roadmap)

## One kit. One account. The Synorex platform.

Synorex is an AI-powered enterprise operating platform that brings business operations, intelligence, and workflows together.

AI Kit is designed to extend that platform to your own AI — whether it operates on your computer, in a supported coding assistant, or in another authorized execution environment.

- **Install once:** Set up AI Kit in a compatible AI execution environment.
- **Sign in:** Connect your existing Synorex account and select the appropriate workspace.
- **Discover:** Let your AI retrieve the capabilities, services, and operations available to your account.
- **Ask:** Use natural language to query information, build applications, or carry out supported tasks.
- **Stay up to date:** Discover newly supported platform capabilities as they become available. Update AI Kit when a client upgrade is required.

Your AI remains your AI. AI Kit is the connection to Synorex, not a replacement for your assistant or a new AI model.

## How it works

```mermaid
flowchart TD
    U["You"] --> A["Your existing AI assistant"]
    A --> K["Synorex AI Kit"]
    K --> S["Synorex account & workspace"]
    S --> P["Synorex Platform"]
    P --> B["Business operations"]
    P --> C["Infrastructure & services"]
    P --> W["Applications & workflows"]
    P --> F["New supported capabilities"]
```

The initial delivery approach is a locally executable CLI, supported by instructions that help an AI understand which tools to use. A compatible assistant needs permission to run commands in its environment and connect to Synorex. Additional connection methods can be introduced later without changing the product identity.

## What you can do

The following examples illustrate the intended experience. They are not a list of currently released tools or a guarantee that every Synorex service has AI Kit support.

| Area | Example request to your AI |
| --- | --- |
| Platform discovery | "Show me what I can do with my Synorex account." |
| Domains | "Find a domain for my business and show me the registration price." |
| Websites and hosting | "Deploy this website on Synorex and show me its deployment status." |
| Applications and databases | "Help me set up a database for my application." |
| Sales and CRM | "Show me this month's sales and open opportunities." |
| HR | "Summarize the leave requests I am allowed to view." |
| Inventory and purchasing | "Which products are running low, and what purchase orders are outstanding?" |
| Production | "Show me the status of our production orders." |
| Finance | "Summarize my accessible outstanding invoices." |
| Workflows | "Help me build an approval process for new orders." |
| Account and subscriptions | "Show me the services and subscriptions available in my account." |
| Troubleshooting | "Find out why my last deployment failed." |

These are examples, not fixed categories. AI Kit is intended to cover the platform broadly as supported capabilities are added, including services introduced in future platform releases.

Availability depends on the released integration, account permissions, subscription, workspace, and service eligibility.

## Getting started

### Ask your AI

Once an installable release is available, share this repository with a compatible AI assistant that can execute terminal commands in its environment.

```text
Read https://github.com/SynorexGroup/synorex-aikit.
Help me install the latest supported Synorex AI Kit release,
connect my Synorex account, and show me what services and
actions are available to me.
```

Your assistant should guide you through authentication and discover the available capabilities rather than relying on a fixed list of commands.

### Install and connect

The intended setup is:

1. Install Synorex AI Kit in your local or authorized AI execution environment.
2. Sign in to your Synorex account using the official authentication flow.
3. Select your workspace, if required.
4. Ask your AI what it can do and start using available services.

Verified installation commands, supported operating systems, compatible AI environments, and release downloads will be documented when the first installable version ships. Assistants without an authorized execution environment cannot install or run the local toolkit merely by reading this repository.

## Access the platform as it evolves

AI Kit is not intended to be a separate integration for each Synorex product. The planned architecture uses a shared API connection and a discoverable catalogue of supported operations.

- The platform determines which services are available to the signed-in account.
- AI Kit exposes the supported operations and their required inputs to compatible AI assistants.
- New capabilities can be made available through platform-side updates where the existing client supports them.
- Client releases will extend compatibility when new local tooling or integration protocols are required.

The goal is to let you keep using one toolkit and one Synorex account as the platform grows.

## Build more with Synorex

Synorex is designed to go beyond hosting standalone applications. Use the platform for everyday business operations and build custom workflows for the parts that make your organization different.

For example, an AI-assisted application could connect an approval process to sales records, link approved workflow data to business modules, and help authorized users understand the status of that process. The intended experience brings application hosting, business data, permissions, and AI together.

## Security and control

AI Kit is being designed around account-based authorization and workspace permissions.

- AI access must not exceed the signed-in user's authorized access.
- Accounts, workspaces, and environments must be kept distinct.
- Credentials should be managed through the official authentication flow, not pasted into chat or committed to repositories.
- Before purchasing a service, charging an account, deploying to production, or performing another consequential action, the AI should present the proposed action and request explicit confirmation.
- Users should be able to revoke access, and operations should be auditable.

## Roadmap

| Stage | Planned delivery |
| --- | --- |
| 1. Connect | Installable CLI, account authentication, workspace selection and capability discovery |
| 2. Use | Read-only account and service information, then verified operational tools |
| 3. Operate | Authorized domain, deployment, infrastructure and business operations as integrations become available |
| 4. Expand | Additional platform capabilities, AI instructions and client compatibility |
| 5. Extend | Additional integration methods, including MCP where appropriate |

The CLI, shared SDK, AI instructions, and future MCP integration are implementation components of **Synorex AI Kit**, not separate products that users need to install for every service.

---

**Synorex** · The Platform Behind Your Business.
