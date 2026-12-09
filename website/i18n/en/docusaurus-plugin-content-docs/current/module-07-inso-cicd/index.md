---
title: "CI/CD Testing with Inso CLI"
---

Academy code: `KDLL-237`

## Purpose

Run OpenAPI lint and collection/tests headlessly with **Inso CLI** aligned to Insomnia 13.5, then wire the same commands into a sample GitHub Actions workflow.

## Prerequisites

- Module 05 complete (collection tests / scripts)
- Module 06 Spectral rules and `api/openapi.yaml`
- Module 02 Git sync producing `.insomnia`, or an Insomnia export YAML
- Docker for the lab service; optional Git remote for CI

## Lab

Path: `labs/accounts-service`

```bash
cd labs/accounts-service
docker compose up -d
```

Assets:

| Path | Role |
|---|---|
| `api/openapi.yaml` | File-path lint target |
| `api/.spectral.yml` | Spectral ruleset |
| `.github/workflows/inso-ci.yml` | Sample lint (+ commented test) workflow |
| `.insomnia/` (after Git sync) | Data Inso reads for collections and environments |

## Install Inso CLI (13.5 line)

Official guide: [Inso CLI](https://developer.konghq.com/inso-cli/). **Kong Inso is not the unrelated npm package named `inso`.** Use one of the following.

### macOS (Homebrew)

```bash
brew install inso
inso --version
# expect: 13.5.0
```

### Binary (Windows / Linux / macOS)

Download the Inso zip/tar from [Insomnia releases](https://github.com/Kong/insomnia/releases), extract, then run `inso --version`.

### Docker

```bash
docker pull kong/inso:13.5.0
docker run --rm kong/inso:13.5.0 --version
```

Mount a Git repo:

```bash
docker run --rm -v "$PWD:/var/temp" -w /var/temp kong/inso:13.5.0 \
  lint spec ./api/openapi.yaml --ruleset ./api/.spectral.yml --ci
```

## Data sources

Inso typically looks for:

1. `.insomnia` in the working directory (created by Git sync)
2. The local Insomnia app data directory
3. A folder or export file passed with `-w` / `--workingDir`

```bash
# Git-synced project root
inso lint spec "Accounts API" -w . --ci

# Export YAML only (filename is an example)
inso run collection "Accounts API" -w ./accounts-export.yaml --env "Base Environment" --ci
```

### Encryption key (13.5)

Needed only when reading sensitive fields from a local Insomnia DB. **Git-synced `.insomnia` or export files do not require a key in CI.**

```bash
# Preferred: environment variable (keeps the key out of shell history)
export INSOMNIA_ENCRYPTION_KEY='<Copy Key / Export Key from Preferences>'
inso run collection "Accounts API" --env "Base Environment" --ci

# Or flag (may land in shell history)
inso run collection "Accounts API" --env "Base Environment" \
  --encryption-key '<key>' --ci
```

`--ci` disables prompts and uses CI-friendly exit codes.

## Steps

### 1. Check the version

```bash
inso --version
```

Confirm 13.5.x.

### 2. Lint the spec

Same file-path lint as Module 06:

```bash
cd labs/accounts-service
inso lint spec ./api/openapi.yaml --ruleset ./api/.spectral.yml --ci
```

![Module 07 terminal lint](/img/module-07/module-07-1.png)

### 3. Run collection / tests

Replace identifiers and environment names with your Insomnia project values.

```bash
# Requests + pre/after scripts (preferred path in 13.3+)
inso run collection "Accounts API" --env "Base Environment" --ci

# Legacy unit-test suites (Preferences > Show legacy unit tests)
inso run test "Accounts API" --env "Base Environment" --ci
```

accounts-service must answer at `http://localhost:8081`. In CI, add a service start step or use a mock/stub environment.

![Module 07 terminal test run](/img/module-07/module-07-2.png)

### 4. GitHub Actions workflow

Sample file: `labs/accounts-service/.github/workflows/inso-ci.yml`.

Highlights:

- Install **inso-version: 13.5.0** via `kong/setup-inso@v2`
- `inso lint spec ./api/openapi.yaml --ruleset ./api/.spectral.yml --ci`
- After `.insomnia` is committed, uncomment `inso run collection` / `inso run test`
- Never hardcode secrets. If an encryption key is required, map `secrets.INSOMNIA_ENCRYPTION_KEY` → `INSOMNIA_ENCRYPTION_KEY`

```yaml
name: Inso CI
on:
  push:
    paths: ["api/**", ".insomnia/**", ".github/workflows/inso-ci.yml"]
jobs:
  lint-and-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: kong/setup-inso@v2
        with:
          inso-version: 13.5.0
      - name: Lint OpenAPI with workshop Spectral ruleset
        run: |
          inso lint spec ./api/openapi.yaml \
            --ruleset ./api/.spectral.yml \
            --ci
```

When this repo is pushed as a monorepo, set `defaults.run.working-directory: labs/accounts-service`. For a standalone accounts-service remote, keep the workflow paths as written.

Docker alternative:

```yaml
- name: Lint with kong/inso image
  run: |
    docker run --rm -v "$PWD:/var/temp" -w /var/temp kong/inso:13.5.0 \
      lint spec ./api/openapi.yaml --ruleset ./api/.spectral.yml --ci
```

## Verification

- `inso --version` reports 13.5.x
- Local lint matches Module 06 rule findings
- Optional `run collection` or `run test` returns a CI exit code with `--ci`
- `inso-ci.yml` exists under the lab and commits no secrets

## Screenshot slots

| Slot | Content |
|---|---|
| `module-07-1.png` | Terminal `inso lint spec` |
| `module-07-2.png` | Terminal `inso run collection` or `run test` |

Use the YAML code block above for the Actions snippet. An Actions UI screenshot is optional.
