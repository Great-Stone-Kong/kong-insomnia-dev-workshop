---
title: "Designing an API Specification"
---

Academy code: `KDLL-233`

## Purpose

Author an OpenAPI 3.x Accounts spec in the Insomnia **Spec** tab from the FastAPI routes and models under `labs/accounts-service`, clear lint issues until the spec is generate-ready.

## Prerequisites

- Module 02 complete (Git Sync project connected, `labs/accounts-service` running, `feature/api-spec-design` branch created)
- Insomnia 13.5.0
- Source references: `labs/accounts-service/accounts/api/routes.py`, `models.py`, `main.py`

## Lab

`labs/accounts-service`

In this module, you author the OpenAPI specification step by step directly in the Insomnia **Spec** tab.

## API Summary (From Source)

| Method · Path | operationId | Request | Success |
|---|---|---|---|
| `GET /health` | `healthCheck` | - | `200` string |
| `GET /accounts` | `listAccounts` | - | `200` `Account[]` |
| `POST /accounts` | `createAccount` | `CreateAccountRequest` | `201` `Account` |
| `GET /accounts/{account_id}` | `getAccountById` | path UUID | `200` `Account` |
| `POST /accounts/{account_id}/debit` | `debitAccount` | `UpdateBalanceRequest` | `200` `Account` |
| `POST /accounts/{account_id}/credit` | `creditAccount` | `UpdateBalanceRequest` | `200` `Account` |

Schemas and enums:

- `AccountType`: `checking` \| `savings`
- `ErrorCode`: `INTERNAL_ERROR` \| `NOT_FOUND` \| `INSUFFICIENT_FUNDS` \| `INVALID_INPUT`
- `Account`: `account_id` (uuid), `type`, `balance` (number)
- `CreateAccountRequest`: `type`, `initial_balance` (≥ 0)
- `UpdateBalanceRequest`: `amount`
- `ErrorResponse`: `error_code`, `message`

Align error responses per route with `400` / `404` / `500` and `ErrorResponse`.

## Steps

### 1. Confirm the working branch

Branch creation was already covered in **Module 02 Step 8**.

1. Confirm that the branch indicator in the bottom-left corner of Insomnia shows `feature/api-spec-design`.
2. If you are still on `main`, open the Sync menu → **Branches** and switch to (or create) `feature/api-spec-design`.

### 2. Open the Spec editor (Alternative to Design Document)

> **Insomnia 13.5.0 change**: The standalone **Design Document (Document)** creation option from older versions has been consolidated. In the current version, create a **Collection** and author the OpenAPI specification directly in its **Spec** tab.

1. Inside your Git Sync project, click **+ New** → **Request Collection** and create `accounts-service` (or open it if it already exists).
2. Select the **Spec** tab at the top. The center pane is the OpenAPI editor.
3. Paste the OpenAPI 3.1.0 skeleton below into the editor (`contact` is intentionally omitted here and added in Step 5 during the lint check).
4. Verify that `INFO`, `SERVERS`, `PATHS`, and `SCHEMAS` appear in the left sidebar.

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
    description: Create, list, fetch, credit, and debit accounts
paths: {}
components:
  schemas: {}
```

![Module 03 API Collection create](/img/module-03/module-03-1-1.png)

![Module 03 API Collection settings](/img/module-03/module-03-1-2.png)

![Module 03 Spec editor](/img/module-03/module-03-1-3.png)

### 3. Add `components.schemas` (Minimal example)

Start with just `AccountType` and `Account` to see how schemas appear under `SCHEMAS` in the left sidebar. Replace the `components:` block with the following YAML.

- Because no `paths` reference these `components` yet, the Lint panel will show unused-component warnings.

```yaml
components:
  schemas:
    AccountType:
      type: string
      enum:
        - checking
        - savings
    Account:
      type: object
      required:
        - account_id
        - type
        - balance
      properties:
        account_id:
          type: string
          format: uuid
        type:
          $ref: "#/components/schemas/AccountType"
        balance:
          type: number
          format: double
```

### 4. Add `paths` (Single endpoint example)

Add a single `GET /accounts` endpoint to see `$ref` resolution and how endpoints appear under `PATHS`. Replace `paths: {}` with the following YAML.

```yaml
paths:
  /accounts:
    get:
      tags:
        - accounts
      operationId: listAccounts
      summary: List all accounts
      description: Returns every account with type and balance.
      responses:
        "200":
          description: Account list
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: "#/components/schemas/Account"
```

### 5. Review and fix with the Lint panel

1. Check the **Lint** panel below the Spec editor.
2. When the `info-contact` warning (`Info object must have "contact" object.`) appears, add `contact` under `info:` to resolve it:

```yaml
info:
  title: Accounts API
  description: Kong Bank account information and balances (workshop lab).
  version: 1.0.0
  contact:
    name: Accounts API Team
    email: accounts-api@example.com
