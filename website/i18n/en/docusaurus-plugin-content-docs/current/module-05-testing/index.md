---
title: "Testing APIs"
---

Academy code: `KDLL-235`

## Purpose

Write structured, reusable test cases with After-Response scripts so every endpoint response is validated automatically. Then add a `DELETE` operation to the OpenAPI Spec and practice Semantic Versioning (`1.0.0` → `1.1.0`) with Git commits.

## Prerequisites

- Module 04 complete: `feature/api-spec-design` merged into `main`
- accounts-service running (`http://localhost:8081`)
- Insomnia **13.5.0**
- If you start from this module: import `accounts-service/module-03/api-spec/module-03-end-state.yaml` from the `insomnia-workshop-exports` repository.

## Lab

Path: `labs/accounts-service`

```bash
cd labs/accounts-service
docker compose up -d
```

## Steps

### 1. Create a feature branch (start from `main`)

In the last Module 04 step you merged `feature/api-spec-design` into `main`. For this module, always **branch a new feature branch from `main`**.

1. In the Insomnia bottom-left **Git(Sync)** menu, confirm the checked-out branch is **`main`**. (If not, **Checkout** `main` under **Branches** and **Pull** the latest.)
2. Open **Branches** from the Git(Sync) menu.
3. Enter `feature/add-test-scripts-and-delete-endpoint` as the **New branch name**.
4. Click **+ Create** to switch to the new branch.

![Create a new branch from main](/img/module-05/module-05-1.png)

### 2. Understand After-Response test scripts

On each request, **Scripts** → **After-response** can hold one or more tests.

- `insomnia.test(name, fn)`: names a test and defines the assertion logic.
- `insomnia.expect(...)`: Chai-style assertions ([chaijs.com/api/assert](https://www.chaijs.com/api/assert/)) for status codes, body, and field types.

Basic example:

```javascript
// Test HTTP Response code is expected 200
insomnia.test('Status code is 200', () => {
  insomnia.expect(insomnia.response.code).to.equal(200);
});
```

### 3. Write and run per-endpoint test scripts

Paste the scripts below into each request’s **Scripts** → **After-response** tab, then click **Send**. In the right response (Preview) panel **Tests** tab, confirm every item is `PASS`.

#### 3-1. Create a new account (`POST /accounts`)

Keep the Module 04 After-Response script (`accountId` capture and `201` check) and add schema validation tests.

```javascript
const jsonBody = insomnia.response.json();

insomnia.test("create returns 201", () => {
  insomnia.expect(insomnia.response.code).to.eql(201);
});

insomnia.test("Account has expected properties", () => {
  insomnia.expect(jsonBody).to.have.property("account_id").that.is.a("string");
  insomnia.expect(jsonBody).to.have.property("type").that.is.a("string");
  insomnia.expect(jsonBody).to.have.property("balance").that.is.a("number");
});

if (insomnia.response.code === 201 && jsonBody && jsonBody.account_id) {
  insomnia.environment.set("accountId", jsonBody.account_id);
  console.log("captured accountId:", jsonBody.account_id);
}
```

After **Send**, confirm `2 / 2` PASS in the right **Tests** tab.

![Tests check](/img/module-05/module-05-2.png)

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

After **Send**, confirm `2 / 2` PASS in the right **Tests** tab.

#### 3-3. Health Check (`GET /health`)

Assert status `200` and that the body includes `'Accounts API'`.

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

Assert status `200` and a numeric `balance` property.

- The request parameter must include `{{ _.accountId }}` to succeed.
- Body `amount` must be greater than 0.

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

Assert status `200` and a numeric `balance` property.

- The request parameter must include `{{ _.accountId }}` to succeed.
- Body `amount` must be greater than 0 and less than the current balance.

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

Assert status `200` and a string `account_id` property.

- The request parameter must include `{{ _.accountId }}` to succeed.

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

### 4. Run all tests and commit

1. Run every endpoint request and confirm all tests `PASS`.
2. Open Git(Sync) (bottom left) → **Commit**.
3. Stage the changes and commit·push with this message:
   - Commit message: `chore: Test scripts added with tests for all endpoints`
   - **Commit and push**

### 5. Add a DELETE endpoint to the OpenAPI Spec

Open the **Spec** tab, bump the version for the new feature, and define a `DELETE` operation.

1. Update `info.version` from `1.0.0` to `1.1.0`.

```yaml
info:
  title: Accounts API
  version: 1.1.0  # Updated: Add DELETE endpoint
```

2. Add a `delete` operation under `/accounts/{account_id}`. Reuse `#/components/parameters/AccountId` like `get` so you avoid path-parameter name (`account_id`) mismatches.

```yaml
    delete:
      tags:
        - accounts
      operationId: deleteAccount
      summary: Delete an account
      description: Permanently removes the specified account. Cannot be undone.
      parameters:
        - $ref: "#/components/parameters/AccountId"
      responses:
        "204":
          description: Account successfully deleted
```

![Add delete to Spec](/img/module-05/module-05-3.png)



### 6. Manually create the DELETE request and write tests

On the **Collection** tab, add a `Delete an account` request by hand.

1. Create a new HTTP request:
   - Name: `Delete an account`
   - Method: `DELETE`
   - Path: `{{ _.base_url }}/accounts/:accountId` (set path parameter `accountId` to `{{ _.accountId }}`)
3. **After-response script**: remove `accountId` from the environment and assert status `204`.

```javascript
// Remove accountId from environment
insomnia.environment.unset("accountId");

// Test HTTP Response code is expected 204
insomnia.test('Status code is 204', () => {
  insomnia.expect(insomnia.response.code).to.equal(204);
});
```

> Note: the `accounts-service` backend does not implement `DELETE` yet, so this test fails until the implementation lands.

![Add new request](/img/module-05/module-05-4-1.png)

![Configure Delete an account](/img/module-05/module-05-4-2.png)

![After-response test code](/img/module-05/module-05-4-3.png)

### 7. Versioning best practices and commit

Semantic Versioning communicates impact to API consumers by change type.

| Change type | Version bump | Example |
|-----------|-----------|------|
| Breaking change | Major (`1.0.0` → `2.0.0`) | Remove a field, change behavior |
| New features | Minor (`1.0.0` → `1.1.0`) | Add an endpoint or field |
| Bug fixes | Patch (`1.0.0` → `1.0.1`) | Fix a typo, improve examples |

Commit and push the Spec expansion (`1.1.0` + `DELETE` operation) and the `Delete an account` request·tests on `feature/add-test-scripts-and-delete-endpoint`.

- Message: Add testing functions

## Verification

- Work was done on `feature/add-test-scripts-and-delete-endpoint` branched from `main`
- After-Response test scripts exist for all existing endpoints (Create, List, Health, Credit, Debit, Get by ID) and `PASS`
- OpenAPI Spec version is `1.1.0` and `DELETE /accounts/{accountId}` is defined
- `Delete an account` request and `204` assertion script are added
- Changes are committed and pushed with an appropriate message
