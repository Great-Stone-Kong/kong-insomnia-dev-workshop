---
title: "Inso CLI CI/CD 테스트"
---

Academy 코드: `KDLL-237`

## 목적

Insomnia의 명령줄 도구 **Inso CLI**를 설치하고, `inso lint spec`과 `inso run collection`으로 OpenAPI 명세 린트와 컬렉션 테스트를 터미널에서 실행합니다. 이어서 같은 검증을 **GitHub Actions** 워크플로로 만들어 Pull Request마다 자동으로 실행되도록 구성합니다.

## 사전 조건

- Module 06 완료: `main` 브랜치에 `2.0.0` 버전 Spec, `DELETE` 제거, `.spectral.yaml`이 병합되고 Push된 상태
  - Insomnia에서 `main` 브랜치로 전환한 뒤 **Git(Sync)** 메뉴 → **Pull**로 최신 상태인지 확인합니다.
- Insomnia **13.5.0**
- `accounts-service`가 `http://localhost:8081`에서 기동 중
  - 브라우저에서 `http://localhost:8081/health`를 열어 `"Accounts API is running"`이 보이면 정상입니다.
  - 응답이 없으면 `labs/accounts-service` 폴더에서 `docker compose up -d`를 실행합니다.
- 본인 GitHub 실습 저장소 (Module 02에서 Insomnia에 연결한 저장소)
- 터미널: macOS/Linux는 Terminal, Windows는 PowerShell (Windows에서 Git Bash를 쓰면 macOS/Linux 명령을 그대로 쓸 수 있습니다.)

## Inso CLI 개요

