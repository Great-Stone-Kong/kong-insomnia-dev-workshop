---
title: "Secrets and Secure Collaboration"
---

Academy code: `KDLL-239`

## Purpose

Learn how to handle API keys and tokens without storing them in plaintext or committing them to Git. Compare Insomnia **local secret environment variables** with an **external Vault (HashiCorp Vault, AppRole auth)**, inject a Vault-managed API key into `transactions-service` collection requests, then commit safely without secret values.

## Prerequisites

- Module 08 complete (`feature/add-mock-server` merged into `main` and pushed)
- Insomnia **13.5.0**
- Docker (Compose stack from Module 08; confirm the `vault` container in step 3 below)
- PowerShell on Windows; Terminal on macOS/Linux

You do not need a new repository. Keep using the same Insomnia project from Module 08 and the `transactions-service` collection (`labs/transactions-service/api/transactions-service.yaml`).

## Why secret management matters

API keys, tokens, and credentials must **not be stored in plaintext or committed to source control**. Insomnia provides:

| Approach | Description | Team sharing |
| --- | --- | --- |
| **Local secret environment variables** | Stored **encrypted** on disk; values masked in the UI. For individual developers | Not possible (no Git sync or sharing) |
| **External Vault references** | Values fetched at runtime from an enterprise Vault (HashiCorp Vault and others) | Possible (Vault is the source of truth) |

> Local secrets cannot be shared. Use an external Vault for team collaboration.

This module covers both approaches. External Vault uses **HashiCorp Vault (on-premises) + AppRole auth** on `transactions-service`.

## Lab

| Item | Value |
| --- | --- |
| Compose Vault | `http://localhost:8200` (`vault` in `labs/transactions-service/docker-compose.yaml`) |
| Init script | `labs/transactions-service/vault-init.sh` (runs automatically when the Vault container starts) |
| Credential helper | `labs/transactions-service/get-vault-creds.sh` |
| KV secret path | `secret/transactions-api/api-key` (key name `value`, value `super-secret-api-key`) |

`vault-init.sh` creates the KV secret, a read-only policy, and an AppRole (`transactions-role`).

> Compose Vault runs in **dev mode** (`VAULT_DEV_ROOT_TOKEN_ID=root`) for the **local workshop demo only**. Do not use a `root` token against shared, staging, or production Vault.

## Steps

### 1. Create a feature branch

1. In Insomnia, select the project that contains `transactions-service`.
2. Open bottom-left **Git(Sync)** → **Branches**. (If `main` is not current, **Pull** first.)
3. Enter `feature/vault-integration` as the new branch name and click **Create**. Insomnia switches to the new branch.

![Create feature/vault-integration branch](/img/module-09/module-09-1.png)

### 2. Local secret environment variables (Private Vault)

Insomnia supports a **local secret environment** for individual developers. Values are encrypted on disk, are not synced via Git or shared with others, and are masked in the UI.

#### 2-1. Generate a Vault Key

1. Open **Preferences** (on macOS: **Insomnia → Settings**) → **General** → **Security**.
2. Click **Generate Vault Key**.

- With **Save encrypted vault key locally** on, the Vault Key stays on this machine; with it off, you must enter the key after every logout and login.
- If you **lose this key, encrypted values are gone and must be re-entered**, so store it safely.

![Generated Vault Key](/img/module-09/module-09-2-1.png)

#### 2-2. Create a Secret variable in a Private Sub-Environment

1. Open the environment editor for the `transactions-service` collection.
2. Create a new **Private Sub-Environment**.
3. Add a variable and set **Type to `Secret`** (example name `demoToken`, any string value).
4. In a request field, press `Control + Space` for autocomplete; you can reference it as `vault.<variable-name>`.

![Environment settings](/img/module-09/module-09-2-2.png)

![Private Sub-Environment and Secret variable](/img/module-09/module-09-2-3.png)

