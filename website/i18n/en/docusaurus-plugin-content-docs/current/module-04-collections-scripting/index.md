---
title: "Collections and Scripting"
---

Academy code: `KDLL-234`

## Purpose

Generate requests from the Module 03 OpenAPI Spec, apply Insomnia 13.5 collection-level headers and Docs inheritance, capture `accountId` with an after-response script, then manually verify the create → get → credit → debit flow.

## Prerequisites

- Module 03 complete: Spec exists on the accounts API Collection and lint warnings do not block Generate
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

Main endpoints:

| Method | Path | Success status |
|--------|------|----------------|
| POST | `/accounts` | 201 |
| GET | `/accounts/{account_id}` | 200 |
| POST | `/accounts/{account_id}/credit` | 200 |
| POST | `/accounts/{account_id}/debit` | 200 |

## Steps

### 1. Generate requests from Spec

1. Open the `accounts-service` API Collection finished in Module 03.
2. Go to the **Spec** tab.
3. Choose **Generate** → **Requests**.
4. Confirm the sidebar now has HTTP requests for each Spec operation (list, create, get, credit, debit, and so on).

![Generate → Requests result](/img/module-04/module-04-1.png)

If Generate is disabled, fix lint warnings under the Spec first.

### 2. Organize folders (optional)

If there are many requests, create folders in the sidebar and group them. Example:

- `Accounts` - list / create / get
- `Balance` - credit / debit

Folders are optional. Later steps work with collection-root settings alone.

### 3. Collection-level Headers · Auth · Docs (13.5 inheritance)

From Insomnia **13.5**, a Collection can hold **Auth**, **Headers**, **Scripts**, and **Docs** the same way a Folder does. Set them once on the collection and child requests inherit them.

1. In the sidebar, select the **collection root** (the Collection itself, not an individual request).
2. Add `Content-Type` = `application/json` under **Headers**.
3. Keep **Auth** as **None** (this lab has no authentication).
4. Add a short note under **Docs**. Example: `Kong Bank Accounts API - workshop collection`.

Open a request result afterward and check Headers: you should see the inherited `Content-Type`. If a request overrides the same key, the request value wins.

![Collection-level Headers / Docs](/img/module-04/module-04-2.png)

### 4. Environment variable `base_url`

1. Open the Base Environment or the active sub-environment from the environment picker.
2. Keep this variable:

| Name | Value | Description |
|------|-------|-------------|
| `base_url` | {{ _.scheme }}://{{ _.host }}{{ _.base_path }} | accounts-service base URL |

3. Also configure the `OpenAPI env localhost:8081` environment as follows:

| Name | Value | Description |
| --------- | -------------- | -------------------------- |
| scheme | http | scheme |
| host | localhost:8081 | host |
| base_path | (empty) | set only if a base path exists |

For requests with the path parameter `{account_id}`, set the value to `{{ _.accountId }}`.

![OpenAPI env localhost:8081 variables](/img/module-04/module-04-3-1.png)

![Parent Base Environment variables](/img/module-04/module-04-3-2.png)

![Resolved environment values and collection-level inheritance](/img/module-04/module-04-3-3.png)



### 5. Create request after-response script

Select the Create a new Account (`POST /accounts`) request.

1. Set the Body JSON as follows:

```json
{
  "type": "checking",
  "initial_balance": 1000
}
```

2. Under **Scripts** → **After-response**, enter the following. It stores the response JSON `account_id` in the environment variable `accountId`.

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

Request-level Scripts run in collection → folder → request order. Put shared logic on the collection After-response; put request-specific logic such as ID capture on the request Scripts.

![Body JSON](/img/module-04/module-04-4-1.png)

![Create after-response script](/img/module-04/module-04-4-2.png)



### 6. Call with the stored Env

Use the `after-response` script so later requests reuse the stored environment variable.

1. In the environment picker, open `OpenAPI env localhost:8081` and confirm `accountId` was added.
2. Run the `Retrieve a single account` request for `/accounts/:account_id`. (Without a value it returns 422.)
3. Under **PATH PARAMETERS**, set `account_id` to `{{ _.accountId }}` so it reads from the environment.
4. Send the request again.

![Stored environment variable](/img/module-04/module-04-5-1.png)

![Request with environment variable](/img/module-04/module-04-5-2.png)



Key point of `5. Create request after-response script`: once Create’s after-response writes `accountId`, Get/Credit/Debit only need `{{ _.accountId }}` in the path. Sending Create again refreshes `accountId` to a new UUID.

### 7. Commit changes and merge into `main`

Merge the OpenAPI Spec, generated requests, and scripts written on `feature/api-spec-design` in Modules 03–04 into `main`.

1. Open the Sync menu (bottom left) → **Commit**, stage the changes, and commit·push on `feature/api-spec-design`.
   - Message: `Add Module 04 generated requests and after-response script`
   - **Commit and push**
2. Sync menu → **Branches**, then **Checkout** `main`.
3. If `main` shows anything to commit, discard it (back-arrow icon beside the file).
4. Sync menu → **Branches**, select `feature/api-spec-design`, and **Merge**. (Or open and merge a Pull Request on GitHub, then **Pull** `main` in Insomnia.)
5. After the merge, Sync menu → **Push** to update remote `main`.

## Verification

- Generate → Requests produced a request list that closely matches Spec operations 1:1
- Collection Headers include `Content-Type: application/json`, Auth is None, and Docs are filled (13.5 inheritance)
- After Create, the environment has `accountId`
- create → get → credit → debit return 201 / 200 / 200 / 200
- `feature/api-spec-design` changes are merged into `main`

In the next module (Module 05), you write Test Suite assertions on the same requests.