- **Inso CLI**는 Insomnia 데스크톱 앱의 명령줄 동반 도구이며, Insomnia와 같은 핵심 라이브러리를 사용합니다.
- 할 수 있는 일: OpenAPI 명세 린트, 컬렉션·테스트 실행, 컬렉션·명세 내보내기
- 주요 사용 사례: API 품질과 일관성을 소프트웨어 전달 단계마다 강제하는 것이며, CI/CD 파이프라인에 그대로 넣을 수 있습니다.
- 공식 문서: [https://developer.konghq.com/inso-cli/](https://developer.konghq.com/inso-cli/)

| CI/CD에서 얻는 이점 | 설명 |
|---|---|
| 일관된 API 구조 | 규칙을 위반한 명세가 병합되지 않도록 검사 |
| 자동 테스트 | 모든 Pull Request에서 테스트 스위트 실행 |
| 파이프라인 통합 | GitHub Actions, GitLab CI, Jenkins 등과 연동 |

일반적인 CI 워크플로는 **① 브랜치 체크아웃 → ② Inso 설치 → ③ `inso lint spec` → ④ `inso run collection`** 순서입니다. 이 모듈에서는 같은 순서를 먼저 터미널에서 직접 실행해 보고(1~4단계), GitHub Actions로 자동화합니다(5~6단계).

## 실습 단계

### 1. Inso CLI 설치

공식 안내([Install Inso CLI](https://developer.konghq.com/inso-cli/))에 따라 사용하는 OS에 맞는 방법 **하나만** 선택합니다. 이 워크숍은 Insomnia와 같은 **13.5.0**을 기준으로 합니다.

> Inso CLI는 Node.js 없이 동작하는 단일 실행 파일입니다. 공식 안내에 없는 `npm install` 방식은 사용하지 않습니다.

#### macOS

Homebrew로 설치합니다.

```bash
brew install inso
inso --version
```

Homebrew를 쓰지 않으면 [macOS zip](https://updates.insomnia.rest/downloads/mac/latest?app=com.insomnia.inso&channel=stable)을 내려받아 압축을 풀고 확인합니다.

```bash
./inso --version
```

#### Windows

1. [Windows zip](https://updates.insomnia.rest/downloads/windows/latest?app=com.insomnia.inso&channel=stable)을 내려받아 압축을 풉니다. (특정 버전은 [Insomnia Releases](https://github.com/Kong/insomnia/releases/tag/core%4013.5.0)의 `inso-windows-13.5.0.zip`)
2. 압축 안의 `inso.exe`를 `C:\inso` 폴더에 복사합니다.
3. PowerShell에서 실행해 확인합니다.

```powershell
C:\inso\inso.exe --version
```

4. (권장) 어느 폴더에서든 `inso`만 입력해 실행하려면 PATH에 추가합니다. 실행 후 **PowerShell 창을 닫고 다시 엽니다.**

```powershell
$userPath = [Environment]::GetEnvironmentVariable("Path", "User")
[Environment]::SetEnvironmentVariable("Path", "$userPath;C:\inso", "User")
```

> PATH를 추가하지 않았다면 이후 단계의 `inso`를 `C:\inso\inso.exe`로 바꿔 실행합니다.

#### Linux

[Linux tar](https://updates.insomnia.rest/downloads/linux/latest?app=com.insomnia.inso&channel=stable)를 내려받아 압축을 풀고 실행 경로에 둡니다. 아래 명령은 13.5.0 버전을 지정합니다. (Linux는 x64용만 제공됩니다.)

```bash
INSO_VERSION=13.5.0
curl -fsSL -o inso.tar.xz "https://github.com/Kong/insomnia/releases/download/core%40${INSO_VERSION}/inso-linux-x64-${INSO_VERSION}.tar.xz"
tar -xf inso.tar.xz
chmod +x inso
sudo mv inso /usr/local/bin/inso
inso --version
```

#### Docker (선택)

설치 없이 컨테이너로 실행할 수도 있습니다. 명세 린트처럼 파일만 읽는 작업에 적합합니다.

```bash
docker pull kong/inso:13.5.0
```

Git 저장소 루트를 컨테이너의 `/var/temp`에 마운트해 실행합니다. (저장소 루트에서 실행하며, 예시는 3단계의 린트 명령입니다. `<SPEC_ID>`는 2단계에서 확인한 값입니다.)

```bash
docker run --rm -v "$(pwd):/var/temp" kong/inso:13.5.0 lint spec -w /var/temp/labs/accounts-service/api/accounts-service.yaml <SPEC_ID> --ruleset /var/temp/.spectral.yaml
```

> 컨테이너 안의 `localhost`는 내 PC가 아니라 컨테이너 자신입니다. 4단계의 컬렉션 실행(`localhost:8081`)은 별도 네트워크 설정이 필요하므로, 이 워크숍에서는 위의 설치 방식을 권장합니다.

설치가 끝나면 버전을 확인합니다. `13.5.0`(또는 `13.5.x`)이 출력되면 정상입니다.

```bash
inso --version
```

### 2. 작업 폴더와 식별자(ID) 확인

Inso 명령에서 작업 디렉터리를 지정하지 않으면, 로컬 Insomnia 앱 디렉터리의 파일 중 하나를 **대화형으로 선택**하라는 프롬프트가 나타납니다. CI에는 답해줄 사람이 없으므로 **파일 경로(`-w`), 대상 ID, 환경 이름을 명시**해야 합니다.

#### 2-1. 터미널을 Insomnia Git 폴더에서 열기

1. Insomnia 좌측 하단 **Git(Sync)** 메뉴 → **Open folder**를 클릭하면 Insomnia가 내려받은 Git 저장소 폴더(저장소 루트)가 열립니다. 여기에 Module 06에서 올린 `.spectral.yaml`(출처: 워크숍 저장소 `resources/module-06/.spectral.yaml`)과 `labs/` 폴더가 있고, 명세와 컬렉션을 담은 `accounts-service.yaml`은 `labs/accounts-service/api/` 안에 있습니다.
2. 이 폴더를 작업 위치로 하는 터미널을 엽니다.
   - **macOS**: Terminal에서 `cd `(뒤에 공백)를 입력하고 폴더를 터미널 창으로 드래그한 뒤 Enter
   - **Windows**: 파일 탐색기 주소창에 `powershell`을 입력하고 Enter
   - **Linux**: 파일 관리자에서 폴더 우클릭 → **Open in Terminal**
3. 저장소 루트에 Module 06에서 올린 `.spectral.yaml`이 있는지 확인합니다. (`ls -a` 또는 Windows는 `dir -Force`)
   - 폴더 이름은 `git_<저장소 이름>_<임의 ID>` 형식입니다.
4. 명세 파일이 있는 `labs/accounts-service/api` 폴더로 이동합니다. **이 모듈의 명령은 모두 이 폴더에서 실행합니다.**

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

- `accounts-service.yaml`: Insomnia Git Sync가 저장한 명세·컬렉션 파일입니다. 이 모듈에서 사용합니다.
- `.spectral.yml`, `openapi.yaml`: 템플릿에 포함된 샘플 파일이며 이 모듈에서는 쓰지 않습니다.
- 규칙 파일은 이 폴더가 아니라 **저장소 루트의 `.spectral.yaml`**입니다. Module 06에서 `resources/module-06/.spectral.yaml`을 업로드하면 Insomnia가 루트에 같은 이름으로 두고, 3단계·CI에서는 그 루트 파일을 `--ruleset`으로 지정합니다.

![Open folder](/img/module-07/module-07-1-1.png)

![file list check (macOs)](/img/module-07/module-07-1-2.png)



#### 2-2. YAML 안의 식별자 확인

Spec, Collection, Environment는 YAML 안에 임베드된 **고유 ID(UID)** 로 식별됩니다. `accounts-service.yaml`을 텍스트 편집기(vi, cat, notepad 등)에서 열어 아래 항목을 찾아봅니다. (ID 값은 사람마다 다릅니다.)

| 대상 | ID 접두사 | YAML 위치 | Inso에서의 사용 |
|---|---|---|---|
| Collection | `wrk_` | 파일 상단 `meta.id` | `inso run collection`의 식별자 |
| Request | `req_` | 각 요청의 `meta.id` | `-i`로 요청 하나만 실행 |
| Environment | `env_` | `environments`(Base Environment는 항상 포함)와 `subEnvironments` | `--env`에 이름 또는 ID 지정 |
| API Spec | `spc_` | 파일 맨 아래 `spec.meta.id` | `inso lint spec`, `inso export spec`의 식별자 |

```yaml
type: spec.insomnia.rest/5.0
schema_version: "5.1"
name: accounts-service
meta:
  id: wrk_abc954f62efb4f69b505dbb19bf859a1      # Collection ID
# ...
environments:
  name: Base Environment                          # 항상 포함되는 기본 환경
  subEnvironments:
    - name: OpenAPI env localhost:8081            # --env 에 쓰는 환경 이름
      meta:
        id: env_e61fc0a757f54bd8a56e69dd39ef677e  # Sub-Environment ID
# ...
spec:
  # ...
  meta:
    id: spc_ce35e443fdc54240a4a72e1e34cb29fa      # API Spec ID
```

#### 2-3. ID를 변수에 담기

매번 ID를 복사하지 않도록 파일에서 읽어 변수에 저장합니다. 이후 단계는 이 터미널 창에서 이어서 진행합니다.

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

`spc_...`와 `wrk_...` 두 값이 출력되면 성공입니다.

### 3. 명세 린트 (`inso lint spec`)

OpenAPI 문서를 Module 06의 Spectral 규칙으로 검사합니다. 아래 명령은 macOS/Linux와 Windows PowerShell에서 동일합니다.

```bash
inso lint spec -w accounts-service.yaml $INSO_SPEC_ID --ruleset ../../../.spectral.yaml
```

기대 출력:

```text
No linting errors or warnings.
```

| 옵션 | 의미 |
|---|---|
| `-w`, `--workingDir` | Insomnia 데이터 위치. 여기서는 Git Sync가 만든 YAML 파일 |
| `$INSO_SPEC_ID` | 린트할 API Spec의 ID (2단계에서 저장) |
| `--ruleset`, `-r` | 사용할 Spectral 규칙 파일. 경로는 현재 폴더가 아니라 **명세 파일이 있는 폴더 기준**입니다. 규칙 파일은 저장소 루트에 있으므로 `labs/accounts-service/api`에서 세 단계 위(`../../../`)입니다. |

> **`--ruleset`을 꼭 지정합니다.** Insomnia 앱은 저장소 루트의 `.spectral.yaml`을 자동으로 사용하지만, Inso CLI는 이 파일을 **자동으로 찾지 않습니다.** 옵션을 빼면 기본 OAS 규칙만 적용되어 `no-delete-accounts` 같은 Module 06의 커스텀 규칙 위반이 조용히 통과됩니다.

### 4. 컬렉션 테스트 실행 (`inso run collection`)

컬렉션의 요청을 실행하고 Module 05에서 작성한 After-response 테스트 결과를 터미널에서 확인합니다.

> **요청 순서 확인:** Inso는 Insomnia **Collection 탭에 보이는 순서(위 → 아래)** 대로 요청을 실행합니다. `Credit an Account`, `Debit an Account`, `Retrieve a single account`는 `Create a new account`가 저장한 `accountId`가 필요하므로 **`Create a new account`가 그보다 위에 있어야** 합니다. 아니라면 Collection 탭에서 요청을 드래그해 순서를 바꾼 뒤 커밋·Push합니다.

#### 4-1. 요청 하나만 실행

`Create a new account` 요청 하나만 실행합니다.

**macOS / Linux / Git Bash**

```bash
INSO_REQ_ID=$(awk -v name="Create a new account" '$0 ~ "name: " name {f=1}f && /id:/ {print $2; exit}' accounts-service.yaml)
inso run collection -w accounts-service.yaml $INSO_WORK_ID --env "OpenAPI env localhost:8081" -i $INSO_REQ_ID
```

**Windows PowerShell** (요청 ID 대신 이름 패턴 `-t`를 사용합니다. 모든 OS에서 동작합니다.)

```powershell
inso run collection -w accounts-service.yaml $INSO_WORK_ID --env "OpenAPI env localhost:8081" -t "Create a new account"
```

기대 출력 (앞쪽에 `[plugin]`, `[network]` 로그가 함께 출력될 수 있습니다):

```text
Test results:
✅ create returns 201
✅ Account has expected properties

Test: 2 passed, 2 total

Test Requests: 1 passed, 1 total
Tests:         2 passed, 2 total
```

> 요청 이름과 환경 이름은 Insomnia와 **대소문자까지 정확히** 같아야 합니다. 다르면 `No environment identified; cannot run requests without a valid environment.` 같은 오류가 납니다.

#### 4-2. 전체 요청 실행

```bash
inso run collection -w accounts-service.yaml $INSO_WORK_ID --env "OpenAPI env localhost:8081"
```

6개 요청이 모두 테스트를 통과해야 합니다. (Module 06에서 `Delete an account`는 제거한 상태입니다.)

- Create a new account, List all accounts, Health Check
- Credit an Account, Debit an Account, Retrieve a single account

```text
Test Requests: 6 passed, 6 total
Tests:         12 passed, 12 total
```

> 요청은 6개인데 테스트가 10개면 `Retrieve a single account`에 After-response 스크립트가 없는 경우가 많습니다. Module 05 3-6 스크립트를 넣은 뒤 다시 실행합니다.

테스트가 하나라도 실패하면 종료 코드가 `1`이 되며, 이것이 CI에서 단계를 실패시키는 기준입니다.

### 5. GitHub Actions 워크플로 만들기 (GitHub 웹 화면)

터미널에서 한 작업을 Pull Request마다 자동 실행하도록 **워크플로 파일**을 만듭니다. 워크플로 파일은 저장소의 `.github/workflows/` 폴더에 있어야 하며, Insomnia가 관리하는 파일이 아니므로 Git 명령 없이 **GitHub 웹 편집기**에서 바로 작성합니다.

#### 5-1. 파일 위치 확인

GitHub의 본인 실습 저장소(`main` 브랜치)를 열어 `labs/accounts-service/api/accounts-service.yaml`과 저장소 루트의 `.spectral.yaml`이 있는지 확인합니다. 파일 위치가 다르다면 아래 YAML 맨 위의 `paths`와 `env` 값 4곳을 해당 경로로 바꿉니다.

#### 5-2. 새 파일 만들기

1. Github 저장소 화면에서 **Add file** → **Create new file**을 클릭합니다.
2. 파일 이름 칸에 `.github/workflows/api-validation.yml`을 입력합니다. `/`를 입력하면 폴더가 자동으로 만들어집니다.
3. 편집기에 아래 내용을 그대로 붙여 넣습니다.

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
          # 컨테이너가 Listen만 되고 앱이 뜨기 전이면 curl 56(Connection reset)이 납니다.
          # --retry-connrefused는 그 경우를 재시도하지 않으므로 루프로 대기합니다.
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

워크플로의 동작은 다음과 같습니다.

| 단계 | 하는 일 |
|---|---|
| 트리거 | `labs/accounts-service/api/accounts-service.yaml`, `.spectral.yaml`, 워크플로 파일을 바꾸는 PR이 열리면 실행합니다. Actions 탭에서 수동 실행(`workflow_dispatch`)도 가능합니다. |
| Install Inso CLI | 러너(ubuntu)에 Inso `13.5.0` Linux 바이너리를 내려받아 설치합니다. |
| Lint OpenAPI spec | 3단계와 같은 린트입니다. `--ci`로 프롬프트를 끄고, 규칙 위반이 있으면 여기서 실패합니다. |
| Start accounts-service | 러너에는 서비스가 없으므로 `docker compose`로 기동하고 `/health`가 응답할 때까지 기다립니다. 이 단계가 없으면 `Couldn't connect to server`로 테스트가 실패합니다. |
| Run collection and tests | 4-2단계와 같은 컬렉션 실행입니다. 테스트가 실패하면 종료 코드 `1`로 실패합니다. |

![github create new file](/img/module-07/module-07-2-1.png)

![github workflows file](/img/module-07/module-07-2-2.png)



#### 5-3. 커밋하고 Pull Request 만들기

1. 페이지 우측 상단의 **Commit changes...** 를 클릭합니다.
2. Commit message에 `ci: add API validation workflow`를 입력합니다.
3. **Create a new branch for this commit and start a pull request**를 선택하고 브랜치 이름을 `feature/inso-ci`로 입력합니다.
4. **Propose changes**를 클릭한 뒤, 이어지는 **Open a pull request** 화면에서 **Create pull request**를 클릭합니다.

![Commit changes](/img/module-07/module-07-3-1.png)

![Create pull request](/img/module-07/module-07-3-2.png)

### 6. Pull Request에서 실행 결과 확인

1. 만들어진 PR 화면 하단에서 **API Validation / validate** 체크가 실행되는 것을 확인합니다. (몇 초 뒤 시작됩니다.)
2. 모든 단계가 끝나 **All checks have passed**(✅)가 되면 **Details**를 클릭해 실행 로그를 엽니다.
3. 각 단계를 펼쳐 터미널에서 본 결과와 같은지 확인합니다.
   - `Install Inso CLI`: `13.5.0`
   - `Lint OpenAPI spec`: `No linting errors or warnings.`
   - `Run collection and tests`: `Test Requests: 6 passed, 6 total` / `Tests: 12 passed, 12 total`
4. **Merge pull request** → **Confirm merge**로 `main`에 병합합니다.
   - 병합 직후 Actions 탭에 템플릿에 포함된 `Deploy GitHub Pages`가 함께 실행될 수 있습니다. 이 실습과는 무관합니다.
5. Insomnia에서 `main` 브랜치인지 확인하고 **Git(Sync)** 메뉴 → **Pull**로 병합된 최신 상태를 가져옵니다.

> 체크가 나타나지 않으면 저장소 **Actions** 탭이 활성화되어 있는지, PR이 `paths`에 적은 파일(워크플로 파일 포함)을 바꾸고 있는지 확인합니다.

### 7. (선택) 규칙 위반이 CI에서 잡히는지 확인

Module 06에서 금지한 `DELETE`를 다시 추가한 PR을 만들어 CI가 실패하는 것을 확인합니다.

1. Insomnia **Git(Sync)** 메뉴 → **Branches**에서 `feature/ci-fail-demo` 브랜치를 만듭니다.
2. **Spec** 탭의 `/accounts/{account_id}` 아래 `get` 다음에 `delete` operation을 다시 추가합니다. 하단 린트 패널에 `no-delete-accounts` 에러가 표시되는지 확인합니다.

```yaml
    delete:
      tags:
        - accounts
      operationId: deleteAccount
      summary: Delete an account
      description: Permanently removes the specified account. Cannot be undone.
      parameters:
        - $ref: "#/components/parameters/AccountId"
      responses:
        "204":
          description: Account successfully deleted
```

3. **Git(Sync)** 메뉴 → **Commit**에서 변경 사항을 스테이징하고 `test: re-add DELETE to verify CI gate` 메시지로 **Commit and push**합니다.
4. GitHub 저장소 화면에 나타나는 **Compare & pull request**를 클릭해 PR을 만듭니다.
5. **API Validation** 체크가 실패(❌)하는지 확인하고 **Details**를 엽니다. `Lint OpenAPI spec` 단계에서 아래 오류가 보이고, 이후 단계는 실행되지 않습니다.

```text
Error - no-delete-accounts - DELETE operations on accounts are not permitted
```

6. 확인이 끝나면 **Close pull request**로 닫습니다. (병합하지 않습니다.) Insomnia에서는 **Branches**에서 `main`을 **Checkout**합니다.

> 체크 실패가 병합을 실제로 막게 하려면 저장소 **Settings**의 branch protection(또는 Rulesets)에서 **Require status checks to pass**를 켭니다.

### 8. (선택) 명세 내보내기 (`inso export spec`)

Inso CLI로 Insomnia 메타데이터를 제외한 순수 OpenAPI 명세를 꺼내 다른 도구에서 사용할 수 있습니다. 2단계에서 저장한 `$INSO_SPEC_ID`를 사용합니다.

```bash
# 화면(표준 출력)으로 출력
inso export spec -w accounts-service.yaml $INSO_SPEC_ID
```

파일로 저장합니다. (저장소 폴더 밖에 저장해 Insomnia의 변경 사항에 섞이지 않게 합니다.)

```bash
# macOS / Linux / Git Bash
inso export spec -w accounts-service.yaml $INSO_SPEC_ID -o /tmp/accounts-service.yaml
```

```powershell
# Windows PowerShell
inso export spec -w accounts-service.yaml $INSO_SPEC_ID -o "$env:TEMP\accounts-service.yaml"
```

## 자주 겪는 문제

| 증상 | 원인과 해결 |
|---|---|
| `inso: command not found` / 용어가 인식되지 않습니다 | PATH 미설정입니다. 새 터미널을 열거나 Windows는 `C:\inso\inso.exe`로 실행합니다. |
| `Specification content not found using API spec id: "undefined"` | `$INSO_SPEC_ID`가 비어 있습니다. 2-3단계를 같은 터미널 창에서 다시 실행하고 `accounts-service.yaml`이 있는 폴더인지 확인합니다. |
| `No environment identified; cannot run requests ...` | `--env` 이름이 Insomnia와 대소문자까지 다릅니다. |
| Credit/Debit/Retrieve가 `404`로 실패 | `Create a new account`가 더 아래에 있습니다. 4단계의 요청 순서를 확인합니다. |
| `Couldn't connect to server` | `accounts-service`가 꺼져 있습니다. `docker compose up -d`로 기동합니다. (CI에서는 `Start accounts-service` 단계 확인) |
| CI `Start accounts-service`에서 `curl: (56) Recv failure: Connection reset by peer` | 컨테이너는 떴지만 앱이 준비되기 전에 health를 친 경우입니다. 워크플로의 health 대기를 `--retry-connrefused` 한 줄이 아니라 **재시도 루프**로 바꿉니다. |
| 린트는 통과하는데 `DELETE`가 남아 있음 | `--ruleset`을 빠뜨렸습니다. |
| `ENOENT: no such file or directory, open '.../.spectral.yaml'` | `--ruleset` 경로가 틀렸습니다. 경로는 명세 파일이 있는 폴더 기준이므로 `labs/accounts-service/api`에서는 `../../../.spectral.yaml`입니다. 루트에 `.spectral.yaml`이 있는지(Module 06 병합·Pull 여부)도 확인합니다. |

## 확인

- `inso --version`이 `13.5.x`로 출력됨
- `inso lint spec`이 `--ruleset ../../../.spectral.yaml`과 함께 `No linting errors or warnings.`를 출력함
- `inso run collection`으로 6개 요청, 12개 테스트가 모두 통과함
- GitHub 웹 편집기에서 `.github/workflows/api-validation.yml`을 만들고, PR의 **API Validation** 체크가 통과(✅)함
- (선택) `DELETE`를 다시 추가한 PR에서 `no-delete-accounts` 오류로 체크가 실패(❌)함
