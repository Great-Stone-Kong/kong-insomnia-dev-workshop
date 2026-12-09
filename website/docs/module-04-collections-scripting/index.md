---
title: "컬렉션과 스크립팅"
---

Academy 코드: `KDLL-234`

## 목적

Module 03에서 작성한 OpenAPI Spec으로 요청을 생성하고, Insomnia 13.5 컬렉션 수준 헤더·Docs 상속과 after-response 스크립트로 `accountId`를 환경에 저장한 뒤 create → get → credit → debit 흐름을 수동으로 검증합니다.

## 사전 조건

- Module 03 완료: accounts API Collection에 Spec이 있고 lint 경고가 Generate를 막지 않음
- Insomnia **13.5.0**
- accounts-service가 `http://localhost:8081`에서 기동 중

## 랩

경로: `labs/accounts-service`

기동:

```bash
cd labs/accounts-service
docker compose up -d
```

헬스 확인: `GET http://localhost:8081/health`

주요 엔드포인트:

| Method | Path | 성공 상태 |
|--------|------|-----------|
| POST | `/accounts` | 201 |
| GET | `/accounts/{account_id}` | 200 |
| POST | `/accounts/{account_id}/credit` | 200 |
| POST | `/accounts/{account_id}/debit` | 200 |

## 실습 단계

### 1. Spec에서 요청 생성

1. Module 03에서 완성한 `accounts-service` API Collection을 엽니다.
2. **Spec** 탭으로 이동합니다.
3. **Generate** → **Requests**를 선택합니다.
4. 사이드바에 Spec의 operation별 HTTP 요청이 추가되었는지 확인합니다 (list, create, get, credit, debit 등).

![Generate → Requests 결과](/img/module-04/module-04-1.png)

Generate가 비활성인 경우 Spec 하단 lint 경고를 먼저 해결합니다.

### 2. 폴더 정리 (선택)

요청이 많으면 사이드바에서 폴더를 만들고 그룹합니다. 예:

- `Accounts` - list / create / get
- `Balance` - credit / debit

폴더는 필수가 아닙니다. 이후 단계는 컬렉션 루트 설정만으로도 진행할 수 있습니다.

### 3. 컬렉션 수준 Headers · Auth · Docs (13.5 상속)

Insomnia **13.5**부터 Collection에 Folder와 동일하게 **Auth**, **Headers**, **Scripts**, **Docs**를 둘 수 있습니다. 컬렉션에 한 번 설정하면 하위 요청이 상속합니다.

1. 사이드바에서 **컬렉션 루트**(개별 요청이 아닌 Collection 자체)를 선택합니다.
2. **Headers**에 `Content-Type` = `application/json`을 추가합니다.
3. **Auth**는 이 랩에서 인증이 없으므로 **None**을 유지합니다.
4. **Docs**에 짧은 설명을 넣습니다. 예: `Kong Bank Accounts API - workshop collection`.

이후 API 요청에 대한 결과를 열어 Headers를 보면 컬렉션에서 상속된 `Content-Type`이 보입니다. 요청에서 같은 키를 덮어쓰면 요청 값이 우선합니다.

![컬렉션 수준 Headers / Docs](/img/module-04/module-04-2.png)

### 4. 환경 변수 `base_url`

1. 환경 선택기에서 Base Environment 또는 활성 서브 환경을 편집합니다.
2. 다음 변수를 둡니다.

| 이름 | 값 | 설명 |
|------|-----|------|
| `base_url` | {{ _.scheme }}://{{ _.host }}{{ _.base_path }} | accounts-service 베이스 URL |
| `accountId` | (비움) | create 응답에서 스크립트가 채움 |

3. 환경 선택기에서 `OpenAPI env localhost:8081` 환경도 아래와 같이 구성합니다.

| 이름      | 값             | 설명                       |
| --------- | -------------- | -------------------------- |
| scheme    | http           | scheme 설정                |
| host      | localhost:8081 | host 설정                  |
| base_path | (비움)         | 기본 경로가 있는 경우 설정 |

경로 파라미터 `{account_id}`가 있는 요청은 값을 `{{ _.accountId }}`로 설정합니다.

![OpenAPI env localhost:8081 변수](/img/module-04/module-04-3-1.png)

![상위의 Base Environment 변수](/img/module-04/module-04-3-2.png)

![환경변수 적용된 값 확인 및 컬렉션 수준 값 하위 적용](/img/module-04/module-04-3-3.png)



### 5. Create 요청 after-response 스크립트

Create a new Account (`POST /accounts`) 요청을 선택합니다.

1. Body에 JSON을 다음처럼 작성합니다.

```json
{
  "type": "checking",
  "initial_balance": 1000
}
```

2. **Scripts** → **After-response**에 다음을 입력합니다. 응답 JSON의 `account_id`를 환경 변수 `accountId`에 저장합니다.

```javascript
const jsonBody = insomnia.response.json();

insomnia.test("create returns 201", () => {
  insomnia.expect(insomnia.response.code).to.eql(201);
});

if (insomnia.response.code === 201 && jsonBody && jsonBody.account_id) {
  insomnia.environment.set("accountId", jsonBody.account_id);
  console.log("captured accountId:", insomnia.environment.get("accountId"));
}
```

요청 수준 Scripts는 컬렉션 → 폴더 → 요청 순으로 실행됩니다. 공통 로직이 필요하면 컬렉션 After-response에 두고, ID 캡처처럼 특정 요청만의 로직은 요청 Scripts에 둡니다.

![Body JSON 작성](/img/module-04/module-04-4-1.png)

![Create after-response 스크립트](/img/module-04/module-04-4-2.png)



### 7. Happy path 수동 실행

활성 환경이 `base_url`을 가진 환경인지 확인한 뒤 순서대로 **Send**합니다.

1. **Create** `POST {{ _.base_url }}/accounts`  
   - 기대: **201**, 본문에 `account_id`, `type`, `balance`  
   - 환경에 `accountId`가 UUID로 채워짐
2. **Get** `GET {{ _.base_url }}/accounts/{{ _.accountId }}`  
   - 기대: **200**, 동일 `account_id`, `balance` ≈ 1000
3. **Credit** `POST {{ _.base_url }}/accounts/{{ _.accountId }}/credit`  
   - Body: `{ "amount": 250 }`  
   - 기대: **200**, `balance` ≈ 1250
4. **Debit** `POST {{ _.base_url }}/accounts/{{ _.accountId }}/debit`  
   - Body: `{ "amount": 100 }`  
   - 기대: **200**, `balance` ≈ 1150

![환경에 accountId 캡처 후 성공 응답](/img/module-04/module-04-4.png)

체이닝 요지: Create의 after-response가 `accountId`를 쓰면, 이후 Get/Credit/Debit은 경로에 `{{ _.accountId }}`만 있으면 됩니다. Create를 다시 보내면 `accountId`가 새 UUID로 갱신됩니다.

## 확인

- Generate → Requests로 Spec operation과 1:1에 가까운 요청 목록이 있음
- 컬렉션 Headers에 `Content-Type: application/json`, Auth None, Docs 작성됨 (13.5 상속)
- Create 후 환경에 `accountId`가 채워짐
- create → get → credit → debit이 각각 201 / 200 / 200 / 200

다음 모듈(Module 05)에서 동일 요청으로 Test Suite assertion을 작성합니다.
