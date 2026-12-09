---
title: "Insomnia 모킹"
---

Academy 코드: `KDLL-238`

## 목적

transactions-service는 트랜잭션을 기록하기 전에 Accounts 서비스로 잔액을 조회·갱신합니다. 실제 Accounts 스택이 없어도 계약(경로·상태코드·JSON)만 맞추면 transactions API를 개발·검증할 수 있습니다. 이 모듈에서는 Compose에 포함된 self-hosted Mockbin으로 Accounts 의존성을 모킹하고, Insomnia에서 transactions 컬렉션을 호출합니다.

## 사전 조건

- Module 01–07 개념 이해
- Docker Desktop(또는 동등 Compose 런타임)
- Insomnia **13.5.0**
- 랩 경로: `labs/transactions-service`

## 랩

| 항목 | 값 |
| --- | --- |
| Compose | `labs/transactions-service/docker-compose.yaml` |
| transactions API | `http://localhost:8082` |
| Mockbin (Accounts 앞단) | `http://localhost:8080` |
| Redis | Mockbin 백엔드 |
| Insomnia 익스포트 | `labs/transactions-service/api/transactions-service.yaml` |

Compose의 transactions 컨테이너는 Accounts 대신 Mockbin을 가리킵니다.

```text
ACCOUNTS_SERVICE_URL=http://account-service-mock:8080/bin/${MOCK_PATH_ID}
```

클라이언트는 이 base URL 뒤에 `/accounts/{id}`, `/accounts/{id}/credit`, `/accounts/{id}/debit`, `/health`를 붙입니다. 따라서 Mockbin **bin id**를 `MOCK_PATH_ID`에 넣고, 같은 id 아래에 Accounts 경로별 mock 응답을 올립니다.

## 실습 단계

### 1. Mockbin·Redis 기동

먼저 mock만 올립니다. `MOCK_PATH_ID`가 아직 없어도 mockbin·redis는 기동할 수 있습니다.

```bash
cd labs/transactions-service
docker compose up -d redis account-service-mock
```

브라우저나 터미널에서 `http://localhost:8080` 접근이 되면 준비된 상태입니다.

![Compose mockbin·redis 기동](/img/module-08/module-08-1.png)

### 2. Mock bin 생성과 `MOCK_PATH_ID` 설정

워크숍에서 쓸 고정 계정 UUID를 하나 정합니다. 아래 예시는 README와 동일한 값입니다.

```text
123e4567-e89b-12d3-a456-426614174000
```

Mockbin에 bin을 만듭니다. 응답 본문(또는 `Location` 헤더)의 UUID가 **bin id**입니다.

```bash
curl -sS -X POST http://localhost:8080/bin/create \
  -H 'Content-Type: application/json' \
  -d '{
    "status": 200,
    "statusText": "OK",
    "httpVersion": "HTTP/1.1",
    "headers": [{"name":"Content-Type","value":"application/json"}],
    "cookies": [],
    "content": {
      "mimeType": "application/json",
      "text": "{\"account_id\":\"123e4567-e89b-12d3-a456-426614174000\",\"type\":\"checking\",\"balance\":1000.00}"
    },
    "redirectURL": "",
    "headersSize": -1,
    "bodySize": -1
  }'
```

반환된 UUID를 `.env`에 넣습니다. 템플릿은 `.env.example`입니다.

```bash
cp .env.example .env
# MOCK_PATH_ID=<방금 받은 UUID>
```

`.env`는 Git에 올리지 않습니다(랩 `.gitignore`에 포함).

### 3. Accounts 경로별 mock 응답 등록

Mockbin pathing은 `PUT /bin/upsert/:id/...`로 id 뒤 경로마다 다른 HAR 응답을 둡니다. `MOCK_PATH_ID`를 환경 변수로보낸 뒤 다음을 실행합니다.

```bash
export MOCK_PATH_ID='<your-bin-uuid>'
ACCOUNT_ID='123e4567-e89b-12d3-a456-426614174000'

# GET /accounts/{id}
curl -sS -X PUT "http://localhost:8080/bin/upsert/${MOCK_PATH_ID}/accounts/${ACCOUNT_ID}" \
  -H 'Content-Type: application/json' \
  -d '{"status":200,"statusText":"OK","httpVersion":"HTTP/1.1","headers":[{"name":"Content-Type","value":"application/json"}],"cookies":[],"content":{"mimeType":"application/json","text":"{\"account_id\":\"'"${ACCOUNT_ID}"'\",\"type\":\"checking\",\"balance\":1000.00}"},"redirectURL":"","headersSize":-1,"bodySize":-1}'

# POST /accounts/{id}/credit
curl -sS -X PUT "http://localhost:8080/bin/upsert/${MOCK_PATH_ID}/accounts/${ACCOUNT_ID}/credit" \
  -H 'Content-Type: application/json' \
  -d '{"status":200,"statusText":"OK","httpVersion":"HTTP/1.1","headers":[{"name":"Content-Type","value":"application/json"}],"cookies":[],"content":{"mimeType":"application/json","text":"{\"account_id\":\"'"${ACCOUNT_ID}"'\",\"type\":\"checking\",\"balance\":1050.00}"},"redirectURL":"","headersSize":-1,"bodySize":-1}'

# POST /accounts/{id}/debit
curl -sS -X PUT "http://localhost:8080/bin/upsert/${MOCK_PATH_ID}/accounts/${ACCOUNT_ID}/debit" \
  -H 'Content-Type: application/json' \
  -d '{"status":200,"statusText":"OK","httpVersion":"HTTP/1.1","headers":[{"name":"Content-Type","value":"application/json"}],"cookies":[],"content":{"mimeType":"application/json","text":"{\"account_id\":\"'"${ACCOUNT_ID}"'\",\"type\":\"checking\",\"balance\":950.00}"},"redirectURL":"","headersSize":-1,"bodySize":-1}'

# GET /health (transactions health 의존성)
curl -sS -X PUT "http://localhost:8080/bin/upsert/${MOCK_PATH_ID}/health" \
  -H 'Content-Type: application/json' \
  -d '{"status":200,"statusText":"OK","httpVersion":"HTTP/1.1","headers":[{"name":"Content-Type","value":"application/json"}],"cookies":[],"content":{"mimeType":"application/json","text":"{\"status\":\"UP\"}"},"redirectURL":"","headersSize":-1,"bodySize":-1}'
```

