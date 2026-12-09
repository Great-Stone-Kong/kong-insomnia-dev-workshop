# Kong Insomnia Developer Workshop

Hands-on workshop for **Kong Insomnia 13.5.0**: API design, collections, testing, Spectral linting, Inso CLI / CI/CD, mocking, Git sync, and secrets collaboration.

- **Workshop site (GitHub Pages):** https://great-stone-kong.github.io/kong-insomnia-dev-workshop/
- Default locale: **Korean (`ko`)** with English via the language switcher
- Docs source: [`website/`](./website/) (Docusaurus 3.10.2)

## Purpose

Developers practice the Insomnia workflow end to end against two local lab services (`accounts-service`, `transactions-service`).

## Student repository

Template: https://github.com/Great-Stone-Kong/kong-insomnia-dev-workshop

1. Create `kong-insomnia-dev-workshop-<your-initials>` with **Use this template**.
2. After clone, start the Accounts lab from `labs/accounts-service`:

```bash
cd labs/accounts-service
docker compose up -d
```

## Layout

| Path | Role |
|---|---|
| [`website/`](./website/) | Student docs site (Docusaurus, ko/en) |
| [`labs/accounts-service/`](./labs/accounts-service/) | Modules 01–07 lab service |
| [`labs/transactions-service/`](./labs/transactions-service/) | Modules 08–09 lab service (mocking, Vault secrets) |

## Audience

API developers and QA engineers who design, test, and automate APIs with Insomnia and Inso CLI.

## Labs

| Lab | Modules | Notes |
|---|---|---|
| Accounts | 01–07 | OpenAPI, collections, tests, Spectral, Inso CI |
| Transactions | 08–09 | Mocks; Vault demo uses the well-known local `root` token from Academy materials (workshop-local demo only) |

## Run the docs site locally

```bash
cd website
npm ci
npm start
```