```

3. Fix any remaining `$ref`, `required`, path parameter, or response schema warnings/errors reported by the panel.
4. Note any **`inso lint spec ...`** hint shown in the UI for Modules 06–07.

### 6. Apply the full OAS, verify Preview, and prepare for Generate

1. Paste the complete YAML from **Completed OAS** below into the Spec editor to include all `accounts-service` endpoints (`/health`, `/accounts`, `/accounts/{account_id}`, `/debit`, `/credit`) and schemas.
2. Confirm there are no errors or warnings in the Lint panel.
3. Open Spec **Preview** (or equivalent) and confirm `PATHS` and `SCHEMAS` render properly.
4. When lint is clean, the collection is ready for **Generate → Requests**. Creating and scripting those requests continues in Module 04.
5. Commit and push your changes to `feature/api-spec-design` from the Sync menu in the bottom-left corner. Use the following commit message:
   - Message: Add Module 03 Accounts API OpenAPI spec
   - `Commit and push`

![Module 03 Spec Preview & branch](/img/module-03/module-03-3-1.png)

![Module 03 Commit and push](/img/module-03/module-03-3-2.png)

## Completed OAS

This is the complete OpenAPI 3.1.0 specification covering every endpoint (including `/health`) and schema supported by `labs/accounts-service`. Copy and paste it directly into the Insomnia **Spec** tab.

```yaml
openapi: 3.1.0
info:
  title: Accounts API
  description: Kong Bank account information and balances (workshop lab).
  version: 1.0.0
  contact:
    name: Accounts API Team
    email: accounts-api@example.com
servers:
  - url: http://localhost:8081
    description: Local accounts-service
tags:
  - name: health
    description: Service health check
  - name: accounts
    description: Create, list, fetch, credit, and debit accounts
paths:
  /health:
    get:
      tags:
        - health
      operationId: healthCheck
      summary: Health check endpoint
      description: Returns the API's health status.
      responses:
        "200":
          description: Service is healthy
          content:
            application/json:
              schema:
                type: string
                example: Accounts API is running
  /accounts:
    get:
      tags:
        - accounts
      operationId: listAccounts
      summary: List all accounts
      description: Returns every account with type and balance.
      responses:
        "200":
          description: Account list
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: "#/components/schemas/Account"
        "500":
          description: Internal error
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/ErrorResponse"
    post:
      tags:
        - accounts
      operationId: createAccount
      summary: Create a new account
      description: Creates an account with an initial balance. Account ID is generated server-side.
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: "#/components/schemas/CreateAccountRequest"
      responses:
        "201":
          description: Account created
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Account"
        "400":
          description: Invalid input
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/ErrorResponse"
        "500":
          description: Internal error
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/ErrorResponse"
  /accounts/{account_id}:
    get:
      tags:
        - accounts
      operationId: getAccountById
      summary: Retrieve a single account
      description: Returns details for the specified account including current balance.
      parameters:
        - $ref: "#/components/parameters/AccountId"
      responses:
        "200":
          description: Account found
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Account"
        "404":
          description: Account not found
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/ErrorResponse"
        "500":
          description: Internal error
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/ErrorResponse"
  /accounts/{account_id}/debit:
    post:
      tags:
        - accounts
      operationId: debitAccount
      summary: Debit an account
      description: Decreases the account balance by the specified amount.
      parameters:
        - $ref: "#/components/parameters/AccountId"
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: "#/components/schemas/UpdateBalanceRequest"
      responses:
        "200":
          description: Debit applied
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Account"
        "400":
          description: Insufficient funds or invalid amount
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/ErrorResponse"
        "404":
          description: Account not found
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/ErrorResponse"
        "500":
          description: Internal error
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/ErrorResponse"
  /accounts/{account_id}/credit:
    post:
      tags:
        - accounts
      operationId: creditAccount
      summary: Credit an account
      description: Increases the account balance by the specified amount.
      parameters:
        - $ref: "#/components/parameters/AccountId"
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: "#/components/schemas/UpdateBalanceRequest"
      responses:
        "200":
          description: Credit applied
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Account"
        "400":
          description: Invalid amount
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/ErrorResponse"
        "404":
          description: Account not found
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/ErrorResponse"
        "500":
          description: Internal error
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/ErrorResponse"
components:
  parameters:
    AccountId:
      name: account_id
      in: path
      required: true
      description: Account UUID
      schema:
        type: string
        format: uuid
  schemas:
    AccountType:
      type: string
      enum:
        - checking
        - savings
    ErrorCode:
      type: string
      enum:
        - INTERNAL_ERROR
        - NOT_FOUND
        - INSUFFICIENT_FUNDS
        - INVALID_INPUT
    Account:
      type: object
      required:
        - account_id
        - type
        - balance
      properties:
        account_id:
          type: string
          format: uuid
        type:
          $ref: "#/components/schemas/AccountType"
        balance:
          type: number
          format: double
    CreateAccountRequest:
      type: object
      required:
        - type
        - initial_balance
      properties:
        type:
          $ref: "#/components/schemas/AccountType"
        initial_balance:
          type: number
          format: double
          minimum: 0
    UpdateBalanceRequest:
      type: object
      required:
        - amount
      properties:
        amount:
          type: number
          format: double
    ErrorResponse:
      type: object
      required:
        - error_code
        - message
      properties:
        error_code:
          $ref: "#/components/schemas/ErrorCode"
        message:
          type: string
```

## Verification

- [ ] Current branch is `feature/api-spec-design`.
- [ ] Spec includes health and list/create/get/debit/credit endpoints.
- [ ] `Account`, `CreateAccountRequest`, `UpdateBalanceRequest`, `ErrorResponse`, and enums are present.
- [ ] Lint has no warning/error that blocks Generate.
- [ ] Preview shows PATHS / SCHEMAS.
