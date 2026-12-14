---
title: "Mocking with Insomnia"
---

Academy code: `KDLL-238`

## Purpose

So you can develop and verify `transactions-service` without a live Accounts service, create a **self-hosted Mock server** in Insomnia and fill Mock routes from **real** `accounts-service` responses. Connect that Mock to Docker Compose (Mockbin) so `transactions-service` calls the Mock instead of Accounts, and version the whole configuration in Git.

## Prerequisites

- Module 07 complete (`main` is up to date and pushed)
- Insomnia **13.5.0**
- Docker (Docker Desktop or an equivalent Compose runtime)
- The `accounts-service` collection from Modules 04–05 (environment `OpenAPI env localhost:8081`, After-response script that stores `accountId`)

## Mocking overview

API mocking lets teams:

- Develop **in parallel** before the backend is ready
- **Prototype** integrations whether or not the backend is up
- Validate request and response shapes **early and often**

Insomnia supports two mocking modes:

| Mode | Description |
| --- | --- |
| **Cloud Mock** | Available to every signed-in user |
| **Self-hosted Mock** | Recommended for compliance, security, or offline needs. Used in this module |

What you do in this module:

1. Create a self-hosted Mock of `accounts-service`
2. Fill Mock routes from real requests
3. Connect the Mock to `transactions-service` with Docker Compose
4. Version the Mock configuration in Git

Services used: `accounts-service` (Mock source), `transactions-service` (Mock consumer)

## Lab

Both services already live under `labs/` in your repository, so you **do not need to create or clone another repository**. One Insomnia Git Sync project covers both collections.

| Item | Value |
| --- | --- |
| accounts-service (Mock source) | `labs/accounts-service` → `http://localhost:8081` |
| transactions-service (Mock consumer) | `labs/transactions-service` → `http://localhost:8082` |
| Mock server file location | `labs/transactions-service/mocks/` |
| Insomnia collection | `labs/transactions-service/api/transactions-service.yaml` |

`labs/transactions-service/docker-compose.yaml` includes these containers:

| Service | Role |
| --- | --- |
| `transactions-api` | Depends on `account-service-mock` for credit/debit and related calls |
| `account-service-mock` | Kong **Mockbin** image that emulates API responses (`http://localhost:8080`) |
| `redis` | Required for Mockbin to store route and response definitions |
| `vault` | HashiCorp Vault. Used in Module 09 (secrets) |

`transactions-api` calls Accounts at:

```text
ACCOUNTS_SERVICE_URL=http://account-service-mock:8080/bin/${MOCK_PATH_ID}
```

> **Important:** Set `MOCK_PATH_ID` to the value Insomnia creates later in this module (step 5 onward). **Do not start the `transactions-service` containers before that.**

## Steps

### 1. Create a feature branch

1. Open bottom-left **Git(Sync)** → **Branches**.
2. Confirm `main` is current. If not, **Git(Sync)** → **Pull** first.
3. Enter `feature/add-mock-server` as the new branch name and click **Create**. Insomnia switches to the new branch.

![Workflow result](/img/module-08/module-08-1.png)

### 2. Confirm accounts-service is running

Mock routes are filled from **real responses**, so `accounts-service` must be up.

