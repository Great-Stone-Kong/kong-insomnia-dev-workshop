---
title: "Designing an API Specification"
---

Academy code: `KDLL-233`

## Purpose

Author an OpenAPI 3.x Accounts spec in the Insomnia **Spec** tab from the FastAPI routes and models under `labs/accounts-service`, clear lint issues until the spec is generate-ready.

## Prerequisites

- Module 02 complete (Git Sync project connected, `labs/accounts-service` running, `feature/api-spec-design` branch created)
- Insomnia 13.5.0
- Source references: `labs/accounts-service/accounts/api/routes.py`, `models.py`

## Lab

`labs/accounts-service`

In this module, you author the OpenAPI specification step by step directly in the Insomnia **Spec** tab.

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

### 1. Confirm the working branch

Branch creation was already covered in **Module 02 Step 8**.

1. Confirm that the branch indicator in the bottom-left corner of Insomnia shows `feature/api-spec-design`.
2. If you are still on `main`, open the Sync menu → **Branches** and switch to (or create) `feature/api-spec-design`.

### 2. Open the Spec editor (Alternative to Design Document)

> **Insomnia 13.5.0 change**: The standalone **Design Document (Document)** creation option from older versions has been consolidated. In the current version, create a **Collection** and author the OpenAPI specification directly in its **Spec** tab.

1. Inside your Git Sync project, click **+ New** → **Request Collection** and create `accounts-service` (or open it if it already exists).
2. Select the **Spec** tab at the top. The center pane is the OpenAPI editor.
3. Paste the OpenAPI 3.1.0 skeleton below into the editor and verify that `INFO`, `SERVERS`, `PATHS`, and `SCHEMAS` appear in the left sidebar.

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
  - name: accounts
    description: Create, list, fetch, credit, and debit accounts
paths: {}
components:
  parameters: {}
  schemas: {}
```

![Module 03 Spec editor](/img/module-03/module-03-1.png)

### 3. Add `components` (parameters & schemas)

Replace the entire `components:` block with the following YAML.

Key points:

- Define a reusable path parameter `AccountId` (`account_id`, UUID, required).
- Declare `AccountType` and `ErrorCode` as `type: string` with `enum`.
- Constrain `account_id` with `format: uuid` and `initial_balance` with `minimum: 0`.
- Reference `ErrorCode` from `ErrorResponse.error_code` via `$ref`.

```yaml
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

### 4. Author `paths`

Replace `paths: {}` with the following YAML.

Key points:

- Define the 5 endpoints: `GET /accounts`, `POST /accounts`, `GET /accounts/{account_id}`, `POST /accounts/{account_id}/debit`, and `POST /accounts/{account_id}/credit`.
- Include `tags`, `operationId`, `summary`, `description`, and `responses` for each operation.
- Success responses reference `Account` (or an array of `Account` for listing); error responses (`400`/`404`/`500`) reference `ErrorResponse`.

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
```

### 5. Review and fix with the Lint panel

1. Check the **Lint** panel below the Spec editor.
2. If an `info-contact` warning appears, add `contact` under `info:` to resolve it:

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

![Module 03 lint errors or clean](/img/module-03/module-03-2.png)

### 6. Preview and generate-ready state

1. Open Spec **Preview** (or equivalent) and confirm `PATHS` and `SCHEMAS` render properly.
2. When lint is clean, the collection is ready for **Generate → Requests**. Creating and scripting those requests continues in Module 04; this module stops at lint-clean plus preview.
3. Commit and push your changes to `feature/api-spec-design` from the Sync menu in the bottom-left corner.

![Module 03 Spec Preview](/img/module-03/module-03-3.png)

## Completed OAS

To apply the complete specification in one step or compare your work, paste the full YAML below directly into the Insomnia **Spec** tab.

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
  - name: accounts
    description: Create, list, fetch, credit, and debit accounts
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
- [ ] Spec includes list/create/get/debit/credit endpoints.
- [ ] `Account`, `CreateAccountRequest`, `UpdateBalanceRequest`, `ErrorResponse`, and enums are present.
- [ ] Lint has no warning/error that blocks Generate.
- [ ] Preview shows PATHS / SCHEMAS.
