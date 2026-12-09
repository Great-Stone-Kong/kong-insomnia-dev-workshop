---
title: "API 테스트"
---

Academy 코드: `KDLL-235`

## 목적

After-Response 스크립트로 구조화되고 재사용 가능한 테스트 케이스를 작성하여 모든 엔드포인트의 응답을 자동 검증합니다. 이어서 OpenAPI Spec에 `DELETE` operation을 추가하고 Semantic Versioning(`1.0.0` → `1.1.0`)과 Git 커밋 관리 방식을 실습합니다.

## 사전 조건

- Module 04 완료: `feature/api-spec-design` 브랜치가 `main`에 병합된 상태
- accounts-service 기동 (`http://localhost:8081`)
- Insomnia **13.5.0**
- 이 모듈부터 시작하는 경우: `insomnia-workshop-exports` 저장소의 `accounts-service/module-03/api-spec/module-03-end-state.yaml`을 임포트합니다.

## 랩

경로: `labs/accounts-service`

```bash
cd labs/accounts-service
docker compose up -d
```

## 실습 단계

### 1. 기능 브랜치 생성 (`main` 브랜치에서 시작)

Module 04 마지막 단계에서 `feature/api-spec-design` 브랜치를 `main`으로 병합했습니다. 이번 모듈의 작업은 반드시 **`main` 브랜치에서 새 기능 브랜치를 분기**하여 시작합니다.

1. Insomnia 좌측 하단 **Git(Sync)** 메뉴에서 현재 체크아웃된 브랜치가 **`main`**인지 확인합니다. (`main`이 아니라면 **Branches**에서 `main`을 **Checkout**하고 최신 상태를 **Pull**합니다.)
2. Git(Sync) 메뉴에서 **Branches**를 클릭합니다.
3. **New branch name**에 `feature/add-test-scripts-and-delete-endpoint`를 입력합니다.
4. **+ Create**를 클릭하여 새 브랜치로 전환합니다.

### 2. After-Response 테스트 스크립트 이해

Insomnia의 각 요청 **Scripts** → **After-response** 탭에는 하나 이상의 테스트를 작성할 수 있습니다.

