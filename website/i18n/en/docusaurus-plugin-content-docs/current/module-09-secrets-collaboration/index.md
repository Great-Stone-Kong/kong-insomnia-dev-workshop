---
title: "Secrets and Secure Collaboration"
---

Academy code: `KDLL-239`

## Purpose

Keep API keys and tokens off the screen and out of Git plaintext by using Insomnia confidential variables, the local encryption key, and the HashiCorp Vault instance in this lab Compose stack. Practice sharing the collection while holding secrets in vault references or private environments.

## Prerequisites

- Module 08 complete (`labs/transactions-service` Compose can start)
- Insomnia **13.5.0** (confidential variables need **13.4+**)
- `curl` and `jq` (to fetch Vault AppRole credentials)
- Docker

## Lab

| Item | Value |
| --- | --- |
| Compose Vault | `http://localhost:8200` |
| Init script | `labs/transactions-service/vault-init.sh` (runs when the container starts) |
| AppRole helper | `labs/transactions-service/get-vault-creds.sh` |
| KV secret path | `secret/transactions-api/api-key` (field `value`) |

Compose Vault runs in dev mode:

```text
VAULT_DEV_ROOT_TOKEN_ID=root
```

That token is for the **local workshop demo only**. Do not use a `root` token against shared, staging, or production Vault.

## Steps

### 1. Confidential environment variables (13.4+)

1. Open the transactions collection environment from Module 08 in **table** view.
2. Add a sensitive key (for example `apiKey`).
3. Click the **lock** icon beside the variable to mark it confidential.
4. In Preferences → General, confirm **Hide Confidential values in Preview/Console** is on. Previews, the timeline, and the console show `••••••`.

Insomnia still sends the real value on the wire. Confidential marking reduces **on-screen leaks**; it is not disk encryption. Export and Git Sync can still write values in plaintext, so anything that must never land in a repo should use the Secret type or an external vault reference.

![Confidential variable lock toggle](/img/module-09/module-09-1.png)

**Organization enforcement (Enterprise, 13.5+):** When an admin forces confidential hiding for the account, the setting shows *Enforced by your organization* and you cannot turn it off. Values from external vaults are always confidential.

### 2. Local encryption key and Inso

Insomnia **13.5+** encrypts sensitive fields in the local DB (auth material, cookie values, client certificates, external vault credentials, and more). The desktop app does not ask for the key. **Inso needs it only when it reads those local DB files** (`inso run collection` / `inso run test`). CI that uses a Git Sync `.insomnia` folder or an export YAML usually does not need the key.

Copy or export the key:

1. Preferences → General → Security → **Local Encryption Key**
2. **Copy Key** (single line) or **Export Key** (`insomnia-encryption-key.json`)
3. Confirm the warning dialog, then continue.

```bash
export INSOMNIA_ENCRYPTION_KEY="$(cat insomnia-encryption-key.json)"
# or the single-line string from Copy Key
inso run collection '<collection-id>'
```

`--encryption-key` works, but prefer the environment variable so the key stays out of shell history. Treat the key like a password: **never commit it**, and use it only on the machine that exported it.

### 3. Verify Compose Vault and fetch AppRole credentials

If you already ran `docker compose up -d` in Module 08, the Vault container has run `vault-init.sh` (KV, policy, AppRole).

```bash
cd labs/transactions-service
docker compose up -d vault   # if starting Vault alone
./get-vault-creds.sh
```

The script prints `role-id` and `secret-id`. Redact values in screenshots and shared notes; discard them when finished. `secret_id` TTL is 60 minutes per the init script.

![Vault init / AppRole output (values redacted)](/img/module-09/module-09-2.png)

Confirm the secret exists (demo root token - workshop local only):

```bash
curl -sS -H 'X-Vault-Token: root' \
  http://localhost:8200/v1/secret/data/transactions-api/api-key | jq .
```

### 4. Connect HashiCorp Vault in Insomnia

Native External Vault:

1. Preferences → **Credentials** (or Cloud Credentials)
2. **Add Credentials** → **HashiCorp**
3. Choose **On-Premises**
4. Auth **AppRole** - server address `http://localhost:8200`, Role ID / Secret ID from `get-vault-creds.sh`
5. (Alternative) Token auth with address + token `root` - **demo only**

In a request, header, or environment field, press `Control+Space`, pick the external vault template tag, and enter mount / path / key. This lab uses mount `secret`, path `transactions-api/api-key`, field `value`.

![Insomnia HashiCorp Vault credentials and template binding](/img/module-09/module-09-3.png)

For headless Inso with the same AppRole:

```bash
export INSOMNIA_HASHICORP_TYPE=onPrem
export INSOMNIA_HASHICORP_AUTHMETHOD=appRole
export INSOMNIA_HASHICORP_SERVERADDRESS=http://localhost:8200
export INSOMNIA_HASHICORP_ROLE_ID='<role-id>'
export INSOMNIA_HASHICORP_SECRET_ID='<secret-id>'
```

### 5. Git collaboration - sync the collection without leaking secrets

| Do not commit | Prefer |
| --- | --- |
| `.env` with a real `MOCK_PATH_ID` | Keep `.gitignore`; share `.env.example` only |
| Vault `root` / role_id / secret_id | Each learner runs the scripts; no chat dumps or commits |
| `insomnia-encryption-key.json` / Copy Key text | Keep local only |
| Real tokens stored only as confidential vars, then Export / Git Sync | Use **Secret** (private sub-environment) or external vault tags |

Collaboration checklist:

1. Share collections, specs, and tests via Git Sync (`.insomnia`) or Export.
2. Keep secret values in private global sub-environment **Secret** types or vault template tags.
3. Before a PR, search Export YAML for tokens and keys.
4. If a secret appeared in response history, clear it with Tools → Clear All Response History.

## Verification

- Confidential variables are masked in previews
- Insomnia can read `secret/transactions-api/api-key` through an AppRole vault template
- You treat `VAULT_DEV_ROOT_TOKEN_ID=root` as workshop-local demo only
- You can list what belongs in Git and what must stay out

## Screenshot slots

| File | Content |
| --- | --- |
| `/img/module-09/module-09-1.png` | Confidential environment variable lock toggle |
| `/img/module-09/module-09-2.png` | Vault init / `get-vault-creds` output (redacted) |
| `/img/module-09/module-09-3.png` | Insomnia Vault credentials and secret binding UI |