> This approach works **only on your machine**. Secrets that must be shared with the team use the external Vault approach below. Later steps do not use this variable—confirm it works and move on.

### 3. Confirm local HashiCorp Vault and fetch credentials

If you ran `docker compose up -d` in Module 08, the `vault` container is already running. Confirm from `labs/transactions-service` in your cloned repository.

```bash
docker compose ps
```

If `vault` is missing, start Vault alone (no `MOCK_PATH_ID` required):

```bash
docker compose up -d vault
```

Compose Vault already has the `secret/transactions-api/api-key` secret and AppRole. Fetch the **Role ID and Secret ID**.

**macOS / Linux** (requires `curl`, `jq`)

```bash
./get-vault-creds.sh
# role-id: 1e90574e-2d87-0bb2-5efb-46692083d872
# secret-id: 3256202a-d9d3-b284-e2c8-37dd91911928
```

**Windows (PowerShell)**

```powershell
$h = @{ "X-Vault-Token" = "root" }
$role   = Invoke-RestMethod -Headers $h "http://localhost:8200/v1/auth/approle/role/transactions-role/role-id"
$secret = Invoke-RestMethod -Method Post -Headers $h "http://localhost:8200/v1/auth/approle/role/transactions-role/secret-id"
"role-id:   $($role.data.role_id)"
"secret-id: $($secret.data.secret_id)"
```

Note both values for the next step. They differ per person and per run.

> Each newly issued `secret-id` is different and valid for **60 minutes**. When it expires, run the command again and update the value. Do not expose Role ID / Secret ID in chat, commits, or screenshots.

![Fetch Role ID and Secret ID](/img/module-09/module-09-3.png)

### 4. Add HashiCorp Vault credentials in Insomnia

1. Open **Preferences** (macOS: **Insomnia → Settings**) → **Credentials**.
2. Under **Service Provider Credential List**, choose **Add Credential** → **HashiCorp Vault**.
3. Enter:

   | Field | Value |
   | --- | --- |
   | Credential Name | `local-hcv` |
   | System Type | **On-Premises** |
   | Auth Method | **AppRole** |
   | Server Address | `http://localhost:8200` |
   | Role Id | `role-id` from step 3 |
   | Secret Id | `secret-id` from step 3 |

4. Click **Create** to save.

![Credentials → Add Credential → HashiCorp](/img/module-09/module-09-4-1.png)

![Authenticate With HashiCorp settings](/img/module-09/module-09-4-2.png)

![Confirm HashiCorp Vault Credential](/img/module-09/module-09-4-3.png)

### 5. Reference the Vault secret from an environment variable

Create a variable on `transactions-service` environment `OpenAPI env localhost:8082` that points at the Vault value.

1. In the environment editor, add a new variable `api_key` on `OpenAPI env localhost:8082`.
2. In the value field, press `Control + Space`, insert the **External Vault - Link secret from external vault** tag, then click the tag to open **Edit Tag**.
3. Configure:

   | Field | Value |
   | --- | --- |
   | Vault Service Provider | `HashiCorp Vault` |
   | Credential For Vault Service Provider | `local-hcv` |
   | KV Secret Engine Version | `V2` |
   | Secret Mount Path | `secret` |
   | Secret Path | `transactions-api/api-key` |
   | Version | (leave empty) |
   | Secret Key | `value` |

4. If **Live Preview** shows `super-secret-api-key`, you are done. Click **Done**.

![Edit Tag settings and Live Preview](/img/module-09/module-09-5-1.png)

![Edit Tag settings and Live Preview](/img/module-09/module-09-5-2.png)

![Edit Tag settings and Live Preview](/img/module-09/module-09-5-3.png)

![Edit Tag settings and Live Preview](/img/module-09/module-09-5-4.png)

> If Live Preview is empty or errors, the step 3 `secret-id` usually expired (60 minutes) or the Vault container is down. Issue a new `secret-id` and **Edit Credential** on `local-hcv` from step 4.