- `insomnia.test(name, fn)`: 테스트 이름을 지정하고 검증 로직을 정의합니다.
- `insomnia.expect(...)`: Chai assertion([chaijs.com/api/assert](https://www.chaijs.com/api/assert/)) 문법으로 응답 상태 코드·본문·필드 타입을 검증합니다.

기본 예시:

```javascript
// Test HTTP Response code is expected 200
insomnia.test('Status code is 200', () => {
  insomnia.expect(insomnia.response.code).to.equal(200);
});
```

### 3. 엔드포인트별 테스트 스크립트 작성 및 실행

각 요청의 **Scripts** → **After-response** 탭에 아래 스크립트를 붙여넣고 **Send**를 클릭합니다. 우측 응답(Preview) 패널의 **Tests** 탭에서 모든 항목이 `PASS`인지 확인합니다.

#### 3-1. Create a new account (`POST /accounts`)

기존 After-Response 스크립트를 아래 내용으로 업데이트합니다. `account_id`를 환경 변수에 저장하고, 상태 코드 `201`과 응답 스키마를 검증합니다.

```javascript
// Extract account_id and store in environment
let data = insomnia.response.json();
insomnia.environment.set("accountId", data.account_id);

// Test HTTP Response code is expected 201
insomnia.test('Status code is 201', () => {
  insomnia.expect(insomnia.response.code).to.equal(201);
});

// Test HTTP Response Body conforms to schema
insomnia.test('Account has expected properties', () => {
  const account = insomnia.response.json();
  insomnia.expect(account).to.have.property('account_id').that.is.a('string');
  insomnia.expect(account).to.have.property('type').that.is.a('string');
  insomnia.expect(account).to.have.property('balance').that.is.a('number');
});
```

**Send** 실행 후 우측 **Tests** 탭에서 `2 / 2` PASS를 확인합니다.

#### 3-2. List all accounts (`GET /accounts`)

```javascript
// Test HTTP Response code is expected 200
insomnia.test('Status code is 200', () => {
  insomnia.expect(insomnia.response.code).to.equal(200);
});

// Test HTTP Response Body conforms to Schema
insomnia.test('Response is an array of accounts', () => {
  const accounts = insomnia.response.json();
  insomnia.expect(accounts).to.be.an('array');
  if (accounts.length > 0) {
    insomnia.expect(accounts[0]).to.have.property('account_id');
  }
});
```

**Send** 실행 후 우측 **Tests** 탭에서 `2 / 2` PASS를 확인합니다.

#### 3-3. Health Check (`GET /health`)

상태 코드 `200`과 본문에 `'Accounts API'`가 포함되어 있는지 검증합니다.

```javascript
// Test HTTP Response code is expected 200
insomnia.test('Status code is 200', () => {
  insomnia.expect(insomnia.response.code).to.equal(200);
});

// Test response body contains 'Accounts API'
insomnia.test("Body contains 'Accounts API'", () => {
  insomnia.expect(insomnia.response.text()).to.include('Accounts API');
});
```

#### 3-4. Credit an Account (`POST /accounts/:account_id/credit`)

상태 코드 `200`과 숫자형 `balance` 속성을 검증합니다.

```javascript
// Test HTTP Response code is expected 200
insomnia.test('Status code is 200', () => {
  insomnia.expect(insomnia.response.code).to.equal(200);
});

// Test response has numeric balance property
insomnia.test('Response has numeric balance', () => {
  insomnia.expect(insomnia.response.json()).to.have.property('balance').that.is.a('number');
});
```

#### 3-5. Debit an Account (`POST /accounts/:account_id/debit`)

상태 코드 `200`과 숫자형 `balance` 속성을 검증합니다.

```javascript
// Test HTTP Response code is expected 200
insomnia.test('Status code is 200', () => {
  insomnia.expect(insomnia.response.code).to.equal(200);
});

// Test response has numeric balance property
insomnia.test('Response has numeric balance', () => {
  insomnia.expect(insomnia.response.json()).to.have.property('balance').that.is.a('number');
});
```

#### 3-6. Retrieve a single account (`GET /accounts/:account_id`)

상태 코드 `200`과 문자열 `account_id` 속성을 검증합니다.

```javascript
// Test HTTP Response code is expected 200
insomnia.test('Status code is 200', () => {
  insomnia.expect(insomnia.response.code).to.equal(200);
});

// Test response has string account_id property
insomnia.test('Response has string account_id', () => {
  insomnia.expect(insomnia.response.json()).to.have.property('account_id').that.is.a('string');
});
```

### 4. 전체 테스트 실행 및 커밋

1. 작성한 모든 엔드포인트 요청을 실행하여 테스트가 전부 통과(`PASS`)하는지 확인합니다.
2. 좌측 하단 Git(Sync) 메뉴 → **Commit**을 엽니다.
3. 변경 사항을 스테이징하고 아래 메시지로 커밋·푸시합니다.
   - Commit message: `chore: Test scripts added with tests for all endpoints`
   - **Commit and push**

### 5. OpenAPI Spec에 DELETE 엔드포인트 추가

**Spec** 탭으로 이동하여 새 기능 추가에 맞게 버전을 올리고 `DELETE` operation을 정의합니다.

1. `info.version`을 `1.0.0`에서 `1.1.0`으로 업데이트합니다.

```yaml
info:
  title: Accounts API
  version: 1.1.0  # Updated: Add DELETE endpoint
```

2. `/accounts/{accountId}` (또는 `/accounts/{account_id}`) 경로 아래에 `delete` operation을 추가합니다.

```yaml
    delete:
      tags:
        - accounts
      operationId: deleteAccount
      summary: Delete an account
      description: Permanently removes the specified account. Cannot be undone.
      parameters:
        - name: accountId
          in: path
          required: true
          description: The UUID of the account to retrieve
          schema:
            type: string
            format: uuid
          example: 123e4567-e89b-12d3-a456-426614174000
      responses:
        '204':
          description: Account successfully deleted
```

### 6. DELETE 요청 수동 생성 및 테스트 작성

**Collection** 탭에서 `Delete an account` 요청을 수동으로 추가합니다.

1. 새 HTTP 요청 생성:
   - 이름: `Delete an account`
   - Method: `DELETE`
   - Path: `{{ _.base_url }}/accounts/:accountId` (경로 파라미터 `accountId` 값은 `{{ _.accountId }}`로 설정)
2. **Pre-request script**: Credit 요청에 Pre-request 스크립트가 있는 경우 복사해 넣습니다.
3. **After-response script**: 환경 변수에서 `accountId`를 제거하고 `204` 상태 코드를 검증하는 스크립트를 작성합니다.

```javascript
// Remove accountId from environment
insomnia.environment.unset("accountId");

// Test HTTP Response code is expected 204
insomnia.test('Status code is 204', () => {
  insomnia.expect(insomnia.response.code).to.equal(204);
});
```

> 참고: `accounts-service` 백엔드 구현이 아직 `DELETE` 엔드포인트를 지원하지 않으므로, 이 테스트는 구현이 추가되기 전까지 실패합니다.

### 7. 버전 관리 모범 사례 및 변경 사항 커밋

Semantic Versioning 원칙에 따라 변경 유형별로 버전을 관리하면 API 소비자에게 변경의 영향도를 명확히 전달할 수 있습니다.

| 변경 유형 | 버전 변경 | 예시 |
|-----------|-----------|------|
| Breaking change | Major (`1.0.0` → `2.0.0`) | 필드 제거, 동작 변경 |
| New features | Minor (`1.0.0` → `1.1.0`) | 엔드포인트 추가, 새 필드 추가 |
| Bug fixes | Patch (`1.0.0` → `1.0.1`) | 오타 수정, 예시 보완 |

Spec 확장(`1.1.0` + `DELETE` operation)과 `Delete an account` 요청·테스트 변경 사항을 `feature/add-test-scripts-and-delete-endpoint` 브랜치에 커밋하고 푸시합니다.

## 확인

- `main` 브랜치에서 `feature/add-test-scripts-and-delete-endpoint` 브랜치를 생성하여 작업함
- 모든 기존 엔드포인트(Create, List, Health, Credit, Debit, Get by ID)에 After-Response 테스트 스크립트가 작성되고 `PASS`함
- OpenAPI Spec 버전이 `1.1.0`으로 올라가고 `DELETE /accounts/{accountId}` operation이 추가됨
- `Delete an account` 요청과 `204` 검증 테스트 스크립트가 추가됨
- 변경 사항이 적절한 커밋 메시지와 함께 브랜치에 커밋·푸시됨
