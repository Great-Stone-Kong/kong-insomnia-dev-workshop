---
title: "Project Setup and Git Integration"
---

Academy code: `KDLL-232`

## Purpose

Set up a Git-backed project in Insomnia, connect it to GitHub, practice Git operations, and see how Insomnia stores project metadata.

## Prerequisites

- Module 01 complete (Insomnia **13.5.0**)
- Docker and Docker Compose
- A GitHub account

## Module Objectives

1. Clone and run `accounts-service` locally
2. Open Insomnia and sign in
3. Set up a Git-synced project in Insomnia
4. Explore how metadata is stored
5. Explore Git operations and branch management in the Insomnia app

## Lab

Path: `labs/accounts-service`  
Image: `kongcx/accounts-service:1.0.1` · host port **8081**

Template repository: [Great-Stone-Kong/kong-insomnia-dev-workshop](https://github.com/Great-Stone-Kong/kong-insomnia-dev-workshop)

## Steps

### 1. Create your repository from the template

Do not push to the shared upstream. Create your own repo from the template.

1. Open https://github.com/Great-Stone-Kong/kong-insomnia-dev-workshop
2. Click **Use this template** → **Create a new repository**
3. Name it e.g. `kong-insomnia-dev-workshop-<your-initials>`
4. Clone your new repository locally

```bash
git clone https://github.com/<you>/kong-insomnia-dev-workshop-<your-initials>.git
cd kong-insomnia-dev-workshop-<your-initials>
```

Operator note: the upstream repo must have **Template repository** enabled in Settings for **Use this template** to appear.

### 2. Start accounts-service with Docker Compose

The Compose file lives under `labs/accounts-service`. Change into that directory (not the repo root) before starting.

```bash
cd labs/accounts-service
docker compose up -d
```

Configuration summary:

```yaml
services:
  accounts-service:
    image: kongcx/accounts-service:1.0.1
    ports:
      - "8081:8081"
```

Verify:

```bash
docker compose ps
curl -sS http://localhost:8081/health
curl -sS http://localhost:8081/accounts
```

- `/health` returns the Accounts API startup message.
- `/accounts` returns a JSON array. It may be `[]` at first.

![docker compose up in labs/accounts-service](/img/module-02/module-02-1.png)

### 3. Open Insomnia and sign in

1. Open Insomnia
2. Sign in with **Continue with Email** (or Google / GitHub / SSO). Email creates an account if you do not have one
3. After browser auth, Insomnia returns to the app

![Insomnia sign-in](/img/module-02/module-02-2-1.png)

![Insomnia email confirmation](/img/module-02/module-02-2-2.png)

![Insomnia after sign-in](/img/module-02/module-02-2-3.png)

### 4. Add your GitHub account to Insomnia

1. Open **Preferences** from the menu bar
2. Open the **Credentials** tab
3. Under Git Credentials, **+ Add Credential** → **Github**
4. Click **Authenticate with Github App** and authorize in the browser
5. If the app does not refresh, paste the token from the browser into the dialog

Confirm the GitHub App can access your workshop repository.

![Add GitHub credential](/img/module-02/module-02-3-1.png)

![Authorize GitHub App](/img/module-02/module-02-3-2.png)

![Insomnia after GitHub App link](/img/module-02/module-02-3-3.png)

### 5. Add a Git-backed project

1. Click **+ New Project** under PROJECTS
2. **Project name** e.g. `kong-insomnia-dev-workshop-<your-initials>`
3. Set **Type** to **Git Sync**
4. Under **Authorized as**, select the linked GitHub account
5. Choose repository `kong-insomnia-dev-workshop-<your-initials>`
6. Click **Scan for files**. If none are found, click **Create Blank Project**
7. Confirm the **Git sync** icon next to the project

Alternatively use **Open local folder** on the same clone. The default workshop path matches Academy: connect the **GitHub remote**.

![Create Git Sync project](/img/module-02/module-02-4-1.png)

![Confirm Git Sync project](/img/module-02/module-02-4-2.png)

![Git Sync project indicator](/img/module-02/module-02-4-3.png)

### 6. How Insomnia stores project metadata

In Insomnia **v11+** (this workshop uses **13.5.0**):

- Metadata is **embedded** in OpenAPI / collection YAML files
- There is no separate root-only **`.insomnia`** directory model from older versions
- Sync and collaboration are simpler, and **multiple OAS or collection files** can live in one Git repo (this monorepo)

After you create Specs and collections in later modules, those YAML files show up in Git.

### 7. Git operations in Insomnia

Open the Sync menu from the branch label (e.g. `main`) at the bottom left.

| Action | Role |
|---|---|
| **Open folder** | Open the local repo in the OS file manager |
| **Branches** | Create and switch branches |
| **Commit** | Commit locally |
| **Push** / **Pull** | Sync with remote |
| **History** | Commit history |
| **Fetch** | Refresh remote refs |
| **Merge** | Merge and resolve conflicts (where the UI supports it) |

Recommended flow:

- Work on feature branches; use pull requests for review
- **Commit** → inspect diffs, stage, message → **Push**
- **Pull** collaborator changes
- (Optional) Connect an LLM to suggest commit messages from changed files
  - Preferences > AI settings

![Git Sync menu](/img/module-02/module-02-5.png)

Additional operations:

| Action | How | Note |
|---|---|---|
| Disconnect | Preferences → Credentials → remove linked account | |
| Rename Project | Right-click project or `...` → Settings | **Local only**, not synced to Git |
| Delete Project | Right-click or `...` → Delete Project | **Does not** delete the remote GitHub repo |
| Delete file | Right-click file or `...` → Delete | **Does** delete remote file after commit/push |

### 8. Prepare a feature branch for Module 03

Before designing the API spec:

1. Sync menu → **Branches**
2. New branch name: `feature/api-spec-design`
3. **Create** — Insomnia switches to the new branch

Feature branches keep changes isolated for review.

![Git Branches menu](/img/module-02/module-02-6-1.png)

![Branch created and switched](/img/module-02/module-02-6-2.png)

![Current branch](/img/module-02/module-02-6-3.png)

## Summary and what is next

You have now:

- Created your repo from the template and run `accounts-service` from `labs/accounts-service`
- Set up a Git-synced Insomnia project
- Learned how metadata is stored in Insomnia v11+
- Explored Git operations and branches in the app

**Next:** [Module 03 Designing an API Specification](/docs/module-03-api-design/)

## Verification

- [ ] Created `kong-insomnia-dev-workshop-<initials>` from the template
- [ ] `cd labs/accounts-service && docker compose up -d` then `/health` and `/accounts` succeed
- [ ] Signed in to Insomnia with GitHub credentials linked
- [ ] Git Sync project points at your GitHub repository
- [ ] Sync menu shows Commit / Push / Pull / Branches
- [ ] (Recommended) Created branch `feature/api-spec-design`