![Mockbin 경로별 upsert 설정](/img/module-08/module-08-2.png)

Insomnia UI로 같은 작업을 하려면 Mock 서버 URL을 `http://localhost:8080`으로 두고 라우트를 만든 뒤, 응답 Mock 탭에서 self-hosted mock으로 보낼 수 있습니다. Preferences → Proxy에서 **Enable proxy**가 켜져 있으면 로컬 Mockbin 호출이 방해될 수 있으므로 끕니다.

### 4. transactions 스택 기동

`.env`에 `MOCK_PATH_ID`가 있는 상태에서 전체 Compose를 올립니다.

```bash
docker compose up -d
docker compose ps
```

기대 서비스: `transactions`(8082), `account-service-mock`(8080), `redis`, `vault`(8200 - Module 09에서 사용).

![Compose 전체 서비스 목록](/img/module-08/module-08-3.png)

헬스 확인:

```bash
curl -sS http://localhost:8082/health
```

`account_service`가 UP이면 Mockbin 연결이 정상입니다.

### 5. transactions 컬렉션 가져오기

1. Insomnia에서 **Import** → **From File**
2. `labs/transactions-service/api/transactions-service.yaml` 선택 (Insomnia v5 export)
3. 컬렉션 환경 **OpenAPI env localhost:8082** 활성화 (`scheme=http`, `host=localhost:8082`)
4. 환경에 `accountId`를 추가하고 mock에 등록한 UUID로 설정합니다.

```json
{
  "accountId": "123e4567-e89b-12d3-a456-426614174000"
}
```

요청 그룹:

| 요청 | 메서드 | 경로 |
| --- | --- | --- |
| Check service health | GET | `/health` |
| Create new transaction credit | POST | `/accounts/{{ _.accountId }}/transactions` |
| Create new transaction debit | POST | `/accounts/{{ _.accountId }}/transactions` |
| Retrieve account transactions | GET | `/accounts/{{ _.accountId }}/transactions` |

### 6. 모킹된 Accounts로 트랜잭션 호출

1. **Create new transaction credit** 전송 → `201`과 트랜잭션 본문
2. **Create new transaction debit** 전송 → `201`
3. **Retrieve account transactions** 전송 → 방금 기록한 목록

transactions는 Mockbin의 credit/debit 응답을 사용해 잔액 갱신을 “성공”으로 취급합니다. Accounts 실서비스 없이도 8082 계약 검증이 가능합니다.

![transactions credit 성공 응답](/img/module-08/module-08-4.png)

### 7. 대안 - 응답 Mock 탭 (클라우드 / self-hosted)

Compose Mockbin은 **서비스 간 의존성**을 치환합니다. Insomnia **Mock 탭**은 **클라이언트가 호출할 엔드포인트**를 빠르게 흉내 낼 때 씁니다.

| 방식 | 역할 | 이 랩에서의 위치 |
| --- | --- | --- |
| Compose `ghcr.io/kong/insomnia-mockbin` + `MOCK_PATH_ID` | transactions 컨테이너가 호출하는 Accounts URL | 본 모듈 기본 경로 |
| 응답 패널 **Mock** 탭 | 보낸 요청의 상태·헤더·본문으로 mock route 생성 (클라우드 또는 self-hosted URL) | 프론트/클라이언트 단독 검증, 또는 Mockbin에 라우트를 UI로 심을 때 |

대비 절차(선택):

1. 실 Accounts(`localhost:8081`) 또는 이미 성공한 transactions 응답이 있으면 해당 요청을 보냅니다.
2. 오른쪽 패널 **Mock** 탭 → mock 서버·route 선택 또는 생성
3. Self-hosted면 base URL을 `http://localhost:8080`으로 지정합니다.
4. 생성된 mock URL로 컬렉션을 바꿔 다시 호출해 동일 응답이 오는지 확인합니다.

![Insomnia Mock 탭과 self-hosted URL](/img/module-08/module-08-5.png)

## 확인

- `docker compose ps`에 mockbin·transactions가 healthy/running
- `GET http://localhost:8082/health`에서 Accounts 의존성이 UP
- credit/debit/list 요청이 mock 계정 UUID로 성공
- Compose Mockbin 경로와 Mock 탭 경로의 차이를 설명할 수 있음

## 스크린샷 슬롯

| 파일 | 내용 |
| --- | --- |
| `/img/module-08/module-08-1.png` | mockbin·redis Compose 기동 |
| `/img/module-08/module-08-2.png` | Mockbin upsert / mock route 설정 |
| `/img/module-08/module-08-3.png` | 전체 Compose 서비스 |
| `/img/module-08/module-08-4.png` | transactions 호출 성공 |
| `/img/module-08/module-08-5.png` | Insomnia Mock 탭 (대안) |