Open [http://localhost:8081/health](http://localhost:8081/health) in a browser. `"Accounts API is running"` means it is healthy. If there is no response, run the following from your cloned repository folder (Terminal on macOS/Linux, PowerShell on Windows):

```bash
cd labs/accounts-service
docker compose up -d
```

```powershell
cd labs\accounts-service
docker compose up -d
```

Also send the **Health check endpoint** request in the Insomnia `accounts-service` collection and confirm `200 OK` with `"Accounts API is running"`.

![accounts-service health check](/img/module-08/module-08-2.png)

### 3. Confirm the transactions-service collection

In the Insomnia project created with Git Sync in Module 02, confirm `transactions-service` (Spec + Collection) appears in the list. Insomnia recognizes `labs/transactions-service/api/transactions-service.yaml` automatically.

> If it is missing, **Import** → **From File** and select `labs/transactions-service/api/transactions-service.yaml`.

Open the `transactions-service` collection and only confirm that environment `OpenAPI env localhost:8082` exists. (You change values in step 8.)

![transactions-service check](/img/module-08/module-08-3-1.png)

![env check](/img/module-08/module-08-3-2.png)

![env detail](/img/module-08/module-08-3-3.png)



### 4. Create the Mock server

Stay in the same project that holds the `accounts-service` collection.

1. On the project screen, click **Create** → **Mock Server**.
2. Enter:

   | Field | Value |
   | --- | --- |
   | Name | `accounts-service-mock` |
   | File name | `accounts-service-mock` |
   | Folder | `labs/transactions-service/mocks` |
   | Creation mode | **Start from Scratch** |
   | Hosting | **Self Hosted Mock** |
   | Self-hosted mock URL | `http://localhost:8080` |

3. Click **Create**.

![Create → Mock Server](/img/module-08/module-08-4-1.png)

![Mock Server settings](/img/module-08/module-08-4-2.png)

4. In **Git(Sync)** → **Commit**, Stage `accounts-service-mock.yaml` and **Commit and push** with:

   ```text
   feat: add mock server configuration
   ```

![Commit menu](/img/module-08/module-08-4-3.png)

![Commit and Push](/img/module-08/module-08-4-4.png)



### 5. Fill Mock routes (real request → Mock)

Send **every** request in the `accounts-service` collection once against the real server, then create a Mock route from each response. Repeat the same sequence for each request.

1. On the `accounts-service` **Collection** tab, select the `Health check endpoint` request.
2. In the right response panel, open the **Mock** tab.
3. Without an `Enterprise Plan`, Self-hosted Mock is unavailable, so activate a `Trial` if needed.
4. Under **Choose Mock Server** pick `accounts-service-mock`, under **Choose Mock Route** pick `-- Create New --`, then click **Create**.
5. In **Create Mock Route**, confirm **Path** and **HTTP Method** match the request, then click **Create Mock Route**.

![Mock tab](/img/module-08/module-08-5-1.png)

![Enable Enterprise / Trial](/img/module-08/module-08-5-2.png)

![Create a new Mock Route from the Mock tab](/img/module-08/module-08-5-3.png)

![Confirm Path and HTTP Method](/img/module-08/module-08-5-4.png)

> **Always confirm HTTP Method matches the request** (for example HEAD stays HEAD).

After `Health` exists, create the remaining routes in this order. **When the same path has multiple methods, create GET last** (avoids method conflicts in Mockbin).

| Order | Method | Path |
| --- | --- | --- |
| 1 | `POST` | `/accounts` (Create a new account) |
| 2 | `GET` | `/accounts` (List all accounts) |
| 3 | `POST` | `/accounts/{accountId}/credit` (Credit an account) |
| 4 | `POST` | `/accounts/{accountId}/debit` (Debit an account) |
| 5 | `GET` | `/accounts/{accountId}` (Retrieve a single account) |
| 6 | `GET` | `/health` (already created - Health check endpoint) |

> If the collection has a `HEAD /health` request, create that the same way and **before** `GET /health`.

Paths with `{accountId}` use the **real account UUID from the request you just sent**. You reuse that UUID in step 8, so send **Create a new account** first so `accountId` is stored in the environment, then credit / debit / retrieve. (The Module 04 After-response script stores `accountId`.)

When finished, opening the Mock server shows the route list on the left.

![Mock route list](/img/module-08/module-08-5-5.png)

### 6. Copy the Mock ID

Copy the Mock ID (`MOCK_PATH_ID`) that becomes part of the URL `transactions-service` uses to find the Mock.

1. Open the `accounts-service-mock` Mock server and select any route (for example `/health`).
2. Click **Show URL** at the top.
3. Copy the value after `/bin/` that **starts with `mock_`**:

```text
http://localhost:8080/bin/mock_99d7057a2c684e259d5ce091c98f13fd/health
                         └────────── this part (include mock_) ─────────┘
```

![Show URL Mock ID](/img/module-08/module-08-6-1.png)

![Confirm Mock ID](/img/module-08/module-08-6-2.png)

> Include the `mock_` prefix. The value differs per person.

### 7. Start the stack with the Mock ID

From `labs/transactions-service` in your cloned repository, set `MOCK_PATH_ID` to the copied value and start Compose. Replace `<value-of-mock-hash>` with the step 6 value.

**macOS / Linux**

```bash
cd labs/transactions-service
MOCK_PATH_ID=<value-of-mock-hash> docker compose up -d
```

**Windows (PowerShell)**

```powershell
cd labs\transactions-service
$env:MOCK_PATH_ID = "<value-of-mock-hash>"
docker compose up -d
```

> If you reopen PowerShell later, set `$env:MOCK_PATH_ID` again. To persist the value in a file, copy `.env.example` to `.env` and paste after `MOCK_PATH_ID=`. (`.env` is in `.gitignore` and will not be committed.)

Mockbin + Redis, the `transactions-api` container, and HashiCorp Vault start together.

```bash
docker compose ps
```

![Compose running](/img/module-08/module-08-7.png)

### 8. Activate Mock routes and set the environment

#### 8-1. Activate Mock routes (Test)

Routes on the Mock server only respond from Mockbin after you click **Test**.

1. In `accounts-service-mock`, select each route and click **Test** (all 6).
2. Confirm each route returns `200 OK` with the Mock response body.

![Activate Mock routes with Test](/img/module-08/module-08-8-1.png)

> The `account_id` in **Mock Body** is the `accountId` you use in 8-2 (example: `d08c6647-68bb-424a-a269-23bcaff1fd98`). You can also read it from the Show URL path (`/accounts/<UUID>/credit`).

#### 8-2. Add `accountId` to the transactions-service environment

1. Open the `transactions-service` **Collection** tab.
2. Edit **OpenAPI env localhost:8082** and add `accountId`. The value must match the UUID in the Mock route path **exactly**.

```json
{
  "scheme": "http",
  "host": "localhost:8082",
  "accountId": "<UUID from the Mock route path>"
}
```

3. Select environment **OpenAPI env localhost:8082**.

![Confirm AccountId](/img/module-08/module-08-8-2.png)

![Edit Env](/img/module-08/module-08-8-3.png)

![Add AccountId to Env](/img/module-08/module-08-8-4.png)

#### 8-3. Send the requests

Run the `transactions-service` collection requests in order. All of them talk to the Mock `accounts-service`.

| Request | Expected result |
| --- | --- |
| Check service health | `200 OK` (Accounts dependency healthy) |
| Create new transaction credit | `201 Created` |
| Create new transaction debit | `201 Created` |
| Retrieve account transactions | `200 OK`, list of the transactions just recorded |

![Run transactions-service requests](/img/module-08/module-08-8-5.png)

### 9. Commit and merge into `main`

1. In **Git(Sync)** → **Commit**, Stage changed files (`transactions-service.yaml` and others) and **Commit and push** with:

   ```text
   chore: update environment to work with mocked accounts service
   ```

2. Open **Git(Sync)** → **Commit** again and confirm **no files remain**. If anything is left, commit and Push as in step 1. (In this module, commit every change before moving to `main`.)
3. **Git(Sync)** → **Branches**, then **Checkout** `main`.
4. After switching to `main`, Insomnia may resurface the files you just wrote as changes. Open **Git(Sync)** → **Commit** and **Discard** every file (back-arrow icon beside each file). The list must be empty before you can merge.
5. Back in **Branches**, click **Merge** on `feature/add-mock-server`.
6. **Git(Sync)** → **Push** to update remote `main`.

> **If you see "You have uncommitted changes in your working tree":** before merging, close and reopen **Commit** and confirm the list is empty; if not, Discard again. If the error persists and **Branches** shows `main` already at the same commit as `feature/add-mock-server` (`chore: update environment to work with mocked accounts service`), the merge is done—go straight to Push.
>
> **Never do this:** do not commit while Commit shows files such as `accounts-service-mock.yaml` as **Deleted**. Committing the deletion removes Mock config from `main`. Discard those entries instead.

> Module 09 uses Vault from the same Compose stack, so **leave the stack running**.

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| **Test** fails on a Mock route | Confirm Mockbin (`http://localhost:8080`) is up. Check `account-service-mock` with `docker compose ps`. |
| transactions requests return `404` or `500` | `accountId` does not match the Mock route path UUID. Fix the value in 8-2. |
| health shows Accounts dependency DOWN | You did not **Test** `/health` in 8-1, or `MOCK_PATH_ID` is wrong (include the `mock_` prefix). Fix the value and rerun `docker compose up -d`. |
| `MOCK_PATH_ID` variable warning | You ran `docker compose up` without setting the value as in step 7. Set it and start again. |
| Mock server file missing from the repo | Confirm step 4 Folder was `labs/transactions-service/mocks`. |

## Verification

- `accounts-service-mock` Mock server is stored under `labs/transactions-service/mocks/` and committed to Git
- Six Mock routes (`/accounts` POST·GET, credit, debit, `/accounts/{id}` GET, `/health`) are filled from real responses
- `docker compose ps` shows `transactions`, `account-service-mock`, `redis`, and `vault` running
- Without `accounts-service`, transactions credit / debit / list succeed (`accountId` matches the Mock)
- `feature/add-mock-server` is merged into `main` and pushed

## Wrap-up

- You built a **self-hosted Mock** with Insomnia and Mockbin.
- You filled **Mock routes** from real requests.
- You **versioned** Mock configuration in Git.
- **Local development** works without the upstream `accounts-service`.
