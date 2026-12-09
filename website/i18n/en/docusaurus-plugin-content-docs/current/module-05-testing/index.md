---
title: "Testing APIs"
---

Academy code: `KDLL-235`

## Purpose

Build Test Suites in the Collection **Tests** area against Module 04 accounts requests. Assert status codes, JSON fields, and an insufficient-funds negative case. The same suites run again via Inso CLI in Module 07.

## Prerequisites

- Module 04 complete: generated requests, `base_url`, and Create after-response capture of `accountId`
- accounts-service running (`http://localhost:8081`)
- Insomnia **13.5.0**

## Lab

Path: `labs/accounts-service`

```bash
cd labs/accounts-service
docker compose up -d
```

Response contracts used in this module:

| Case | Expected status | Body focus |
|------|-----------------|------------|
| Create success | 201 | `account_id`, `type`, `balance` |
| Get success | 200 | same fields |
| Debit over balance | 400 | FastAPI `detail` with `error_code`, `message` (ErrorResponse) |
| Invalid input | 400 or 422 | depends on schema vs service - this lab uses debit `amount: 0` → 400 |

On insufficient funds the service returns `error_code: INSUFFICIENT_FUNDS`. Because routes raise FastAPI `HTTPException`, the HTTP body usually looks like:

```json
{
  "detail": {
    "error_code": "INSUFFICIENT_FUNDS",
    "message": "Failed to debit account: Insufficient funds - ..."
  }
}
```

## Steps

### 1. Show the Tests tab (13.3+)

From Insomnia 13.3, the legacy unit test UI (**Tests** tab) is hidden by default. If the Collection has no legacy tests yet, the tab may be missing.

1. Open **Preferences** → **General** → **Application**.
2. Enable **Show legacy unit tests**.
3. Re-open the accounts API Collection and confirm the **Tests** tab appears.

Request **Scripts** with `insomnia.test()` remain a valid way to assert. This module and Module 07 (`inso run test`) use Collection **Tests** suites.

### 2. Create a Test Suite

1. Open the Collection **Tests** tab.
2. Click **New test suite** in the sidebar.
3. Name the suite `Accounts flows`.

Split suites if you prefer, for example `Accounts happy path` and `Accounts negative`.

![Test Suite and test editor](/img/module-05/module-05-1.png)

### 3. Create 201 and JSON field assertions

1. Click **New test** in the suite.
2. Name: `Create account returns 201`
3. Under **Select a request**, choose Module 04 Create (`POST /accounts`).
4. Use:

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

Confirm Create Body still has `type` and `initial_balance` from Module 04. When tests share the environment, the Create request after-response still refreshes `accountId`.

![Status and body assertions](/img/module-05/module-05-2.png)

### 4. Get 200 assertion

1. **New test** named `Get account returns 200`
2. Request: Get by id (`GET /accounts/{account_id}`) with `{{ _.accountId }}` in the path
3. Script:

```javascript
const response = await insomnia.send();
const body = JSON.parse(response.data);

expect(response.status).to.equal(200);
expect(body).to.have.property("account_id");
expect(body).to.have.property("balance");
expect(body).to.have.property("type");
expect(body.account_id).to.equal(insomnia.environment.get("accountId"));
```

Keep suite order so Create runs before Get. If `accountId` is empty, run the Create test first or Send Create once in Debug.

### 5. Invalid input 400 assertion

Assert 400 for an invalid debit amount.

1. Set Debit Body to `{ "amount": 0 }`, or create a copy request `Debit invalid amount` with that body.
2. **New test** → `Debit invalid amount returns 400`
3. Select that debit request.

```javascript
const response = await insomnia.send();
const body = JSON.parse(response.data);

expect(response.status).to.equal(400);
expect(body).to.have.property("detail");
expect(body.detail).to.have.property("error_code");
expect(body.detail).to.have.property("message");
expect(body.detail.error_code).to.equal("INVALID_INPUT");
```

### 6. Negative: debit more than balance

1. Prepare a request such as `Debit insufficient funds` with Body `{ "amount": 999999 }`.
2. Path `accountId` must point at an account that still has a normal balance (from the preceding Create).
3. **New test** → `Debit over balance returns 400 INSUFFICIENT_FUNDS`

```javascript
const response = await insomnia.send();
const body = JSON.parse(response.data);

expect(response.status).to.equal(400);
expect(body.detail.error_code).to.equal("INSUFFICIENT_FUNDS");
expect(body.detail.message).to.be.a("string");
expect(body.detail.message.toLowerCase()).to.include("insufficient");
```

Pass when the ErrorResponse shape (`error_code` + `message`) appears under `detail`.

### 7. Run the suite and pass criteria

1. Confirm the active environment provides `base_url` (and `accountId` after Create).
2. Click **Run tests** on the suite (or Play next to each test).
3. In the results pane, every test should be green (pass).

Pass criteria:

- Create: 201 plus `account_id` / `balance` / `type`
- Get: 200 plus the same fields, `account_id` matching the environment
- Invalid debit: 400 with `detail.error_code === INVALID_INPUT`
- Over-balance debit: 400 with `detail.error_code === INSUFFICIENT_FUNDS`

On failure, check request URL, Body, environment, and service health, then re-run the suite.

![Suite run results](/img/module-05/module-05-3.png)

### 8. Preview of Module 07

These Collection Tests suites run again in Module 07 with the **Inso CLI** (for example `inso run test` with collection and environment names). For now, leave every suite green in the UI. Git sync and `.insomnia` setup belong to Module 07.

## Verification

- **Show legacy unit tests** enabled so the Tests tab is visible
- `Accounts flows` (or equivalent) includes Create / Get / invalid / insufficient tests
- **Run tests** shows all pass
- Failures can be compared against status codes and `detail.error_code` in the response Preview
