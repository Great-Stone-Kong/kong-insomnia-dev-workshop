---
title: "CI/CD Testing with Inso CLI"
---

Academy code: `KDLL-237`

## Purpose

Install **Inso CLI**, Insomnia’s command-line companion, and run OpenAPI linting plus collection tests from the terminal with `inso lint spec` and `inso run collection`. Then wire the same checks into a **GitHub Actions** workflow so every Pull Request runs them automatically.

## Prerequisites

- Module 06 complete: Spec version `2.0.0`, `DELETE` removed, and `.spectral.yaml` merged into `main` and pushed
  - In Insomnia, switch to `main`, then **Git(Sync)** → **Pull** to confirm you have the latest.
- Insomnia **13.5.0**
- `accounts-service` running at `http://localhost:8081`
  - Open `http://localhost:8081/health` in a browser; `"Accounts API is running"` means it is healthy.
  - If there is no response, run `docker compose up -d` in `labs/accounts-service`.
- Your GitHub practice repository (the one connected to Insomnia in Module 02)
- Terminal: Terminal on macOS/Linux, PowerShell on Windows (Git Bash on Windows can use the macOS/Linux commands as-is)

## Inso CLI overview

- **Inso CLI** is the command-line companion to the Insomnia desktop app and shares the same core libraries.
- What it can do: lint OpenAPI specs, run collections and tests, export collections and specs
- Primary use case: enforce API quality and consistency at every delivery stage, including CI/CD pipelines
- Official docs: [https://developer.konghq.com/inso-cli/](https://developer.konghq.com/inso-cli/)

| CI/CD benefit | Description |
|---|---|
| Consistent API structure | Block merging specs that violate rules |
| Automated testing | Run the test suite on every Pull Request |
| Pipeline integration | Works with GitHub Actions, GitLab CI, Jenkins, and more |

A typical CI workflow is **① check out the branch → ② install Inso → ③ `inso lint spec` → ④ `inso run collection`**. This module runs that sequence first in the terminal (steps 1–4), then automates it with GitHub Actions (steps 5–6).

## Steps

### 1. Install Inso CLI

Follow the official guide ([Install Inso CLI](https://developer.konghq.com/inso-cli/)) and pick **one** method for your OS. This workshop targets **13.5.0**, the same line as Insomnia.

> Inso CLI is a single binary that does not require Node.js. Do not use an unofficial `npm install` approach.

#### macOS

Install with Homebrew.

```bash
brew install inso
inso --version
```

Without Homebrew, download the [macOS zip](https://updates.insomnia.rest/downloads/mac/latest?app=com.insomnia.inso&channel=stable), extract it, and verify:

```bash
./inso --version
```

#### Windows

1. Download the [Windows zip](https://updates.insomnia.rest/downloads/windows/latest?app=com.insomnia.inso&channel=stable) and extract it. (For a pinned version use `inso-windows-13.5.0.zip` from [Insomnia Releases](https://github.com/Kong/insomnia/releases/tag/core%4013.5.0).)
2. Copy `inso.exe` from the archive into `C:\inso`.
3. Verify in PowerShell:

```powershell
C:\inso\inso.exe --version
```

4. (Recommended) Add the folder to PATH so you can run `inso` from any directory. Afterward, **close and reopen PowerShell**.

```powershell
$userPath = [Environment]::GetEnvironmentVariable("Path", "User")
[Environment]::SetEnvironmentVariable("Path", "$userPath;C:\inso", "User")
```

> If you skip PATH, replace `inso` with `C:\inso\inso.exe` in later steps.

#### Linux

Download the [Linux tar](https://updates.insomnia.rest/downloads/linux/latest?app=com.insomnia.inso&channel=stable), extract it, and place the binary on your PATH. The commands below pin 13.5.0. (Linux builds are x64 only.)

```bash
INSO_VERSION=13.5.0
curl -fsSL -o inso.tar.xz "https://github.com/Kong/insomnia/releases/download/core%40${INSO_VERSION}/inso-linux-x64-${INSO_VERSION}.tar.xz"
tar -xf inso.tar.xz
chmod +x inso
sudo mv inso /usr/local/bin/inso
inso --version
```

#### Docker (optional)

You can also run Inso in a container without a local install. This fits file-only tasks such as linting a spec.

```bash
docker pull kong/inso:13.5.0
```

Mount the Git repository root at `/var/temp` in the container. Run from the repository root; the example is the lint command from step 3 (`<SPEC_ID>` comes from step 2).

```bash
docker run --rm -v "$(pwd):/var/temp" kong/inso:13.5.0 lint spec -w /var/temp/labs/accounts-service/api/accounts-service.yaml <SPEC_ID> --ruleset /var/temp/.spectral.yaml
```

> `localhost` inside the container is the container itself, not your machine. Running the collection against `localhost:8081` (step 4) needs extra networking, so this workshop recommends the install methods above.

After install, confirm the version. `13.5.0` (or `13.5.x`) is expected.

```bash
inso --version
```

### 2. Confirm the working folder and IDs

If you omit a working directory, Inso prompts you to pick a file from the local Insomnia app directory **interactively**. CI has no one to answer, so you must pass the **file path (`-w`), target IDs, and environment name** explicitly.

#### 2-1. Open a terminal in the Insomnia Git folder

1. Bottom-left **Git(Sync)** → **Open folder** opens the Git repository folder Insomnia cloned (repository root). It contains the `.spectral.yaml` uploaded in Module 06 (from workshop `resources/module-06/.spectral.yaml`) and `labs/`. The Spec and collection live in `labs/accounts-service/api/accounts-service.yaml`.
2. Open a terminal at that folder.
   - **macOS**: in Terminal type `cd ` (with a trailing space), drag the folder into the window, then press Enter
   - **Windows**: in File Explorer’s address bar type `powershell` and press Enter
   - **Linux**: right-click the folder in the file manager → **Open in Terminal**
3. Confirm Module 06’s `.spectral.yaml` is at the repository root (`ls -a`, or `dir -Force` on Windows).
   - The folder name looks like `git_<repo-name>_<random-id>`.
4. Change into `labs/accounts-service/api`, where the Spec file lives. **All commands in this module run from this folder.**

```bash
cd labs/accounts-service/api
ls -a    # Windows PowerShell: dir -Force
```

```text
.gitkeep
.spectral.yml
accounts-service.yaml
openapi.yaml
```

- `accounts-service.yaml`: Spec and collection file written by Insomnia Git Sync. Use this file in this module.
- `.spectral.yml`, `openapi.yaml`: sample files from the template; unused here.
- The ruleset is **not** in this folder; it is **`.spectral.yaml` at the repository root**. After Module 06 uploads `resources/module-06/.spectral.yaml`, Insomnia stores it at the root under the same name. Steps 3 and CI pass that root file via `--ruleset`.

![Open folder](/img/module-07/module-07-1-1.png)

![file list check (macOS)](/img/module-07/module-07-1-2.png)



#### 2-2. Find IDs inside the YAML

Spec, Collection, and Environment are identified by embedded unique IDs (UIDs). Open `accounts-service.yaml` in a text editor (vi, cat, notepad, and so on) and locate the items below. (ID values differ per person.)

| Target | ID prefix | YAML location | Use with Inso |
|---|---|---|---|
| Collection | `wrk_` | `meta.id` near the top of the file | identifier for `inso run collection` |
| Request | `req_` | each request’s `meta.id` | `-i` to run a single request |
| Environment | `env_` | `environments` (Base Environment is always present) and `subEnvironments` | name or ID for `--env` |
| API Spec | `spc_` | `spec.meta.id` at the bottom of the file | identifier for `inso lint spec` and `inso export spec` |

```yaml
type: spec.insomnia.rest/5.0
schema_version: "5.1"
name: accounts-service
meta:
  id: wrk_abc954f62efb4f69b505dbb19bf859a1      # Collection ID
# ...
environments:
  name: Base Environment                          # always-present base environment
  subEnvironments:
    - name: OpenAPI env localhost:8081            # environment name for --env
      meta:
        id: env_e61fc0a757f54bd8a56e69dd39ef677e  # Sub-Environment ID
# ...
spec:
  # ...
  meta:
    id: spc_ce35e443fdc54240a4a72e1e34cb29fa      # API Spec ID
```

#### 2-3. Load IDs into variables

Read the IDs from the file into shell variables so you do not copy them by hand. Keep using the same terminal window for later steps.

**macOS / Linux / Git Bash**

```bash
INSO_SPEC_ID=$(awk '/spc_/{print $2}' accounts-service.yaml)
INSO_WORK_ID=$(awk '/wrk_/{print $2}' accounts-service.yaml)
echo $INSO_SPEC_ID $INSO_WORK_ID
```

**Windows PowerShell**

```powershell
$INSO_SPEC_ID = (Select-String -Path accounts-service.yaml -Pattern 'id: (spc_\w+)' | Select-Object -First 1).Matches[0].Groups[1].Value
$INSO_WORK_ID = (Select-String -Path accounts-service.yaml -Pattern 'id: (wrk_\w+)' | Select-Object -First 1).Matches[0].Groups[1].Value
"$INSO_SPEC_ID $INSO_WORK_ID"
```

Success looks like both a `spc_...` and a `wrk_...` value printed.

### 3. Lint the Spec (`inso lint spec`)

Lint the OpenAPI document with the Module 06 Spectral rules. The command is the same on macOS/Linux and Windows PowerShell.

```bash
inso lint spec -w accounts-service.yaml $INSO_SPEC_ID --ruleset ../../../.spectral.yaml
```

Expected output:

```text
No linting errors or warnings.
```

| Option | Meaning |
|---|---|
| `-w`, `--workingDir` | Insomnia data location; here the YAML file from Git Sync |
| `$INSO_SPEC_ID` | API Spec ID to lint (saved in step 2) |
| `--ruleset`, `-r` | Spectral ruleset file. The path is relative to the **folder that contains the Spec file**, not your current shell cwd in every case—here you are already in that folder, and the ruleset is three levels up (`../../../`) at the repository root. |

> **Always pass `--ruleset`.** The Insomnia app auto-uses the repository-root `.spectral.yaml`, but Inso CLI does **not** find that file automatically. Without the option, only the default OAS rules apply and Module 06 custom violations such as `no-delete-accounts` can pass silently.

### 4. Run collection tests (`inso run collection`)

Run the collection requests and see Module 05 After-response test results in the terminal.

> **Request order:** Inso runs requests in the order shown on the Insomnia **Collection** tab (top → bottom). `Credit an Account`, `Debit an Account`, and `Retrieve a single account` need the `accountId` saved by `Create a new account`, so **`Create a new account` must appear above them**. If not, drag to reorder on the Collection tab, then commit and Push.

#### 4-1. Run a single request

Run only `Create a new account`.

**macOS / Linux / Git Bash**

```bash
INSO_REQ_ID=$(awk -v name="Create a new account" '$0 ~ "name: " name {f=1}f && /id:/ {print $2; exit}' accounts-service.yaml)
inso run collection -w accounts-service.yaml $INSO_WORK_ID --env "OpenAPI env localhost:8081" -i $INSO_REQ_ID
```

**Windows PowerShell** (uses name pattern `-t` instead of a request ID; works on all OSes)

```powershell
inso run collection -w accounts-service.yaml $INSO_WORK_ID --env "OpenAPI env localhost:8081" -t "Create a new account"
```

Expected output (earlier `[plugin]` / `[network]` logs may appear):

```text
Test results:
✅ create returns 201
✅ Account has expected properties

Test: 2 passed, 2 total

Test Requests: 1 passed, 1 total
Tests:         2 passed, 2 total
```

> Request names and environment names must match Insomnia **exactly, including case**. Otherwise you may see `No environment identified; cannot run requests without a valid environment.`

#### 4-2. Run the full collection

```bash
inso run collection -w accounts-service.yaml $INSO_WORK_ID --env "OpenAPI env localhost:8081"
```

All 6 requests must pass their tests. (`Delete an account` was removed in Module 06.)

- Create a new account, List all accounts, Health Check
- Credit an Account, Debit an Account, Retrieve a single account

```text
Test Requests: 6 passed, 6 total
Tests:         12 passed, 12 total
```

> If you see 6 requests but only 10 tests, `Retrieve a single account` is often missing its After-response script. Add the Module 05 section 3-6 script and rerun.

Any failing test exits with code `1`, which is how CI fails the step.

### 5. Create a GitHub Actions workflow (GitHub web UI)

Automate the terminal work on every Pull Request with a **workflow file**. It must live under `.github/workflows/` in the repository. Insomnia does not manage this file, so create it in the **GitHub web editor** without local Git commands.

#### 5-1. Confirm file locations

On GitHub, open your practice repository (`main`) and confirm `labs/accounts-service/api/accounts-service.yaml` and repository-root `.spectral.yaml` exist. If paths differ, update the four `paths` / `env` values at the top of the YAML below.

#### 5-2. Create the new file

1. On the GitHub repository page, click **Add file** → **Create new file**.
2. In the filename field enter `.github/workflows/api-validation.yml`. Typing `/` creates folders automatically.
3. Paste the following into the editor as-is.

```yaml
name: API Validation

on:
  pull_request:
    paths:
      - 'labs/accounts-service/api/accounts-service.yaml'
      - '.spectral.yaml'
      - '.github/workflows/api-validation.yml'
  workflow_dispatch:

env:
  INSO_VERSION: 13.5.0
  INSO_FILE: labs/accounts-service/api/accounts-service.yaml
  INSO_RULESET: .spectral.yaml

jobs:
  validate:
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@v4

      - name: Install Inso CLI
        run: |
          curl -fsSL -o inso.tar.xz "https://github.com/Kong/insomnia/releases/download/core%40${INSO_VERSION}/inso-linux-x64-${INSO_VERSION}.tar.xz"
          tar -xf inso.tar.xz
          chmod +x inso
          sudo mv inso /usr/local/bin/inso
          inso --version

      - name: Lint OpenAPI spec
        run: |
          INSO_SPEC_ID=$(awk '/spc_/{print $2}' "$INSO_FILE")
          inso lint spec -w "$INSO_FILE" "$INSO_SPEC_ID" --ruleset "$PWD/$INSO_RULESET" --ci

      - name: Start accounts-service
        run: |
          docker compose -f labs/accounts-service/docker-compose.yaml up -d
          # If the container is listening but the app is not ready yet, curl can hit 56 (Connection reset).
          # --retry-connrefused does not retry that case, so wait in a loop.
          for i in $(seq 1 30); do
            if curl -fsS http://localhost:8081/health; then
              exit 0
            fi
            sleep 2
          done
          echo "accounts-service did not become ready in time" >&2
          exit 1

      - name: Run collection and tests
        run: |
          INSO_WORK_ID=$(awk '/wrk_/{print $2}' "$INSO_FILE")
          inso run collection -w "$INSO_FILE" "$INSO_WORK_ID" --env "OpenAPI env localhost:8081" --ci
```

How the workflow behaves:

| Step | What it does |
|---|---|
| Trigger | Runs when a PR changes `labs/accounts-service/api/accounts-service.yaml`, `.spectral.yaml`, or the workflow file. Manual runs from the Actions tab (`workflow_dispatch`) also work. |
| Install Inso CLI | Downloads and installs the Inso `13.5.0` Linux binary on the ubuntu runner. |
| Lint OpenAPI spec | Same lint as step 3. `--ci` disables prompts; rule violations fail here. |
| Start accounts-service | The runner has no service yet, so start it with `docker compose` and wait until `/health` responds. Without this step, tests fail with `Couldn't connect to server`. |
| Run collection and tests | Same collection run as step 4-2. A failing test exits with code `1`. |

![github create new file](/img/module-07/module-07-2-1.png)

![github workflows file](/img/module-07/module-07-2-2.png)



#### 5-3. Commit and open a Pull Request

1. Click **Commit changes...** at the top right.
2. Set the commit message to `ci: add API validation workflow`.
3. Choose **Create a new branch for this commit and start a pull request** and name the branch `feature/inso-ci`.
4. Click **Propose changes**, then on the **Open a pull request** screen click **Create pull request**.

![Commit changes](/img/module-07/module-07-3-1.png)

![Create pull request](/img/module-07/module-07-3-2.png)

### 6. Check results on the Pull Request

1. At the bottom of the new PR, confirm the **API Validation / validate** check starts (usually within a few seconds).
2. When **All checks have passed** (✅), click **Details** to open the run log.
3. Expand each step and compare with your terminal output.
   - `Install Inso CLI`: `13.5.0`
   - `Lint OpenAPI spec`: `No linting errors or warnings.`
   - `Run collection and tests`: `Test Requests: 6 passed, 6 total` / `Tests: 12 passed, 12 total`
4. **Merge pull request** → **Confirm merge** into `main`.
   - Right after merge, the Actions tab may also run the template’s `Deploy GitHub Pages` workflow. It is unrelated to this lab.
5. In Insomnia, confirm you are on `main`, then **Git(Sync)** → **Pull** to fetch the merged state.

> If no check appears, confirm the repository **Actions** tab is enabled and that the PR changes a file listed under `paths` (including the workflow file).

![Workflow result](/img/module-07/module-07-4-1.png)

![Workflow details](/img/module-07/module-07-4-2.png)

![Merge pull request](/img/module-07/module-07-4-3.png)

![Pull](/img/module-07/module-07-4-4.png)

### 7. (Optional) Export the Spec (`inso export spec`)

Inso CLI can export a pure OpenAPI document without Insomnia metadata for other tools. Use `$INSO_SPEC_ID` from step 2.

```bash
# print to stdout
inso export spec -w accounts-service.yaml $INSO_SPEC_ID
```

Save to a file outside the repository folder so it does not mix with Insomnia changes.

```bash
# macOS / Linux / Git Bash
inso export spec -w accounts-service.yaml $INSO_SPEC_ID -o /tmp/accounts-service.yaml
```

```powershell
# Windows PowerShell
inso export spec -w accounts-service.yaml $INSO_SPEC_ID -o "$env:TEMP\accounts-service.yaml"
```

## Common issues

| Symptom | Cause and fix |
|---|---|
| `inso: command not found` / term not recognized | PATH is not set. Open a new terminal, or on Windows run `C:\inso\inso.exe`. |
| `Specification content not found using API spec id: "undefined"` | `$INSO_SPEC_ID` is empty. Rerun step 2-3 in the same terminal and confirm you are in the folder that contains `accounts-service.yaml`. |
| `No environment identified; cannot run requests ...` | `--env` name does not match Insomnia, including case. |
| Credit/Debit/Retrieve fail with `404` | `Create a new account` is below them. Fix request order in step 4. |
| `Couldn't connect to server` | `accounts-service` is down. Start it with `docker compose up -d`. (In CI, check the `Start accounts-service` step.) |
| CI `Start accounts-service` shows `curl: (56) Recv failure: Connection reset by peer` | The container is up but the app was not ready when health was checked. Replace a single `--retry-connrefused` health wait with a **retry loop**. |
| Lint passes but `DELETE` remains | You omitted `--ruleset`. |
| `ENOENT: no such file or directory, open '.../.spectral.yaml'` | Wrong `--ruleset` path. From `labs/accounts-service/api` use `../../../.spectral.yaml`. Also confirm root `.spectral.yaml` exists (Module 06 merge and Pull). |

## Verification

- `inso --version` prints `13.5.x`
- `inso lint spec` with `--ruleset ../../../.spectral.yaml` prints `No linting errors or warnings.`
- `inso run collection` passes 6 requests and 12 tests
- You created `.github/workflows/api-validation.yml` in the GitHub web editor and the PR **API Validation** check passed (✅)
- (Optional) You exported a pure OpenAPI Spec with `inso export spec`
