---
title: "API 명세 설계"
---

Academy 코드: `KDLL-233`

## 목적

`labs/accounts-service`의 FastAPI 라우트·모델을 기준으로 Insomnia **Spec** 탭에서 Accounts OpenAPI 3.x 명세를 작성하고, 린트가 깨끗해질 때까지 고친 뒤 요청 생성 준비가 된 상태를 만듭니다.

## 사전 조건

- Module 02 완료 (`accounts-service` 컬렉션, `base_url`, 서비스 기동)
- Insomnia 13.5.0
- 소스 참고: `labs/accounts-service/accounts/api/routes.py`, `models.py`

## 랩

`labs/accounts-service`

`labs/accounts-service/api/`에는 미리 배포된 `oas.yaml`이 **없습니다**. 명세는 Insomnia Spec 탭에서 직접 작성합니다. 나중에 파일로 내보내기는 선택입니다.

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

### 1. Spec 탭 열기

1. Git Sync 프로젝트에서 `accounts-service` API Collection을 엽니다.
2. **Spec** 탭을 선택합니다. 가운데 패널이 OpenAPI 편집기입니다.
3. 왼쪽 사이드에 INFO / SERVERS / PATHS / SCHEMAS 등이 채워지는지 보며 작성합니다.

![Module 03 Spec 편집기](/img/module-03/module-03-1.png)

### 2. OpenAPI 골격 작성

편집기에 OpenAPI 3.0 또는 3.1/3.2 골격을 둡니다. 예시는 **3.1.0**입니다. 서버 URL은 환경과 맞춥니다.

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

### 3. components.schemas 추가

`AccountType`, `ErrorCode`, `Account`, `CreateAccountRequest`, `UpdateBalanceRequest`, `ErrorResponse`를 `components.schemas`에 정의합니다.

요점:

- `AccountType` / `ErrorCode`는 `type: string` + `enum`.
- `account_id`는 `format: uuid`.
- `initial_balance`는 `minimum: 0`.
- `ErrorResponse.error_code`는 `$ref`로 `ErrorCode`를 가리킵니다.

### 4. paths 작성

`paths`에 위 표의 엔드포인트를 추가합니다.

1. `GET` / `POST` `/accounts`
2. `GET` `/accounts/{account_id}` - `parameters`에 path `account_id` (uuid, required)
3. `POST` `/accounts/{account_id}/debit` 및 `/credit` - body는 `UpdateBalanceRequest`
4. (선택) `GET` `/health`

각 operation에 `operationId`, `summary`, `tags`, `requestBody`(해당 시), `responses`를 둡니다. 성공 스키마는 `$ref: '#/components/schemas/Account'` (목록은 array of Account). 오류는 `ErrorResponse`를 참조합니다.

### 5. Lint 패널로 수정

1. Spec 편집기 **아래** Lint 패널을 확인합니다.
2. warning 이상이면 Generate가 막힐 수 있습니다. 메시지대로 `$ref`, required, path parameter, response schema를 고칩니다.
3. UI에 표시되는 **`inso lint spec ...`** 힌트를 메모해 두면 Module 06–07에서 그대로 재현할 수 있습니다.

![Module 03 Lint 오류 또는 정리된 상태](/img/module-03/module-03-2.png)

### 6. Preview와 Generate 준비

1. Spec **Preview**(또는 동등한 미리보기)에서 paths·schemas가 보이는지 확인합니다.
2. 린트가 깨끗하면 **Generate → Requests**를 실행할 준비가 된 것입니다. 요청 생성·스크립트는 Module 04에서 이어 갑니다. 이 모듈에서는 린트 통과와 미리보기까지면 충분합니다.
3. (선택) Spec을 파일로 내보내 저장소에 둘 수 있습니다. 사전 제공 `api/oas.yaml`은 없다고 가정합니다.

![Module 03 Spec Preview](/img/module-03/module-03-3.png)

## 확인

- [ ] Spec에 list/create/get/debit/credit(및 선택적 health)이 있다.
- [ ] `Account`, `CreateAccountRequest`, `UpdateBalanceRequest`, `ErrorResponse`와 enum이 있다.
- [ ] Lint에 generate를 막는 warning/error가 없다.
- [ ] Preview에서 PATHS / SCHEMAS가 보인다.
