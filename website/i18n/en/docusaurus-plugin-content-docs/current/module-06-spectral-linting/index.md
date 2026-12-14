---
title: "Custom Linting with Spectral"
---

Academy code: `KDLL-236`

## Purpose

Use Spectral to express organizational API standards (for example, no `DELETE` endpoints) as a `.spectral.yaml` custom ruleset, apply it in Insomnia to detect and fix violations, then practice Semantic Versioning for a breaking change (`1.1.0` → `2.0.0`) and merging via Git.

## Prerequisites

- Module 05 complete: `feature/add-test-scripts-and-delete-endpoint` has version `1.1.0` and the `DELETE` endpoint committed
- Insomnia **13.5.0**
- Local clone of the workshop repository (uses `resources/module-06/.spectral.yaml`)

## Spectral custom linting overview

- **Spectral** is a rules engine for OpenAPI, JSON Schema, and AsyncAPI specs. It automatically finds style, structure, and consistency issues.
- Insomnia ships a built-in **Default OAS Ruleset** for OpenAPI.
- A custom ruleset (`.spectral.yaml`) lets you control rules for your standards:
  - **Add**: new rules (for example, every parameter must have a `description`)
  - **Replace**: override defaults (for example, change the `operationId` naming pattern)
  - **Remove**: disable a default rule (`severity: off`)

### Rule-edit reference examples (do not add these to the project)

Disable a default rule:

```yaml
extends: spectral:oas
rules:
  info-contact: off
```

Add a custom rule (require parameter descriptions):

```yaml
rules:
  parameter-description:
    severity: error
    given: "$.paths[*][*].parameters[*]"
    then: {field: description, function: truthy}
```

> These two snippets are syntax references only. The hands-on steps use the `no-delete-accounts` rule in Step 3 below.

## Steps

### 1. Create a feature branch (`feature/custom-spectral-rules`)

Branch from the Module 05 branch `feature/add-test-scripts-and-delete-endpoint` (which includes `1.1.0` + `DELETE`).

1. Open the Insomnia bottom-left **Git(Sync)** menu and choose **Branches**.
2. Enter `feature/custom-spectral-rules` as the **New branch name**.
3. Click **+ Create** to switch to the new branch.

![Create a new branch from feature/add-test-scripts-and-delete-endpoint](/img/module-06/module-06-1.png)

### 2. Bump the Spec version (`1.1.0` → `2.0.0`)

This module removes the existing `DELETE` feature. Removing a feature is a **Breaking Change**, so bump the Major version.

1. On the **Spec** tab, change `info.version` from `1.1.0` to `2.0.0`.

```yaml
info:
  title: Accounts API
  version: 2.0.0
```

2. Commit and push the version change from the bottom-left **Git(Sync)** menu.

![Update Spec version](/img/module-06/module-06-2.png)

### 3. Review and upload `.spectral.yaml`

Open the workshop file `resources/module-06/.spectral.yaml`, then load it into the Insomnia Spec editor.

1. Open `resources/module-06/.spectral.yaml` and confirm the custom rule `no-delete-accounts` is defined:

```yaml
extends: spectral:oas

rules:
  no-delete-accounts:
    description: DELETE operations on accounts are not permitted
    severity: error
    given: "$.paths[*].delete"
    then:
      function: falsy
```

2. In Insomnia, open the `accounts-service` **Spec** tab.
3. Click the **Upload** icon next to **Default OAS Ruleset** at the bottom left of the Spec editor and select `resources/module-06/.spectral.yaml`.
   - If the macOS file picker hides dotfiles (`.spectral.yaml`), press `Cmd + Shift + .` to show them.
4. The uploaded file is stored at the Git repository root and can be reused when linting other specs.

![OAS Ruleset Upload](/img/module-06/module-06-3-1.png)

![Custom lint result](/img/module-06/module-06-3-2.png)

### 4. Confirm the rule and inspect `.spectral.yaml`

After upload, Insomnia re-lints the OpenAPI document with the custom ruleset.

1. In the bottom lint panel, confirm **Custom Ruleset** and this error:
   - `no-delete-accounts: DELETE operations on accounts are not permitted`
2. Click the line number (`Ln ...`) in the error to highlight the offending `delete:` block in the Spec editor.
3. Hover **Custom Ruleset** at the bottom to see the full local path of `.spectral.yaml`, or click the link to open the file in a dialog.

![Checking the custom lint](/img/module-06/module-06-4.png)

### 5. Fix the lint issue (Compliance Fix)

Remove the `DELETE` request and Spec definition so the ruleset passes.

1. On the **Collection** tab, delete the `Delete an account` request.
2. On the **Spec** tab, remove the `delete` operation under `/accounts/{account_id}`.
3. Confirm the bottom lint panel shows **No lint problems**.

![Solve the lint error](/img/module-06/module-06-5.png)

### 6. Commit with context and merge into `main`

#### 6-1. Commit and push (Insomnia UI)

1. Open the Insomnia bottom-left **Git(Sync)** menu and choose **Commit**.
2. Confirm the change list includes `.spectral.yaml`, the updated OpenAPI Spec, and the deleted `Delete an account` request, then Stage them all (click `+` under Unstaged changes to move them to Staged changes).
3. Enter this **Commit Message**:
   - `feat!: remove DELETE /accounts/{account_id} to meet API compliance`
   - The `!` after the type marks a **Breaking Change** (Conventional Commits).
4. Click **Commit and push** to update the remote `feature/custom-spectral-rules` branch.

![move to commit](/img/module-06/module-06-6-1.png)

![commit and push](/img/module-06/module-06-6-2.png)

#### 6-2. Merge into `main`

1. Open **Git(Sync)** → **Branches**.
2. Click **Checkout** on `main`.
   - If `main` still has uncommitted changes, open **Commit** and **Discard** them (back-arrow icon beside each file).
3. Back in **Branches**, click **Merge** on `feature/custom-spectral-rules`.
4. After the merge, click **Git(Sync)** → **Push** to update remote `main`.

![merge](/img/module-06/module-06-6-3.png)

![push](/img/module-06/module-06-6-4.png)

## Verification

- Worked on `feature/custom-spectral-rules` and updated `info.version` to `2.0.0`
- Reviewed `resources/module-06/.spectral.yaml` and uploaded it so **Custom Ruleset** applies in the Spec editor
- Confirmed the `no-delete-accounts` lint error and cleared it by removing the `Delete an account` request and `delete` operation
- Pushed with a `feat!:` commit message and merged into `main`
