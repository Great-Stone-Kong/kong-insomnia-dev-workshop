---
title: "Designing an API Specification"
---

Academy code: `KDLL-233`

## Purpose

Author an OpenAPI 3.x Accounts spec in the Insomnia **Spec** tab from the FastAPI routes and models under `labs/accounts-service`, clear lint issues until the spec is generate-ready.

## Prerequisites

- Module 02 complete (`accounts-service` collection, `base_url`, service running)
- Insomnia 13.5.0
- Source references: `labs/accounts-service/accounts/api/routes.py`, `models.py`

## Lab

`labs/accounts-service`

There is **no** pre-shipped `oas.yaml` under `labs/accounts-service/api/`. Create the spec in the Insomnia Spec tab. Exporting to a file later is optional.

## API Summary (From Source)

| Method · Path | operationId | Request | Success |
|---|---|---|---|
| `GET /accounts` | `listAccounts` | - | `200` `Account[]` |
| `POST /accounts` | `createAccount` | `CreateAccountRequest` | `201` `Account` |
| `GET /accounts/{account_id}` | `getAccountById` | path UUID | `200` `Account` |
| `POST /accounts/{account_id}/debit` | `debitAccount` | `UpdateBalanceRequest` | `200` `Account` |
| `POST /accounts/{account_id}/credit` | `creditAccount` | `UpdateBalanceRequest` | `200` `Account` |
| `GET /health` (optional) | `healthCheck` | - | `200` string |

Schemas and enums:

- `AccountType`: `checking` \| `savings`
- `ErrorCode`: `INTERNAL_ERROR` \| `NOT_FOUND` \| `INSUFFICIENT_FUNDS` \| `INVALID_INPUT`
- `Account`: `account_id` (uuid), `type`, `balance` (number)
- `CreateAccountRequest`: `type`, `initial_balance` (≥ 0)
- `UpdateBalanceRequest`: `amount`
- `ErrorResponse`: `error_code`, `message`

Align error responses per route with `400` / `404` / `500` and `ErrorResponse`.

## Steps

### 1. Open the Spec tab

1. In the Git Sync project, open the `accounts-service` API Collection.
2. Select the **Spec** tab. The center pane is the OpenAPI editor.
3. Watch INFO / SERVERS / PATHS / SCHEMAS fill in the left sidebar as you type.

![Module 03 Spec editor](/img/module-03/module-03-1.png)

### 2. Scaffold OpenAPI

Start with OpenAPI 3.0 or 3.1/3.2. Example uses **3.1.0**. Match the server URL to your lab.

```yaml
openapi: 3.1.0
info:
  title: Accounts API
  description: Kong Bank account information and balances (workshop lab).
  version: 1.0.0
servers:
  - url: http://localhost:8081
    description: Local accounts-service
tags:
  - name: accounts
  - name: health
paths: {}
components:
  schemas: {}
```

### 3. Add components.schemas

Define `AccountType`, `ErrorCode`, `Account`, `CreateAccountRequest`, `UpdateBalanceRequest`, and `ErrorResponse` under `components.schemas`.

Key points:

- `AccountType` / `ErrorCode`: `type: string` with `enum`.
- `account_id`: `format: uuid`.
- `initial_balance`: `minimum: 0`.
- `ErrorResponse.error_code`: `$ref` to `ErrorCode`.

### 4. Author paths

Add the endpoints from the table to `paths`:

1. `GET` / `POST` `/accounts`
2. `GET` `/accounts/{account_id}` - path parameter `account_id` (uuid, required)
3. `POST` `/accounts/{account_id}/debit` and `/credit` - body `UpdateBalanceRequest`
4. (Optional) `GET` `/health`

Give each operation `operationId`, `summary`, `tags`, `requestBody` when needed, and `responses`. Success schemas use `$ref: '#/components/schemas/Account'` (list as array of Account). Errors reference `ErrorResponse`.

### 5. Fix with the lint panel

1. Check the **Lint** panel below the Spec editor.
2. Warning-level issues can block Generate. Fix `$ref`, required fields, path parameters, and response schemas from the messages.
3. Note any **`inso lint spec ...`** hint shown in the UI for Modules 06–07.

![Module 03 lint errors or clean](/img/module-03/module-03-2.png)

### 6. Preview and generate-ready state

1. Use Spec **Preview** (or equivalent) and confirm paths and schemas appear.
2. When lint is clean, the collection is ready for **Generate → Requests**. Creating and scripting those requests continues in Module 04; this module stops at lint-clean plus preview.
3. (Optional) Export the Spec to a file in the repo. Do not assume a shipped `api/oas.yaml`.

![Module 03 Spec Preview](/img/module-03/module-03-3.png)

## Verification

- [ ] Spec includes list/create/get/debit/credit (and optional health).
- [ ] `Account`, `CreateAccountRequest`, `UpdateBalanceRequest`, `ErrorResponse`, and enums are present.
- [ ] Lint has no warning/error that blocks Generate.
- [ ] Preview shows PATHS / SCHEMAS.
