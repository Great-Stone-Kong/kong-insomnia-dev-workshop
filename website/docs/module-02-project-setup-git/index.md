---
title: "프로젝트 설정과 Git 연동"
---

Academy 코드: `KDLL-232`

## 목적

Git으로 백업되는 Insomnia 프로젝트를 만들고, GitHub 저장소와 연동한 뒤 Git 작업을 수행하며, Insomnia가 프로젝트 메타데이터를 저장하는 방식을 확인합니다.

## 사전 조건

- Module 01 완료 (Insomnia **13.5.0**)
- Docker 및 Docker Compose
- GitHub 계정

## 모듈 목표

1. `accounts-service`를 로컬에서 클론·기동합니다.
2. Insomnia를 열고 로그인합니다.
3. Git Sync 프로젝트를 설정합니다.
4. 메타데이터 저장 방식을 확인합니다.
5. Insomnia 앱 안에서 Git 작업과 브랜치를 다룹니다.

## 랩

경로: `labs/accounts-service`  
이미지: `kongcx/accounts-service:1.0.1` · 호스트 포트 **8081**

기준 템플릿 저장소: [Great-Stone-Kong/kong-insomnia-dev-workshop](https://github.com/Great-Stone-Kong/kong-insomnia-dev-workshop)

## 실습 단계

### 1. 템플릿에서 저장소 생성

실습자는 **공유 원본을 직접 push하지 않고**, Template로 본인 저장소를 만듭니다.

1. https://github.com/Great-Stone-Kong/kong-insomnia-dev-workshop 를 엽니다.
2. 우측의 **Use this template** → **Create a new repository**를 선택합니다.
3. 저장소 이름 예: `kong-insomnia-dev-workshop-<이니셜>` (예: `kong-insomnia-dev-workshop-gs`).
4. 본인 계정(또는 실습용 org)에 생성한 뒤 로컬로 클론합니다.

```bash
git clone https://github.com/<your-org>/kong-insomnia-dev-workshop-<initial>.git
cd kong-insomnia-dev-workshop-<initial>
```

운영자 참고: 원본 저장소 Settings에서 **Template repository**가 켜져 있어야 `Use this template`가 보입니다.

### 2. Docker Compose로 accounts-service 기동

Compose 파일은 `labs/accounts-service`에 있습니다. **저장소 루트가 아니라 이 디렉터리로 이동한 뒤** 기동합니다.

```bash
cd kong-insomnia-dev-workshop-<initial>
cd labs/accounts-service
docker compose up -d
```

구성 요약:

```yaml
services:
  accounts-service:
    image: kongcx/accounts-service:1.0.1
    ports:
      - "8081:8081"
```

기동 확인:

```bash
docker compose ps
curl -sS http://localhost:8081/health
curl -sS http://localhost:8081/accounts
```

- `/health`는 Accounts API 기동 메시지를 반환합니다.
- `/accounts`는 JSON 배열을 반환합니다. 처음에는 `[]`일 수 있습니다.

![docker compose up in labs/accounts-service](/img/module-02/module-02-1.png)

### 3. Insomnia 실행 및 로그인

1. Insomnia를 엽니다.
2. 계정이 없으면 **Continue with Email**(또는 Google / GitHub / SSO)로 가입·로그인합니다.
3. 브라우저 인증 후 앱으로 돌아옵니다.

![Insomnia 로그인](/img/module-02/module-02-2-1.png)

![Insomnia 로그인 이메일 확인](/img/module-02/module-02-2-2.png)

![Insomnia 로그인 후 화면](/img/module-02/module-02-2-3.png)

### 4. GitHub 계정을 Insomnia에 연결

1. 메뉴바의 **Preferences**를 엽니다.
2. **Credentials** 탭을 선택합니다.
3. Git Credentials의 **+ Add Credential** → **Github**을 선택합니다.
4. **Authenticate with Github App**을 누르고 브라우저에서 Insomnia를 승인합니다.
5. 앱이 자동으로 갱신되지 않으면 표시되는 토큰을 대화 상자에 붙여 넣습니다.

GitHub App이 실습용 저장소에 접근할 수 있는지(Repository access)를 확인합니다.

![GitHub Credential 추가](/img/module-02/module-02-3-1.png)

![GitHub 앱 연계](/img/module-02/module-02-3-2.png)

![GitHub 앱 연계 후 Insomnia](/img/module-02/module-02-3-3.png)

### 5. Git Sync 프로젝트 추가

1. 좌측 **PROJECTS**에서 **+ New Project**를 클릭합니다.
2. **Project name** 예: `kong-insomnia-dev-workshop-<이니셜>` (로컬 클론·원격 이름과 맞춥니다).
3. **Type**에서 **Git Sync**를 선택합니다.
4. **Authorized as**에서 위에서 연결한 GitHub 계정을 고릅니다.
5. **Repository**에서 `kong-insomnia-dev-workshop-<이니셜>`을 검색·선택합니다.
6. **Scan for files**를 누릅니다. Insomnia 파일이 없으면 **Create Blank Project**로 빈 프로젝트를 시작합니다.
7. 프로젝트 옆에 **Git sync** 아이콘이 보이는지 확인합니다.

이미 로컬 클론만 쓰고 싶다면 **Open local folder**로 같은 저장소 루트를 열어도 됩니다. 이 워크숍 기본 경로는 Academy와 같이 **GitHub 원격 연결**입니다.

![Git Sync 프로젝트 생성](/img/module-02/module-02-4-1.png)

![Git Sync 프로젝트 확인](/img/module-02/module-02-4-2.png)

![Git Sync 프로젝트 표기](/img/module-02/module-02-4-3.png)

### 6. 프로젝트 메타데이터 저장 방식

Insomnia **v11+**(이 워크숍은 **13.5.0**)에서는 다음이 적용됩니다.

- 메타데이터가 OpenAPI / 컬렉션 YAML에 **임베드**됩니다.
- 예전처럼 저장소 루트에 별도 **`.insomnia` 디렉터리만** 두는 방식이 아닙니다.
- Git 동기화·협업이 단순해지고, **한 Git 저장소에 여러 OAS·컬렉션 파일**을 둘 수 있습니다 (이 워크숍의 monorepo 모델).

파일이 생기면 저장소 안 YAML에서 Insomnia 전용 메타데이터 블록을 볼 수 있습니다. Module 03 이후 Spec·컬렉션을 만들면 변경이 Git에 나타납니다.

### 7. Insomnia에서 Git 작업

왼쪽 하단 브랜치 이름(예: `main`)을 눌러 Sync 메뉴를 엽니다.

| 항목 | 역할 |
|---|---|
| **Open folder** | 로컬 저장소 폴더를 파일 관리자로 엽니다 |
| **Branches** | 브랜치 생성·전환 |
| **Commit** | 로컬 커밋 |
| **Push** / **Pull** | 원격과 동기화 |
| **History** | 커밋 이력 |
| **Fetch** | 원격 갱신 |
| **Merge** | 병합·충돌 해결 (UI에서 지원하는 범위) |

권장:

- 기능 브랜치에서 작업하고, 리뷰가 필요하면 Pull Request를 사용합니다.
- **Commit** → diff 확인·stage → 메시지 입력 → **Push**.
- 협업자 변경은 **Pull**로 가져옵니다.
- (선택) LLM을 연결하면 변경 파일 기준 커밋 메시지를 제안받을 수 있습니다.
  - Preferences > AI settings

![Git Sync 메뉴](/img/module-02/module-02-5.png)

추가 작업:

| 작업 | 방법 | 참고 |
|---|---|---|
| Disconnect | Preferences → Credentials에서 연결 계정 삭제 | |
| Rename Project | 프로젝트 우클릭 또는 `...` → Settings | **로컬만**, Git에 이름 변경이 동기화되지 않음 |
| Delete Project | 프로젝트 우클릭 또는 `...` → Delete Project | **원격 GitHub 저장소는 삭제되지 않음** |
| Delete file | 파일 우클릭 또는 `...` → Delete | 커밋·푸시 시 **원격 파일도 삭제** |

### 8. Module 03용 feature 브랜치

다음 모듈(API Spec 설계) 전에 브랜치를 만듭니다.

1. Sync 메뉴 → **Branches**
2. New branch name: `feature/api-spec-design`
3. **Create** — Insomnia가 해당 브랜치로 전환합니다.

기능 브랜치에서 작업하면 리뷰·격리가 쉬워집니다.

![Git Branch 메뉴](/img/module-02/module-02-6-1.png)

![Git Branch 생성 후 자동 전환](/img/module-02/module-02-6-2.png)

![현재 Branch 확인](/img/module-02/module-02-6-3.png)

## 요약과 다음 단계

이 모듈에서 한 일:

- 템플릿에서 본인 저장소를 만들고 `labs/accounts-service`에서 서비스를 기동했습니다.
- Git Sync 프로젝트를 연결했습니다.
- v11+ 메타데이터 저장 방식을 확인했습니다.
- Insomnia 안에서 Git 작업·브랜치를 살펴봤습니다.

**다음:** [Module 03 API 명세 설계](/docs/module-03-api-design/)

## 확인

- [ ] Template로 `kong-insomnia-dev-workshop-<이니셜>` 저장소를 만들었다.
- [ ] `cd labs/accounts-service && docker compose up -d` 후 `/health`, `/accounts`가 성공한다.
- [ ] Insomnia에 로그인했고 GitHub Credential이 연결되어 있다.
- [ ] Git Sync 프로젝트가 본인 GitHub 저장소를 가리킨다.
- [ ] Sync 메뉴에서 Commit / Push / Pull / Branches를 찾을 수 있다.
- [ ] (권장) `feature/api-spec-design` 브랜치를 만들었다.
