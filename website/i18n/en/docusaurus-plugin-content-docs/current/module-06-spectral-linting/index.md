---
title: "Custom Linting with Spectral"
---

Academy code: `KDLL-236`

## Purpose

Express team API standards as a Spectral ruleset, apply it on an Insomnia 13.5 Spec tab, then confirm the same findings in the UI and with Inso CLI (`inso lint spec`).

## Prerequisites

- Insomnia **13.5.0**
- An Accounts OpenAPI document at Module 03 level (collection Spec tab or lab file)
- Optional `.insomnia` directory if you completed Module 02 Git sync
- Optional Inso CLI 13.5 - full install is Module 07; see [Inso CLI](https://developer.konghq.com/inso-cli/) if you want CLI lint now

## Lab

Path: `labs/accounts-service`

```bash
cd labs/accounts-service
docker compose up -d
```

Files used in this module:

| File | Role |
|---|---|
| `api/openapi.yaml` | Starter spec aligned with accounts routes (intentional lint gaps) |
| `api/.spectral.yml` | Workshop custom Spectral ruleset |

Base URL: `http://localhost:8081`

## Spectral ruleset overview

Spectral applies JSONPath-based rules to OpenAPI (and other) documents. Insomnia 13.x ships a **Default OAS Ruleset** on the collection Spec and lets you replace it with a team YAML ruleset.

Only top-level `extends` and `rules` are supported. Custom JavaScript functions are not allowed; use Spectral core functions (`truthy`, `pattern`, `schema`, and similar).

The lab `.spectral.yml` extends `spectral:oas` and adds a small educational set:

- `operation-operationId` - require `operationId` on every operation (error)
- `operation-4xx-response` - require at least one 4xx response (warn)
- `path-no-verbs` - discourage get/create/update/delete/fetch verbs in paths (warn)
- `info-contact` / `info-contact-email` - require ownership contact (warn)

```yaml
extends: spectral:oas
rules:
  operation-operationId:
    description: Every operation must declare operationId.
    given: $.paths[*][get,post,put,patch,delete]
    severity: error
    then:
      field: operationId
      function: truthy
  # ... see api/.spectral.yml for the full set
```

## Steps

### 1. Prepare the Spec

Open a Spec in one of these ways:

1. The **API Collection** from Module 03 → **Spec** tab
2. Or paste / import `api/openapi.yaml` into the Spec editor

The starter leaves these gaps on purpose:

- Missing `info.contact` → `info-contact` warning
- Missing `operationId` on `POST /accounts/{account_id}/credit` → error
- Missing 4xx on that credit operation → warn
- Missing 4xx on `GET /accounts` → warn (example team standard for list errors)

![Module 06 Spec tab and Default OAS Ruleset](/img/module-06/module-06-1.png)

### 2. Add the custom ruleset

1. On the Spec tab, click the **upload** icon next to **Default OAS Ruleset** at the bottom of the pane.
2. Select `labs/accounts-service/api/.spectral.yml`.
3. Insomnia stores the custom ruleset for the project and labels it **Custom Ruleset** (the on-disk name may be `.spectral.yaml`).
4. Open **Custom Ruleset** and confirm it matches the lab file.

If a Custom Ruleset already exists, upload again to replace it, or edit the local `.spectral.yaml` and refresh in the UI.

![Module 06 ruleset upload](/img/module-06/module-06-2.png)

### 3. Read UI lint results

Saving the Spec re-runs lint. Confirm in the lint panel:

- `operation-operationId` error (credit)
- `info-contact` warn
- `operation-4xx-response` warn (list, credit)

Insomnia may show a matching `inso lint spec ...` command for the same check. Copy it for the next step.

![Module 06 lint warnings and errors](/img/module-06/module-06-3.png)

### 4. Run the same rules with Inso CLI

From the lab directory, lint by file path. `--ruleset` overrides any default `.spectral.y(a)ml` beside the spec.

```bash
cd labs/accounts-service
inso lint spec ./api/openapi.yaml --ruleset ./api/.spectral.yml --ci
```

With a Git-synced project (`.insomnia`), you can also use a collection / document identifier:

```bash
inso lint spec "Accounts API" --ci
# or
inso lint spec -w . --ci
```

Expect error/warning counts and locations for `info-contact`, `operation-operationId`, and `operation-4xx-response`.

### 5. Fix the Spec and reach a clean custom lint

Update the Spec (or `api/openapi.yaml`):

1. Add contact under `info`:

```yaml
info:
  title: Accounts API
  version: 1.0.0
  contact:
    name: Accounts API team
    email: accounts-api@example.com
```

2. Restore `operationId: creditAccount` on the credit operation
3. Add `400` / `404` responses on credit (aligned with lab `routes.py`)
4. Optionally add a 4xx on `GET /accounts` to match your team standard

Save, then re-run UI lint and the CLI. Custom rule errors/warns should clear. Baseline `spectral:oas` findings may remain; adjust severities or disable rules if needed.

![Module 06 clean lint](/img/module-06/module-06-4.png)

## Verification

- Spec tab shows **Custom Ruleset** applied
- Intentional issues appear under the same rule names in the UI and `inso lint spec`
- After fixing contact / operationId / 4xx, custom errors are gone
- Lab files `api/.spectral.yml` and `api/openapi.yaml` are present

## Screenshot slots

| Slot | Content |
|---|---|
| `module-06-1.png` | Spec tab + Default OAS Ruleset |
| `module-06-2.png` | Custom ruleset upload / Custom Ruleset |
| `module-06-3.png` | Lint warning and error list |
| `module-06-4.png` | Clean lint (or OAS-only leftovers) after fixes |
