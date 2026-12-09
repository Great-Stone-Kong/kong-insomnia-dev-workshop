---
title: "Introduction to Kong Insomnia"
---

Academy code: `KDLL-231`

## Purpose

Learn Insomnia features and benefits, the Desktop App versus Inso CLI, IDE layout, Environments, and security basics so later modules for design, debug, test, and CI make sense.

## Prerequisites

- Insomnia **13.5.0** installed
- Ability to clone this workshop repository locally (from Module 02)

## Lab

None (product overview)

## Module Overview

This module gives a high-level overview of Insomnia’s functionality and benefits.

Topics covered:

- Insomnia Features & Benefits
- Two Tools: Desktop App + Inso CLI
- Enterprise Features Overview
- Insomnia Layout: IDE Structure
- Insomnia Environments
- Security Considerations

![Module Overview](/img/module-01/module-01-overview.png)

## What Is Insomnia

Kong Insomnia is a **collaborative integrated development environment (IDE)** for modern API workflows.

- Enables fast, iterative production of well-defined and consumable APIs
- Design, debug, test, and document your API from a single interface
- Supports both solo and team-based API development

This workshop targets Insomnia **13.5.0**. Author OpenAPI in the **Spec** tab of an **API Collection**.

![What is Insomnia](/img/module-01/module-01-1.png)

## Three Vital Stages of API Development

| Stage | What you do |
|---|---|
| **Design** | Build API specs with linting and instant feedback |
| **Debug** | Send requests and inspect responses across REST, SOAP, gRPC, GraphQL, and MCP |
| **Test** | Write test scripts, view results in the editor, and automate with **Inso CLI** in CI/CD |

![3 Vital Stages](/img/module-01/module-01-3.png)

## Two Tools: Desktop App + Inso CLI

| Tool | Role |
|---|---|
| **Desktop App** | GUI for designing and debugging APIs |
| **Inso CLI** | Command line for lint, test, and collection runs in CI/CD and APIOps pipelines |

Install from your organization’s software center or the [official downloads](https://insomnia.rest/). This workshop recommends Desktop **13.5.0** with matching Inso **13.5.0**.

Benefits of signing in:

- Manage multiple projects and enable **Git Sync**
- Collaborate via Git or Cloud Sync
- Enterprise users get **SSO (OIDC/SAML)**

![Desktop App and Inso CLI](/img/module-01/module-01-two-tools.png)

## Enterprise Features Overview

Enterprise capabilities explored in later modules:

| Feature | Description |
|---|---|
| **Organisations** | Group related projects and teams |
| **RBAC** | Role-based access control |
| **Mocking** | Cloud and self-hosted (unlimited requests on enterprise) |
| **Secrets Management** | HashiCorp Vault, AWS Secrets Manager, Azure Key Vault, GCP Secret Manager |
| **Data Residency** | Keep assets local, in Git, or in the cloud |
| **SSO & Access Control** | SAML/OIDC, SCIM, invite and domain restrictions |

![Enterprise Features](/img/module-01/module-01-enterprise.png)

## IDE Layout

Open an API Collection and switch among:

| Area | Role |
|---|---|
| **Spec** | OpenAPI YAML/JSON, lint, preview, Generate → Requests |
| **Collection** | Folders and requests, Auth / Headers / Scripts / Docs, send and response |
| **Tests** | Test suites |
| **Environments** | Base / Sub environments, `base_url`, confidential variables |

In 13.5, collection-level Auth, Headers, Scripts, and Docs are inherited by child requests (Module 04).

Mental model:

1. **Organization / Workspace** - Org or Personal space
2. **Project** - Local / Git Sync / Cloud storage (this workshop uses Git Sync)
3. **API Collection** - Spec, requests, Environments, Tests

## Environments

Define variables once at the environment level and reference them dynamically. Avoid hard-coding URLs, tokens, or API keys into individual requests.

| Type | Description |
|---|---|
| **Global Environment** | Shared configuration across collections in a project |
| **Base Environment** | Default shared configuration for one collection |
| **Sub-Environments** | Stage-specific configs (local-dev, staging, production) - Shared or Private |

Shared environments sync via Git or Cloud Sync. **Private** environments stay local and are not synced.

![Insomnia Environments](/img/module-01/module-01-environments.png)

### How Environments Are Used

- Define API base URLs (for example `{{ _.base_url }}` or `{{ base_url }}`)
- Set authentication tokens and credentials dynamically
- Parameterise region, version numbers, and user roles

Example:

```json
{
  "base_url": "http://localhost:8081",
  "api_key": "super-secret-key"
}
```

Insomnia can auto-generate environments from OpenAPI `servers` blocks. Rename generated environments to match your project.

![How Environments Are Used](/img/module-01/module-01-env-usage.png)

## Security Considerations

- Put sensitive values in **Private Environments** or external vaults
- Use private environments or secret types so secrets are not committed by accident
- Enterprise vault integrations are covered in Module 09 (Secrets)

Using environments enables:

- Fast switching between API stages
- Secure management of credentials and configuration
- Cleaner, reusable requests and better team collaboration

![Security Considerations](/img/module-01/module-01-security.png)

## Workshop Map

| Module | Lab | Focus |
|---|---|---|
| 01 Introduction | None | Features, tools, environments, security |
| 02 Project and Git | `labs/accounts-service` | Start service, Git Sync, `base_url` |
| 03 API design | accounts | OpenAPI in Spec |
| 04 Collections and scripting | accounts | Collection Auth/Headers/Scripts |
| 05 Testing | accounts | Tests |
| 06 Spectral linting | accounts | Custom lint |
| 07 Inso and CI/CD | accounts | Inso CLI |
| 08 Mocking | `labs/transactions-service` | Mock / mockbin |
| 09 Secrets and collaboration | transactions | Vault · secrets |

**Modules 1–7** use the Accounts API (`localhost:8081`). **Modules 8–9** use the Transactions stack.

## Steps

### 1. Confirm version

1. Launch Insomnia.
2. macOS: **Insomnia → About Insomnia**. Windows/Linux: **Help → About**.
3. Confirm **13.5.0**.

### 2. Sign in

1. Sign in with email or SSO.
2. Create an account if needed. Scratch Pad alone will diverge from the Git Sync labs.

### 3. Home and Create

1. On home, find **Create** / **Import**.
2. Open **Create → API Collection** briefly; create the real project in Module 02.

## Summary and What Is Next

- Insomnia is a complete API IDE for Design, Debug, and Test
- Two tools: Desktop App and Inso CLI for automation
- Environments enable flexible, secure, collaborative workflows
- Enterprise features (Git Sync, RBAC, mocking, secrets) appear in later modules

![Summary](/img/module-01/module-01-summary.png)

**Next:** [Module 02 Project Setup and Git Integration](/docs/module-02-project-setup-git/)

## Verification

- [ ] Insomnia version is **13.5.0**
- [ ] You can separate Desktop App vs Inso CLI roles
- [ ] You can explain Design · Debug · Test
- [ ] You understand Global / Base / Sub and Shared / Private environments
- [ ] You keep secrets in Private environments or a vault
