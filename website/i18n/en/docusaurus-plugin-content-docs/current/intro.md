---
title: "Workshop overview"
---

This workshop teaches developers to design, test, and automate APIs with **Kong Insomnia 13.5.0**. Topics cover OpenAPI specifications, collections and scripting, testing, Spectral linting, Inso CLI and CI/CD, mocking, Git integration, and secrets collaboration.

The original course is Kong Academy [(KDAC-203) Kong Insomnia for Developers](https://education.konghq.com/learning-journey-progression/journey/edbbf9c2-8463-45c2-a042-1fa72a8ca1b2).

## Audience

- Backend and full-stack developers who want a structured Insomnia design-and-verify workflow
- QA and platform engineers who connect collection tests and Inso CLI to CI
- Teams that bring Git collaboration and secret management into Insomnia

## Prerequisites

| Item | Requirement |
|---|---|
| Insomnia | **13.5.0** (for example `/Applications/Insomnia.app`) |
| Docker | Run the lab services |
| Node.js | Install and run Inso CLI when needed |
| Git | Project sync and version control |

## Lab map

| Modules | Lab path |
|---|---|
| 01–07 | [`labs/accounts-service`](https://github.com/Great-Stone-Kong/kong-insomnia-dev-workshop/tree/main/labs/accounts-service) |
| 08–09 | [`labs/transactions-service`](https://github.com/Great-Stone-Kong/kong-insomnia-dev-workshop/tree/main/labs/transactions-service) |

The Module 09 Vault demo uses the well-known local `root` token from Academy materials. It is workshop-local demo only and must not be used as a production secret.

## Time table

| Module | Title | Academy | Time |
|---|---|---|---|
| [01](/docs/module-01-introduction) | Introduction to Kong Insomnia | KDLL-231 | ~20 min |
| [02](/docs/module-02-project-setup-git) | Project Setup & Git Integration | KDLL-232 | ~25 min |
| [03](/docs/module-03-api-design) | Designing an API Specification | KDLL-233 | ~30 min |
| [04](/docs/module-04-collections-scripting) | Collections and Scripting | KDLL-234 | ~30 min |
| [05](/docs/module-05-testing) | Testing APIs | KDLL-235 | ~30 min |
| [06](/docs/module-06-spectral-linting) | Custom Linting with Spectral | KDLL-236 | ~25 min |
| [07](/docs/module-07-inso-cicd) | CI/CD Testing with Inso CLI | KDLL-237 | ~30 min |
| [08](/docs/module-08-mocking) | Mocking with Insomnia | KDLL-238 | ~25 min |
| [09](/docs/module-09-secrets-collaboration) | Secrets and Secure Collaboration | KDLL-239 | ~25 min |

Total about 4 hours.

## Site

Published docs are served on GitHub Pages:

https://great-stone-kong.github.io/kong-insomnia-dev-workshop/

Local preview:

```bash
cd website
npm ci
npm start
```

## How to proceed

1. Start at [Module 01](/docs/module-01-introduction) and continue in order.
2. For modules 01–07, start `labs/accounts-service` with Docker.
3. For modules 08–09, switch to `labs/transactions-service`.
4. Screenshot slots in each module are filled by later content workers.
