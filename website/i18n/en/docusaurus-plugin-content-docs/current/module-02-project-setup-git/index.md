---
title: "Project Setup & Git Integration"
---

Academy code: `KDLL-232`

## Purpose

Start the workshop `accounts-service`, create an Insomnia Git Sync project and API Collection, and set a `base_url` environment variable.

## Prerequisites

- Module 01 complete (Insomnia **13.5.0**)
- Docker and Docker Compose
- Git
- A local clone of this workshop repository

## Lab

Path: `labs/accounts-service`

Image: `kongcx/accounts-service:1.0.1` · host port **8081**

## Steps

### 1. Start the service

1. Open a terminal at the workshop repository root.
2. Start Accounts:

```bash
cd labs/accounts-service
docker compose up -d
```

`make docker-compose-up` works as well.

3. Confirm the container is running (`docker compose ps`).

```text
# Optional: example compose up output
[+] Running 1/1
 ✔ Container accounts  Started
```

![Module 02 compose up terminal](/img/module-02/module-02-1.png)

### 2. Verify with curl

Check health and the account list:

```bash
curl -sS http://localhost:8081/health
curl -sS http://localhost:8081/accounts
```

- `/health` returns `"Accounts API is running"` (or equivalent).
- `/accounts` returns a JSON array of accounts (often `[]` at first).

If either call is refused, confirm Compose is up and port **8081** is free.

### 3. Create a Git Sync project

Version workshop assets with Git. In Insomnia 13.5, **Open local folder** attaches an already-cloned repo as a project.

1. Under **PROJECTS** in the left pane, click **+**.
2. **Project name**: e.g. `kong-insomnia-dev-workshop` (or your team naming).
3. **Type**: select **Git Sync**.
4. Choose **Open local folder** and pick the workshop repository root (top of this clone).
5. If Insomnia content already exists, follow the import prompt; otherwise start empty.
6. For credentials, use **Preferences → Credentials** or system Git / Git Credential Manager. Insomnia 13.5 can complete GCM sign-in inside the app.

**Clone from remote** (GitHub / GitLab / Git URI) is available when you do not have a local clone yet. For this workshop, **Open local folder** is the simplest path.

![Module 02 create project (Git Sync)](/img/module-02/module-02-2.png)

![Module 02 Git connect / Open local folder](/img/module-02/module-02-3.png)

### 4. Create an API Collection

1. In the project, choose **Create → API Collection**.
2. Name it `accounts-service`.
3. Open the collection; you now have **Spec**, the request tree, **Tests**, and **Environments**.

### 5. Role of the `.insomnia` folder

With Git Sync, Insomnia writes project resources (collections, environments, specs, and so on) as YAML in the repository, typically under **`.insomnia`** (or an equivalent Insomnia YAML layout).

- Teammates clone the same repo and each open a Git Sync project against it.
- Module 07 **Inso CLI** operates on these local YAML files (`lint` / `run`). Work done in the UI still lands in Git as files.
- Committing is optional right now. When you see changes, use the branch control at the bottom of the left pane for **Commit** / **Push**.

### 6. Set `base_url` on the Base environment

1. Open **Environments** on the `accounts-service` collection.
2. Edit the **Base environment** (default environment).
3. Add `base_url` with value `http://localhost:8081`.
4. Later request URLs use the environment template, e.g. `{{ _.base_url }}/accounts` (match the exact template syntax shown in the UI help).

Confidential (masked) variables are available for secrets. Keep `base_url` as a normal public variable.

![Module 02 environment editor](/img/module-02/module-02-4.png)

## Verification

- [ ] `curl http://localhost:8081/health` and `/accounts` succeed.
- [ ] The Git Sync project points at the local workshop repository.
- [ ] The API Collection is named `accounts-service`.
- [ ] Base environment has `base_url=http://localhost:8081`.
- [ ] (Optional) You can stage/commit Insomnia YAML from the Git panel.