You can also open Vault UI [http://localhost:8200](http://localhost:8200) with the root token and inspect the value.

![Secret managed in Vault](/img/module-09/module-09-5-5.png)

### 6. Use the secret on a request

Update the **Check service health** (GET) request in the `transactions-service` collection.

1. On the **Collection** tab, select **Check service health** (GET) under the `health` folder and open the **Auth** tab.
2. Choose **API Key** from the dropdown.
3. Key name: `X-BanKong-API-Key`
4. Value: `{{ _.api_key }}`
5. Add To: **Header**
6. Confirm the environment is `OpenAPI env localhost:8082` and click **Send**.

![API Key on the Auth tab](/img/module-09/module-09-6-1.png)

![API Key on the Auth tab](/img/module-09/module-09-6-2.png)

- The request succeeds (`200 OK`). The secret is injected at runtime and stays **masked** in the editor.

![Injected header in the Console](/img/module-09/module-09-6-3.png)

### 7. Commit without secrets and merge into `main`

#### 7-1. Commit

1. Open **Git(Sync)** → **Commit**.
2. Stage `transactions-service.yaml` and review the diff. You should see the API Key header settings (`authentication`) and the `api_key` variable, but **not the real value (`super-secret-api-key`)**. Vault settings are stored as an **encrypted string**.

   ```text
   refactor: use vault-managed API key in request headers
   ```

3. Enter that message and click **Commit and push**.

![Confirm the commit diff has no secret values](/img/module-09/module-09-7-1.png)

> If the diff shows `super-secret-api-key`, Role ID, or Secret ID in plaintext, **do not commit**—recheck step 5.

#### 7-2. Merge into `main`

Same approach as Module 08 step 9.

1. Open **Git(Sync)** → **Commit** and confirm there are no remaining changed files.
2. **Git(Sync)** → **Branches**, then **Checkout** `main`.
3. If **Commit** shows files again, **Discard** them all (back-arrow icon beside each file).
4. In **Branches**, click **Merge** on `feature/vault-integration`.
5. **Git(Sync)** → **Push** to update remote `main`.

> If you see "You have uncommitted changes in your working tree", confirm Commit is empty and Discard again. If `main` already matches `feature/vault-integration`, the merge is done—just Push.

![Merge into main and Push](/img/module-09/module-09-7-2.png)

## Do not commit these to Git

| Item | How to handle |
| --- | --- |
| Vault `root` token, Role ID, Secret ID | Each person issues them with the script and enters them only in Insomnia Credentials. No chat or commits |
| Real secret values (API keys and so on) | Use Vault reference tags only |
| Vault Key (from Generate Vault Key) | Keep local only |
| `.env` (for example `MOCK_PATH_ID`) | Keep `.gitignore` |

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| Live Preview empty | Vault container is down or Secret ID expired (60 minutes). Run `docker compose up -d vault`, then update `local-hcv` with a new `secret-id`. |
| Auth error (permission denied) | Wrong Role ID/Secret ID paste, or Server Address is not `http://localhost:8200`. |
| `get-vault-creds.sh` shows `jq: command not found` | Install `jq` (`brew install jq`) or use the PowerShell commands. |
| Live Preview works but the request header is empty | Confirm Auth Value is `{{ _.api_key }}` and the environment is `OpenAPI env localhost:8082`. |

## Verification

- Worked on `feature/vault-integration`
- Generated a Vault Key and created a Secret variable in a Private Sub-Environment
- Created `local-hcv` credentials (HashiCorp Vault, AppRole) and saw `super-secret-api-key` in `api_key` **Live Preview**
- **Check service health** injects `X-BanKong-API-Key` and returns `200 OK`
- Commit diff has no real secret values
- Branch merged into `main` and pushed

## Wrap-up

- You used Insomnia **local secret management**.
- You configured **HashiCorp Vault** with **AppRole** auth.
- You injected secrets into requests safely with **Vault references**.
- You committed **without plaintext secrets** in version control.
