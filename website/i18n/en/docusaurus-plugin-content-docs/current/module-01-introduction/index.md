---
title: "Introduction to Kong Insomnia"
---

Academy code: `KDLL-231`

## Purpose

Learn what Kong Insomnia 13.5.0 is, how the UI is organized, and where design, test, automation, mock, and secrets fit in this workshop.

## Prerequisites

- Insomnia **13.5.0** installed
- Ability to clone this workshop repository locally (used from the next module)

## Lab

None (product overview)

## What Insomnia Is

Kong Insomnia is a **collaborative API IDE** for designing, calling, testing, and sharing APIs. It is more than an HTTP client: OpenAPI specs, environments, tests, Git sync, mocks, and secrets/Vault stay in one workspace.

This workshop targets Insomnia **13.5.0**. Prefer the **API Collection → Spec** tab for OpenAPI work instead of the older separate Design Document workspace type.

## 13.5 Highlights (Workshop-Relevant)

| Feature | Why it matters here |
|---|---|
| API Collection + Spec | One OpenAPI spec per collection. Module 03 authors the Accounts API in Spec. |
| Collection-level Auth / Headers / Scripts / Docs | Shared settings at collection scope without wrapping everything in a folder (Module 04). |
| OpenAPI 3.1 / 3.2 | Write and lint modern OpenAPI in the Spec editor (Modules 03, 06). |
| Lint → CLI hint | Spec linting surfaces the matching `inso lint spec` command (Modules 06–07). |
| Local encryption | Sensitive local DB fields are encrypted; Inso may need `INSOMNIA_ENCRYPTION_KEY` / `--encryption-key`. |
| Confidential env vars | Masked environment values (13.4+). |
| Git Sync | Version project assets as YAML under `.insomnia` (Modules 02, 07). |
| Mocks | Response Mock tab or self-hosted mockbin (Module 08). |
| Secrets / Vault | Separate credentials from collections (Module 09). |

## Mental Model: Workspace · Project · Collection

1. **Organization / Workspace** - Your Insomnia org (or Personal) space; projects appear in the left sidebar.
2. **Project** - Chooses storage (Local Vault, Git Sync, Cloud, and so on). This workshop uses **Git Sync** against the lab repo.
3. **API Collection** - The working unit inside a project: Spec, generated requests, Environments, Tests, and collection-level Auth/Headers/Scripts/Docs.

Requests live under the collection (or folders). Environments hold values such as `base_url`.

## UI Locations: Spec · Collection · Tests · Environments

Open an API Collection and switch among:

| Area | Role |
|---|---|
| **Spec** | OpenAPI YAML/JSON, lint, preview, Generate → Requests |
| **Collection** (request tree) | Folders and requests, Auth/Headers/Scripts/Docs, send and response |
| **Tests** | Suites at collection, folder, or request scope |
| **Environments** | Base / Sub environments, `base_url`, confidential variables |

From the welcome/home screen, use **Create** for an API Collection or **Import** for an existing spec or export.

![Module 01 welcome or home](/img/module-01/module-01-1.png)

![Module 01 Create API Collection](/img/module-01/module-01-2.png)

![Module 01 Spec / Collection / Tests tabs](/img/module-01/module-01-3.png)

## Workshop Map

| Module | Lab | Focus |
|---|---|---|
| 01 Introduction | None | Insomnia 13.5 product tour |
| 02 Project and Git | `labs/accounts-service` | Start service, Git Sync, `base_url` |
| 03 API design | accounts | Author OpenAPI in Spec |
| 04 Collections and scripting | accounts | Collection Auth/Headers/Scripts |
| 05 Testing | accounts | Tests tab |
| 06 Spectral linting | accounts | Custom lint rules |
| 07 Inso and CI/CD | accounts | `.insomnia` + Inso CLI |
| 08 Mocking | `labs/transactions-service` | Mock / mockbin |
| 09 Secrets and collaboration | transactions | Vault · secrets |

**Modules 1–7** use the Accounts API (`localhost:8081`). **Modules 8–9** use the Transactions stack (`8082` and related services).

## Steps

### 1. Confirm version

1. Launch Insomnia.
2. macOS: **Insomnia → About Insomnia**. Windows/Linux: **Help → About** (or app version in Preferences).
3. Confirm **13.5.0**. Other versions may differ in labels; align to 13.5.0 for this workshop.

### 2. Orient on home and Create

1. On welcome/home, find recent projects plus **Create** / **Import**.
2. Open **Create → API Collection** briefly if you want; you will create the real project and collection in Module 02.

### 3. Locate tabs (optional)

If you already have a collection open, confirm **Spec**, the request tree (Collection), **Tests**, and **Environments**. Otherwise revisit after Module 02.

## Verification

- [ ] Insomnia version is **13.5.0**.
- [ ] You can explain Workspace → Project → API Collection.
- [ ] You know where Spec, Collection, Tests, and Environments live.
- [ ] You know modules 1–7 are accounts and 8–9 are transactions.
