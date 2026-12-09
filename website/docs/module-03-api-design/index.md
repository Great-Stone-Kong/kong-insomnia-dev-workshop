---
title: "API 명세 설계"
---

Academy 코드: `KDLL-233`

## 목적

`labs/accounts-service`의 FastAPI 라우트·모델을 기준으로 Insomnia **Spec** 탭에서 Accounts OpenAPI 3.x 명세를 작성하고, 린트가 깨끗해질 때까지 고친 뒤 요청 생성 준비가 된 상태를 만듭니다.

## 사전 조건

- Module 02 완료 (Git Sync 프로젝트 연결, `labs/accounts-service` 기동, `feature/api-spec-design` 브랜치 생성)
- Insomnia 13.5.0
- 소스 참고: `labs/accounts-service/accounts/api/routes.py`, `models.py`

## 랩

`labs/accounts-service`

이 모듈에서는 Insomnia의 **Spec** 탭에서 OpenAPI 명세를 단계별로 직접 작성합니다.

## API 요약 (소스 기준)

| Method · Path | operationId | 요청 | 성공 응답 |
|---|---|---|---|
| `GET /accounts` | `listAccounts` | - | `200` `Account[]` |
| `POST /accounts` | `createAccount` | `CreateAccountRequest` | `201` `Account` |
| `GET /accounts/{account_id}` | `getAccountById` | path UUID | `200` `Account` |
| `POST /accounts/{account_id}/debit` | `debitAccount` | `UpdateBalanceRequest` | `200` `Account` |
| `POST /accounts/{account_id}/credit` | `creditAccount` | `UpdateBalanceRequest` | `200` `Account` |
| `GET /health` (선택) | `healthCheck` | - | `200` 문자열 |

스키마·열거:

- `AccountType`: `checking` \| `savings`
- `ErrorCode`: `INTERNAL_ERROR` \| `NOT_FOUND` \| `INSUFFICIENT_FUNDS` \| `INVALID_INPUT`
- `Account`: `account_id` (uuid), `type`, `balance` (number)
- `CreateAccountRequest`: `type`, `initial_balance` (≥ 0)
- `UpdateBalanceRequest`: `amount`
- `ErrorResponse`: `error_code`, `message`

에러 응답은 라우트별로 `400` / `404` / `500`과 `ErrorResponse`를 맞춥니다.

## 실습 단계

### 1. 작업 브랜치 확인

브랜치 생성은 **Module 02 Step 8**에서 이미 다뤘습니다.

1. Insomnia 좌측 하단 브랜치 표시가 `feature/api-spec-design`인지 확인합니다.
2. 아직 `main`에 있다면 Sync 메뉴 → **Branches**에서 `feature/api-spec-design` 브랜치로 전환(또는 생성)합니다.

### 2. Spec 편집기 열기 (Document 대체 방식)

> **Insomnia 13.5.0 변경 사항**: 이전 버전의 **Design Document(Document)** 생성 메뉴는 통합되어 없어졌습니다. 현재 버전에서는 **Collection**을 만든 뒤 상단 **Spec** 탭에서 OpenAPI 명세를 직접 작성합니다.

1. 프로젝트 이름 우측 메뉴의 점 세개 메뉴를 클릭하고,  **+ CREATE** → **API Collection**을 선택해 `accounts-service` 컬렉션을 만듭니다. (이미 생성되어 있다면 해당 컬렉션을 엽니다.)
   - Name: `accounts-service`
   - Forder : `labs/accounts-service/api`
2. 상단 탭에서 **Spec**을 선택합니다. 가운데 패널이 OpenAPI 편집기입니다.
3. 편집기에 아래 OpenAPI 3.1.0 기본 골격을 붙여 넣습니다. 왼쪽 사이드바에 `INFO`, `SERVERS`, `PATHS`, `SCHEMAS` 항목이 표시되는지 확인합니다.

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

![Module 03 API Collection 추가](/img/module-03/module-03-1-1.png)

![Module 03 API Collection 설정](/img/module-03/module-03-1-2.png)

![Module 03 Spec 구성](/img/module-03/module-03-1-3.png)

### 3. `components` (parameters · schemas) 추가

`components:` 블록 전체를 아래 내용으로 교체합니다.

요점:

- 공통 path parameter `AccountId` (`account_id`, UUID, required)를 정의해 재사용합니다.
- `AccountType`, `ErrorCode`는 `type: string` + `enum`으로 선언합니다.
- `account_id`는 `format: uuid`, `initial_balance`는 `minimum: 0`으로 제약합니다.
- `ErrorResponse.error_code`는 `$ref`로 `ErrorCode`를 참조합니다.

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

### 4. `paths` 작성

`paths: {}` 블록을 아래 내용으로 교체합니다.

요점:

- `GET /accounts`, `POST /accounts`, `GET /accounts/{account_id}`, `POST /accounts/{account_id}/debit`, `POST /accounts/{account_id}/credit` 5개 엔드포인트를 정의합니다.
- 각 operation에 `tags`, `operationId`, `summary`, `description`, `responses`를 포함합니다.
- 성공 응답은 `Account`(목록은 `Account` 배열), 오류 응답(`400`/`404`/`500`)은 `ErrorResponse`를 참조합니다.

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

### 5. Lint 패널 확인 및 보완

1. Spec 편집기 **아래** Lint 패널을 확인합니다.
2. `info.contact` 경고(`info-contact`) 등이 표시되면 `info:` 블록에 아래처럼 `contact`를 추가해 경고를 해소합니다.

```yaml
info:
  title: Accounts API
  description: Kong Bank account information and balances (workshop lab).
  version: 1.0.0
  contact:
    name: Accounts API Team
    email: accounts-api@example.com
```

3. 그 외 `$ref` 오타, `required`, path parameter, response schema 관련 error/warning이 남아 있다면 Lint 메시지대로 수정합니다.
4. UI에 표시되는 **`inso lint spec ...`** 힌트를 메모해 두면 Module 06–07에서 그대로 재현할 수 있습니다.

![Module 03 Lint 오류 또는 정리된 상태](/img/module-03/module-03-2.png)

### 6. Preview 확인 및 Generate 준비

1. Spec **Preview**(또는 동등한 미리보기)에서 `PATHS`와 `SCHEMAS`가 정상 렌더링되는지 확인합니다.
2. 린트가 깨끗하면 **Generate → Requests**를 실행할 준비가 된 것입니다. 요청 생성·스크립트는 Module 04에서 이어 갑니다. 이 모듈에서는 린트 통과와 미리보기까지면 충분합니다.
3. 좌측 하단 Sync 메뉴에서 변경 사항을 `feature/api-spec-design` 브랜치에 커밋·푸시합니다.

![Module 03 Spec Preview](/img/module-03/module-03-3.png)

## 완성본 (Completed OAS)

단계별 편집을 한 번에 적용하거나 결과를 비교하려면 아래 전체 YAML을 Insomnia **Spec** 탭에 그대로 붙여 넣으면 됩니다.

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

## 확인

- [ ] 현재 브랜치가 `feature/api-spec-design`이다.
- [ ] Spec에 list/create/get/debit/credit 엔드포인트가 있다.
- [ ] `Account`, `CreateAccountRequest`, `UpdateBalanceRequest`, `ErrorResponse`와 enum이 있다.
- [ ] Lint에 generate를 막는 warning/error가 없다.
- [ ] Preview에서 PATHS / SCHEMAS가 보인다.
