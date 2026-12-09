---
title: "프로젝트 설정과 Git 연동"
---

Academy 코드: `KDLL-232`

## 목적

워크숍 저장소의 `accounts-service`를 기동하고, Insomnia에서 Git Sync 프로젝트와 API Collection을 만든 뒤 `base_url` 환경을 설정합니다.

## 사전 조건

- Module 01 완료 (Insomnia **13.5.0**)
- Docker 및 Docker Compose
- Git
- 이 워크숍 저장소의 로컬 클론

## 랩

경로: `labs/accounts-service`

이미지: `kongcx/accounts-service:1.0.1` · 호스트 포트 **8081**

## 실습 단계

### 1. 저장소와 서비스 기동

1. 워크숍 저장소 루트로 이동합니다.
2. Accounts 서비스를 기동합니다.

```bash
cd labs/accounts-service
docker compose up -d
```

`make docker-compose-up`을 써도 됩니다.

3. 컨테이너가 떠 있는지 확인합니다 (`docker compose ps` 등).

```text
# 선택: compose up 출력 예시
[+] Running 1/1
 ✔ Container accounts  Started
```

![Module 02 compose up 터미널](/img/module-02/module-02-1.png)

### 2. curl로 동작 확인

헬스와 계정 목록을 확인합니다.

```bash
curl -sS http://localhost:8081/health
curl -sS http://localhost:8081/accounts
```

- `/health`는 `"Accounts API is running"` 문자열(또는 동일 의미 응답)을 반환합니다.
- `/accounts`는 계정 JSON 배열을 반환합니다. 처음에는 `[]`일 수 있습니다.

둘 중 하나라도 연결 거부면 compose가 기동됐는지, 포트 **8081**이 비어 있는지 확인합니다.

### 3. Insomnia Git Sync 프로젝트 생성

이 워크숍은 실습 자산을 Git으로 버전 관리합니다. Insomnia 13.5에서 **Open local folder**로 이미 클론한 저장소를 프로젝트로 엽니다.

1. 왼쪽 **PROJECTS** 아래 **+** 를 클릭합니다.
2. **Project name**에 예: `kong-insomnia-dev-workshop` (또는 팀 규칙에 맞는 이름).
3. **Type**에서 **Git Sync**를 선택합니다.
4. **Open local folder**를 선택하고, 워크숍 저장소 루트(이 클론의 최상위)를 고릅니다.
5. 기존 Insomnia 콘텐츠가 있으면 가져오기 안내가 뜹니다. 없으면 빈 프로젝트로 시작합니다.
6. 자격 증명이 필요하면 **Preferences → Credentials** 또는 시스템 Git / Git Credential Manager를 사용합니다. 13.5에서는 앱 안에서 GCM 로그인을 마칠 수 있습니다.

원격만 연결하려면 **Clone from remote** (GitHub / GitLab / Git URI)도 가능합니다. 로컬에서 이미 작업 중이라면 **Open local folder**가 가장 단순합니다.

![Module 02 프로젝트 생성 (Git Sync)](/img/module-02/module-02-2.png)

![Module 02 Git 연결 / Open local folder](/img/module-02/module-02-3.png)

### 4. API Collection 생성

1. 프로젝트 안에서 **Create → API Collection**을 선택합니다.
2. 이름을 `accounts-service`로 둡니다.
3. 컬렉션을 열면 **Spec**, 요청 트리, **Tests**, **Environments**를 사용할 수 있습니다.

### 5. `.insomnia` 폴더 역할

Git Sync를 쓰면 Insomnia가 프로젝트 리소스(컬렉션, 환경, 명세 등)를 저장소 안의 YAML로 기록합니다. 보통 **`.insomnia`** 디렉터리(또는 동등한 Insomnia YAML 레이아웃)에 쌓입니다.

- 팀원은 같은 저장소를 클론한 뒤 각자 Git Sync 프로젝트로 열어 협업합니다.
- 이후 Module 07의 **Inso CLI**는 이 로컬 YAML을 대상으로 `lint` / `run` 합니다. UI에서만 작업해도 파일은 Git에 남습니다.
- 지금은 커밋·푸시를 강제하지 않습니다. 변경이 보이면 왼쪽 하단 브랜치 메뉴에서 **Commit** / **Push**를 할 수 있습니다.

### 6. Base 환경에 `base_url` 설정

1. `accounts-service` 컬렉션에서 **Environments**를 엽니다.
2. **Base environment**(또는 기본 환경)를 편집합니다.
3. 변수 `base_url`을 추가하고 값을 `http://localhost:8081`로 둡니다.
4. 이후 요청 URL은 `{{ _.base_url }}/accounts`처럼 환경 템플릿을 사용합니다 (표기 문법은 UI 헬프와 동일하게 맞춥니다).

기밀 값은 변수 행에서 confidential(마스킹)으로 표시할 수 있습니다. `base_url`은 공개 값이므로 일반 변수로 둡니다.

![Module 02 Environments 편집기](/img/module-02/module-02-4.png)

## 확인

- [ ] `curl http://localhost:8081/health` 및 `/accounts`가 성공한다.
- [ ] Git Sync 프로젝트가 로컬 워크숍 저장소를 가리킨다.
- [ ] API Collection 이름이 `accounts-service`이다.
- [ ] Base 환경에 `base_url=http://localhost:8081`이 있다.
- [ ] (선택) Git 패널에서 Insomnia YAML 변경을 stage/commit할 수 있다.
