---
title: "API 테스트"
---

Academy 코드: `KDLL-235`

## 목적

Module 04 컬렉션의 accounts 요청으로 Collection **Tests** 영역에 Test Suite를 만들고, 상태 코드·JSON 필드·잔액 부족(negative) 케이스를 assertion으로 검증합니다. 동일 스위트는 Module 07에서 Inso CLI로 다시 실행합니다.

## 사전 조건

- Module 04 완료: 생성된 요청, `base_url`, Create after-response로 `accountId` 캡처 가능
- accounts-service 기동 (`http://localhost:8081`)
- Insomnia **13.5.0**

## 랩

경로: `labs/accounts-service`

```bash
cd labs/accounts-service
docker compose up -d
```

이 모듈에서 다루는 응답 계약:

| 케이스 | 기대 상태 | 본문 요지 |
|--------|-----------|-----------|
| Create 성공 | 201 | `account_id`, `type`, `balance` |
| Get 성공 | 200 | 동일 필드 |
| Debit 잔액 초과 | 400 | FastAPI `detail` 안에 `error_code`, `message` (ErrorResponse) |
| Create/입력 오류 | 400 또는 422 | 잘못된 금액·스키마에 따라 다름 - 이 랩의 invalid는 debit `amount: 0` → 400 |

잔액 부족 시 서비스는 `error_code: INSUFFICIENT_FUNDS`를 반환합니다. FastAPI `HTTPException`이라 본문은 보통 다음 형태입니다.

```json
{
  "detail": {
    "error_code": "INSUFFICIENT_FUNDS",
    "message": "Failed to debit account: Insufficient funds - ..."
  }
}
```

## 실습 단계

### 1. Tests 탭 표시 (13.3+)

Insomnia 13.3부터 legacy unit test UI(**Tests** 탭)는 기본 숨김입니다. Collection에 기존 테스트가 없으면 탭이 보이지 않을 수 있습니다.

1. **Preferences** → **General** → **Application**
2. **Show legacy unit tests**를 켭니다.
3. accounts API Collection을 다시 열면 **Tests** 탭이 보입니다.

요청 **Scripts**의 `insomnia.test()`도 유효한 검증 방법입니다. 이 모듈과 Module 07(Inso `run test`)은 Collection **Tests** 스위트를 기준으로 합니다.

### 2. Test Suite 생성

1. Collection에서 **Tests** 탭을 엽니다.
2. 사이드바 **New test suite**를 클릭합니다.
3. 스위트 이름을 `Accounts flows`로 둡니다.

필요하면 스위트를 나눕니다. 예: `Accounts happy path`, `Accounts negative`.

![Test Suite · 테스트 편집기](/img/module-05/module-05-1.png)

### 3. Create 201 · JSON 필드 assertion

1. 스위트에서 **New test**를 클릭합니다.
2. 테스트 이름: `Create account returns 201`
3. **Select a request**에서 Module 04의 Create (`POST /accounts`)를 선택합니다.
4. 스크립트를 다음처럼 작성합니다.

```javascript
const response = await insomnia.send();
const body = JSON.parse(response.data);

expect(response.status).to.equal(201);
expect(body).to.have.property("account_id");
expect(body).to.have.property("balance");
expect(body).to.have.property("type");
expect(body.type).to.be.oneOf(["checking", "savings"]);
expect(body.balance).to.be.a("number");
```

Create Body가 Module 04와 같이 `type` / `initial_balance`를 갖는지 확인합니다. 테스트가 환경을 공유하면, Create 요청의 after-response가 여전히 `accountId`를 갱신합니다.

![상태·본문 assertion](/img/module-05/module-05-2.png)

### 4. Get 200 assertion

1. **New test** → 이름 `Get account returns 200`
2. 요청: Get by id (`GET /accounts/{account_id}`), 경로에 `{{ _.accountId }}` 사용
3. 스크립트:

```javascript
const response = await insomnia.send();
const body = JSON.parse(response.data);

expect(response.status).to.equal(200);
expect(body).to.have.property("account_id");
expect(body).to.have.property("balance");
expect(body).to.have.property("type");
expect(body.account_id).to.equal(insomnia.environment.get("accountId"));
```

스위트 실행 순서가 Create 다음인지 확인합니다. `accountId`가 비어 있으면 먼저 Create 테스트를 실행하거나 Debug에서 Create를 한 번 보냅니다.

### 5. Invalid 입력 400 assertion

잘못된 debit 금액으로 400을 검증합니다.

1. Debit 요청 Body를 `{ "amount": 0 }`으로 두거나, 동일 path용 복사 요청 `Debit invalid amount`를 만듭니다.
2. **New test** → `Debit invalid amount returns 400`
3. 해당 debit 요청을 선택합니다.

```javascript
const response = await insomnia.send();
const body = JSON.parse(response.data);

expect(response.status).to.equal(400);
expect(body).to.have.property("detail");
expect(body.detail).to.have.property("error_code");
expect(body.detail).to.have.property("message");
expect(body.detail.error_code).to.equal("INVALID_INPUT");
```

### 6. Negative: 잔액 초과 debit

1. 잔액보다 큰 금액용 요청을 준비합니다. 예: Body `{ "amount": 999999 }`인 `Debit insufficient funds`.
2. 경로의 `accountId`는 잔액이 있는 계좌(직전 Create)를 가리켜야 합니다.
3. **New test** → `Debit over balance returns 400 INSUFFICIENT_FUNDS`

```javascript
const response = await insomnia.send();
const body = JSON.parse(response.data);

expect(response.status).to.equal(400);
expect(body.detail.error_code).to.equal("INSUFFICIENT_FUNDS");
expect(body.detail.message).to.be.a("string");
expect(body.detail.message.toLowerCase()).to.include("insufficient");
```

ErrorResponse 형태(`error_code` + `message`)가 `detail` 아래에 있으면 통과입니다.

### 7. 스위트 실행과 통과 기준

1. 활성 환경이 `base_url` (및 Create 후 `accountId`)을 쓰는지 확인합니다.
2. 스위트에서 **Run tests**(또는 각 테스트 옆 Play)를 실행합니다.
3. 우측 결과 패널에서 각 테스트가 녹색(pass)인지 확인합니다.

통과 기준:

- Create: 201 + `account_id` / `balance` / `type`
- Get: 200 + 동일 필드, `account_id`가 환경 값과 일치
- Invalid debit: 400 + `detail.error_code === INVALID_INPUT`
- Over-balance debit: 400 + `detail.error_code === INSUFFICIENT_FUNDS`

하나라도 실패하면 요청 URL·Body·환경·서비스 기동 여부를 확인한 뒤 스위트를 다시 실행합니다.

![스위트 실행 결과](/img/module-05/module-05-3.png)

### 8. Module 07 예고

이 Collection Tests 스위트는 Module 07에서 **Inso CLI**로 동일하게 실행합니다. 예: `inso run test`에 컬렉션·환경 이름을 넘기는 흐름입니다. 지금은 UI에서 스위트가 모두 통과하는 상태까지 맞춥니다. Git sync / `.insomnia` 준비는 Module 07에서 다룹니다.

## 확인

- **Show legacy unit tests**로 Tests 탭이 보임
- `Accounts flows`(또는 동등 스위트)에 Create / Get / invalid / insufficient 테스트가 있음
- **Run tests** 결과 전부 pass
- 실패 시 상태 코드·`detail.error_code`를 응답 Preview와 대조할 수 있음
