---
title: "Collections and Scripting"
---

Academy code: `KDLL-234`

## Purpose

Generate requests from the Module 03 OpenAPI Spec, apply Insomnia 13.5 collection-level headers and Docs inheritance, capture `accountId` with an after-response script, then manually verify the create → get → credit → debit happy path.

## Prerequisites

- Module 03 complete: accounts API Collection has a Spec, and lint warnings do not block Generate
- Insomnia **13.5.0**
- accounts-service running at `http://localhost:8081`

## Lab

Path: `labs/accounts-service`

Start:

```bash
cd labs/accounts-service
docker compose up -d
```

Health check: `GET http://localhost:8081/health`

Key endpoints:

| Method | Path | Success status |
|--------|------|----------------|
| POST | `/accounts` | 201 |
| GET | `/accounts/{account_id}` | 200 |
| POST | `/accounts/{account_id}/credit` | 200 |
| POST | `/accounts/{account_id}/debit` | 200 |

## Steps

### 1. Generate requests from Spec

1. Open the accounts API Collection from Module 03.
2. Open the **Spec** tab.
3. Choose **Generate** → **Requests**.
4. Confirm the sidebar lists HTTP requests for each Spec operation (list, create, get, credit, debit, and so on).

![Generate → Requests result](/img/module-04/module-04-1.png)

If Generate is disabled, clear Spec lint warnings first.

### 2. Organize folders (optional)

If the request list is long, create folders in the sidebar. Example:

- `Accounts` - list / create / get
- `Balance` - credit / debit

Folders are optional. The remaining steps work with collection-root settings alone.

### 3. Collection-level Headers, Auth, and Docs (13.5 inheritance)

From Insomnia **13.5**, a Collection supports **Auth**, **Headers**, **Scripts**, and **Docs** the same way Folders do. Set them once at the collection; child requests inherit them.

1. Select the **collection root** in the sidebar (the Collection itself, not a single request).
2. Under **Headers**, add `Content-Type` = `application/json`.
3. Keep **Auth** as **None** for this lab (no authentication).
4. Under **Docs**, add a short description, for example: `Kong Bank Accounts API - workshop collection`.

Open any request Headers pane and confirm the inherited `Content-Type`. A request-level header with the same key overrides the collection value.

![Collection-level Headers / Docs](/img/module-04/module-04-2.png)

### 4. Environment variable `base_url`

1. Open Base Environment or the active sub-environment from the environment picker.
2. Define:

| Name | Value | Notes |
|------|-------|-------|
| `base_url` | `http://localhost:8081` | accounts-service base URL |
| `accountId` | (empty) | filled by the create after-response script |

3. Point request URLs at `{{ _.base_url }}/accounts` (or equivalent) instead of a hard-coded host when needed. If Spec `servers.url` already produced a `base_url`, set it to `http://localhost:8081`.

For path parameters named `{account_id}`, set the value to `{{ _.accountId }}`.

### 5. After-response script on Create

Open the Create Account request (`POST /accounts`).

1. Set Body to:

```json
{
  "type": "checking",
  "initial_balance": 1000
}
```

2. Under **Scripts** → **After-response**, add the following. It stores JSON field `account_id` into environment variable `accountId`.

```javascript
const jsonBody = insomnia.response.json();

insomnia.test("create returns 201", () => {
  insomnia.expect(insomnia.response.code).to.eql(201);
});

if (insomnia.response.code === 201 && jsonBody && jsonBody.account_id) {
  insomnia.environment.set("accountId", jsonBody.account_id);
  console.log("captured accountId:", jsonBody.account_id);
}
```

Request Scripts run after collection and folder scripts (collection → folder → request). Put shared logic on the collection After-response; keep ID capture on the create request.

![Create after-response script](/img/module-04/module-04-3.png)

### 6. Pre-request example (optional)

Optional pre-request on a Balance folder or debit request (**Scripts** → **Pre-request**) to log a positive amount:

```javascript
const amount = 100;
console.log("workshop debit/credit amount:", amount);
insomnia.environment.set("lastAmount", String(amount));
```

You can still set `amount` in the Body tab. Use pre-request scripts to prepare variables or tweak the outgoing request.

### 7. Manual happy path

Confirm the active environment includes `base_url`, then **Send** in order:

1. **Create** `POST {{ _.base_url }}/accounts`  
   - Expect **201** with `account_id`, `type`, `balance`  
   - Environment `accountId` becomes a UUID
2. **Get** `GET {{ _.base_url }}/accounts/{{ _.accountId }}`  
   - Expect **200**, same `account_id`, `balance` ≈ 1000
3. **Credit** `POST {{ _.base_url }}/accounts/{{ _.accountId }}/credit`  
   - Body: `{ "amount": 250 }`  
   - Expect **200**, `balance` ≈ 1250
4. **Debit** `POST {{ _.base_url }}/accounts/{{ _.accountId }}/debit`  
   - Body: `{ "amount": 100 }`  
   - Expect **200**, `balance` ≈ 1150

![Environment after accountId capture and success response](/img/module-04/module-04-4.png)

Chaining idea: once Create’s after-response sets `accountId`, Get/Credit/Debit only need `{{ _.accountId }}` in the path. Sending Create again refreshes `accountId` to a new UUID.

### 8. Commit changes and merge into `main`

Merge the OpenAPI Spec, generated requests, and scripts from `feature/api-spec-design` into `main`.

1. Open the Sync menu in the bottom-left corner → **Commit**, stage your changes, and commit & push to `feature/api-spec-design`.
   - Message: `Add Module 04 generated requests and after-response script`
   - **Commit and push**
2. Open Sync menu → **Branches** and checkout `main`.
3. In **Branches**, select `feature/api-spec-design` and choose **Merge** (or open and merge a Pull Request on GitHub, then **Pull** `main` in Insomnia).
4. Run **Push** from the Sync menu to update remote `main`.

## Verification

- Generate → Requests produced a request list aligned with Spec operations
- Collection Headers include `Content-Type: application/json`, Auth is None, Docs are filled (13.5 inheritance)
- After Create, the environment holds `accountId`
- create → get → credit → debit return 201 / 200 / 200 / 200
- Changes from `feature/api-spec-design` are merged into `main`

Module 05 adds Test Suite assertions on the same requests.
