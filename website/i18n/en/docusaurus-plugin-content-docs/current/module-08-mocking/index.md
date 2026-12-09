---
title: "Mocking with Insomnia"
---

Academy code: `KDLL-238`

## Purpose

transactions-service looks up and updates balances on the Accounts service before it records a transaction. You can still develop and verify the transactions API when the real Accounts stack is unavailable, as long as the contract (paths, status codes, JSON) matches. This module fronts the Accounts dependency with the self-hosted Mockbin in Compose, then calls the transactions collection from Insomnia.

## Prerequisites

- Concepts from modules 01–07
- Docker Desktop (or an equivalent Compose runtime)
- Insomnia **13.5.0**
- Lab path: `labs/transactions-service`

## Lab

| Item | Value |
| --- | --- |
| Compose | `labs/transactions-service/docker-compose.yaml` |
| transactions API | `http://localhost:8082` |
| Mockbin (Accounts front) | `http://localhost:8080` |
| Redis | Mockbin backend |
| Insomnia export | `labs/transactions-service/api/transactions-service.yaml` |

The transactions container points at Mockbin instead of a real Accounts service:

```text
ACCOUNTS_SERVICE_URL=http://account-service-mock:8080/bin/${MOCK_PATH_ID}
```

The client appends `/accounts/{id}`, `/accounts/{id}/credit`, `/accounts/{id}/debit`, and `/health` to that base URL. Put the Mockbin **bin id** in `MOCK_PATH_ID`, then register per-path mock responses under that id.

## Steps

### 1. Start Mockbin and Redis

Bring up the mock first. You can start mockbin and redis before `MOCK_PATH_ID` exists.

```bash
cd labs/transactions-service
docker compose up -d redis account-service-mock
```

You are ready when `http://localhost:8080` responds.

![Compose mockbin and redis running](/img/module-08/module-08-1.png)

### 2. Create a mock bin and set `MOCK_PATH_ID`

Pick a fixed account UUID for the workshop. This example matches the lab README:

```text
123e4567-e89b-12d3-a456-426614174000
```

Create a bin on Mockbin. The UUID in the response body (or `Location` header) is the **bin id**.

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

Copy the UUID into `.env`. Use `.env.example` as the template.

```bash
cp .env.example .env
# MOCK_PATH_ID=<uuid from create>
```

Do not commit `.env` (it is listed in the lab `.gitignore`).

### 3. Register Accounts path mocks

Mockbin pathing uses `PUT /bin/upsert/:id/...` so each path after the id can return a different HAR response. Export `MOCK_PATH_ID`, then run:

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

# GET /health (transactions health dependency)
curl -sS -X PUT "http://localhost:8080/bin/upsert/${MOCK_PATH_ID}/health" \
  -H 'Content-Type: application/json' \
  -d '{"status":200,"statusText":"OK","httpVersion":"HTTP/1.1","headers":[{"name":"Content-Type","value":"application/json"}],"cookies":[],"content":{"mimeType":"application/json","text":"{\"status\":\"UP\"}"},"redirectURL":"","headersSize":-1,"bodySize":-1}'
```

![Mockbin per-path upsert configuration](/img/module-08/module-08-2.png)

You can perform the same setup in the Insomnia UI by pointing a mock server at `http://localhost:8080` and creating routes, including from the response **Mock** tab to a self-hosted mock. Turn off **Enable proxy** under Preferences → Proxy so local Mockbin traffic is not intercepted.

### 4. Start the transactions stack

With `MOCK_PATH_ID` set in `.env`, bring the full Compose stack up:

```bash
docker compose up -d
docker compose ps
```

Expected services: `transactions` (8082), `account-service-mock` (8080), `redis`, and `vault` (8200 - used in Module 09).

![Full Compose service list](/img/module-08/module-08-3.png)

Health check:

```bash
curl -sS http://localhost:8082/health
```

If `account_service` is UP, the Mockbin link is working.

### 5. Import the transactions collection

1. In Insomnia, choose **Import** → **From File**
2. Select `labs/transactions-service/api/transactions-service.yaml` (Insomnia v5 export)
3. Activate the **OpenAPI env localhost:8082** environment (`scheme=http`, `host=localhost:8082`)
4. Add `accountId` to the environment and set it to the UUID you mocked:

```json
{
  "accountId": "123e4567-e89b-12d3-a456-426614174000"
}
```

Request groups:

| Request | Method | Path |
| --- | --- | --- |
| Check service health | GET | `/health` |
| Create new transaction credit | POST | `/accounts/{{ _.accountId }}/transactions` |
| Create new transaction debit | POST | `/accounts/{{ _.accountId }}/transactions` |
| Retrieve account transactions | GET | `/accounts/{{ _.accountId }}/transactions` |

### 6. Call transactions against the mocked Accounts service

1. Send **Create new transaction credit** → expect `201` and a transaction body
2. Send **Create new transaction debit** → expect `201`
3. Send **Retrieve account transactions** → expect the recorded list

transactions treats Mockbin credit/debit responses as successful balance updates, so you can verify the 8082 contract without a real Accounts service.

![Successful transactions credit response](/img/module-08/module-08-4.png)

### 7. Alternative - response Mock tab (cloud / self-hosted)

Compose Mockbin replaces a **service-to-service** dependency. The Insomnia **Mock** tab is better when you need a quick stand-in for an endpoint that a **client** calls.

| Approach | Role | Place in this lab |
| --- | --- | --- |
| Compose `ghcr.io/kong/insomnia-mockbin` + `MOCK_PATH_ID` | URL that the transactions container calls for Accounts | Default path in this module |
| Response pane **Mock** tab | Builds a mock route from the last response status, headers, and body (cloud or self-hosted URL) | Client-only checks, or seeding Mockbin routes from the UI |

Optional contrast flow:

1. Send a request that already has a good response (real Accounts on `localhost:8081`, or a successful transactions call).
2. Open the **Mock** tab in the right panel → select or create a mock server and route.
3. For self-hosted, set the base URL to `http://localhost:8080`.
4. Point a collection request at the new mock URL and confirm the same payload returns.

![Insomnia Mock tab with self-hosted URL](/img/module-08/module-08-5.png)

## Verification

- `docker compose ps` shows mockbin and transactions healthy/running
- `GET http://localhost:8082/health` reports the Accounts dependency UP
- credit / debit / list succeed against the mocked account UUID
- You can explain Compose Mockbin versus the Mock tab path

## Screenshot slots

| File | Content |
| --- | --- |
| `/img/module-08/module-08-1.png` | mockbin and redis Compose up |
| `/img/module-08/module-08-2.png` | Mockbin upsert / mock route config |
| `/img/module-08/module-08-3.png` | Full Compose services |
| `/img/module-08/module-08-4.png` | Successful transactions call |
| `/img/module-08/module-08-5.png` | Insomnia Mock tab (alternative) |
