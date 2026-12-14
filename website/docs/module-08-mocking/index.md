---
title: "Insomnia 모킹"
---

Academy 코드: `KDLL-238`

## 목적

실제 Accounts 서비스가 없어도 `transactions-service`를 개발·검증할 수 있도록, Insomnia에서 **self-hosted Mock 서버**를 만들고 `accounts-service`의 **실제 응답**으로 Mock 라우트를 채웁니다. 이 Mock을 Docker Compose(Mockbin)에 연결해 `transactions-service`가 Accounts 대신 Mock을 호출하게 하고, 설정 전체를 Git으로 버전 관리합니다.

## 사전 조건

- Module 07 완료 (`main` 브랜치가 최신이고 Push된 상태)
- Insomnia **13.5.0**
- Docker (Docker Desktop 또는 동등한 Compose 런타임)
- Module 04–05에서 만든 `accounts-service` 컬렉션 (환경 `OpenAPI env localhost:8081`, After-response 스크립트가 저장하는 `accountId`)

## 모킹 개요

API 모킹을 쓰면 팀이 다음을 할 수 있습니다.

- 백엔드가 준비되기 전에 **병렬로** 개발
- 백엔드 가동 여부와 무관하게 연동을 **프로토타이핑**
- 요청·응답 형식을 **일찍, 자주** 검증

Insomnia는 두 가지 모킹 방식을 지원합니다.

| 방식 | 설명 |
| --- | --- |
| **Cloud Mock** | 로그인한 모든 사용자가 사용 가능 |
| **Self-hosted Mock** | 컴플라이언스·보안·오프라인 요구가 있는 기업에 권장. 이 모듈에서 사용 |

이 모듈에서 하는 일:

1. `accounts-service`의 self-hosted Mock 만들기
2. 실제 요청으로 Mock 라우트 채우기
3. Docker Compose로 `transactions-service`에 Mock 연결하기
4. Mock 설정을 Git으로 버전 관리하기

사용 서비스: `accounts-service`(Mock의 원본), `transactions-service`(Mock을 사용하는 쪽)

## 랩

두 서비스 모두 이미 내 저장소의 `labs/` 아래에 있으므로 **저장소를 새로 만들거나 따로 클론할 필요가 없습니다.** Insomnia 프로젝트 하나(Git Sync)에서 두 컬렉션을 함께 다룹니다.

| 항목 | 값 |
| --- | --- |
| accounts-service (Mock 원본) | `labs/accounts-service` → `http://localhost:8081` |
| transactions-service (Mock 사용) | `labs/transactions-service` → `http://localhost:8082` |
| Mock 서버 파일 저장 위치 | `labs/transactions-service/mocks/` |
| Insomnia 컬렉션 | `labs/transactions-service/api/transactions-service.yaml` |

`labs/transactions-service/docker-compose.yaml`에는 다음 컨테이너가 들어 있습니다.

| 서비스 | 역할 |
| --- | --- |
| `transactions-api` | `account-service-mock`에 의존하여 credit/debit 등을 수행 |
| `account-service-mock` | Kong의 **Mockbin** 이미지. API 응답을 흉내 냄 (`http://localhost:8080`) |
| `redis` | Mockbin이 라우트·응답 정의를 저장하는 데 필요 |
| `vault` | HashiCorp Vault. Module 09(시크릿)에서 사용 |

`transactions-api`는 아래 주소로 Accounts를 호출합니다.

```text
ACCOUNTS_SERVICE_URL=http://account-service-mock:8080/bin/${MOCK_PATH_ID}
```

> **중요:** `MOCK_PATH_ID`는 이 모듈의 뒷부분(5단계)에서 Insomnia가 만들어 준 값을 복사해 설정합니다. **그 전에는 `transactions-service` 컨테이너를 기동하지 않습니다.**

## 실습 단계

### 1. 기능 브랜치 만들기

1. Insomnia 좌측 하단 **Git(Sync)** 메뉴 → **Branches**를 엽니다.
2. `main`이 최신인지 확인합니다. 아니라면 **Git(Sync)** → **Pull**을 먼저 합니다.
3. 새 브랜치 이름에 `feature/add-mock-server`를 입력하고 **Create**를 클릭합니다. Insomnia가 새 브랜치로 전환합니다.

![Workflow result](/img/module-08/module-08-1.png)

### 2. accounts-service 기동 확인

Mock 라우트는 **실제 응답**으로 채우므로 `accounts-service`가 떠 있어야 합니다.

브라우저에서 [http://localhost:8081/health](http://localhost:8081/health) 를 열어 `"Accounts API is running"`이 보이면 정상입니다. 응답이 없으면 내 저장소를 클론한 폴더에서 아래 명령을 실행합니다. (macOS/Linux는 Terminal, Windows는 PowerShell)

```bash
cd labs/accounts-service
docker compose up -d
```

```powershell
cd labs\accounts-service
docker compose up -d
```

Insomnia의 `accounts-service` 컬렉션에서 **Health check endpoint** 요청을 보내 `200 OK`와 `"Accounts API is running"`이 나오는 것도 확인합니다.

![accounts-service health 확인](/img/module-08/module-08-2.png)

### 3. transactions-service 컬렉션 확인

Insomnia 프로젝트(Module 02에서 만든 Git Sync 프로젝트)의 목록에 `transactions-service`(Spec + Collection)가 보이는지 확인합니다. 저장소의 `labs/transactions-service/api/transactions-service.yaml`을 Insomnia가 자동으로 인식합니다.

> 목록에 없다면 **Import** → **From File**로 `labs/transactions-service/api/transactions-service.yaml`을 선택해 가져옵니다.

`transactions-service` 컬렉션을 열고 환경 `OpenAPI env localhost:8082`가 있는지만 확인합니다. (값은 8단계에서 바꿉니다.)

![transactions-service check](/img/module-08/module-08-3-1.png)

![env check](/img/module-08/module-08-3-2.png)

![env detail](/img/module-08/module-08-3-3.png)



### 4. Mock 서버 만들기

`accounts-service` 컬렉션이 있는 같은 프로젝트에서 진행합니다.

1. 프로젝트 화면에서 **Create** → **Mock Server**를 클릭합니다.
2. 다음 값을 입력합니다.

   | 항목 | 값 |
   | --- | --- |
   | Name | `accounts-service-mock` |
   | File name | `accounts-service-mock` |
   | Folder | `labs/transactions-service/mocks` |
   | 생성 방식 | **Start from Scratch** |
   | 호스팅 | **Self Hosted Mock** |
   | Self-hosted mock URL | `http://localhost:8080` |

3. **Create**를 클릭합니다.

![Create → Mock Server](/img/module-08/module-08-4-1.png)

![Mock Server 설정](/img/module-08/module-08-4-2.png)

4. **Git(Sync)** 메뉴 → **Commit**에서 `accounts-service-mock.yaml`을 Stage하고 아래 메시지로 **Commit and push**합니다.

   ```text
   feat: add mock server configuration
   ```

![Commit menu](/img/module-08/module-08-4-3.png)

![Commit and Push](/img/module-08/module-08-4-4.png)



### 5. Mock 라우트 채우기 (실제 요청 → Mock)

`accounts-service` 컬렉션의 **모든 요청**을 실제 서버로 한 번씩 보내고, 그 응답으로 Mock 라우트를 만듭니다. 요청마다 같은 순서로 반복합니다.

1. `accounts-service` 컬렉션의 **Collection** 탭에서 `Health check endpoint` 요청을  선택합니다.
2. 오른쪽 응답 패널에서 **Mock** 탭을 선택합니다.
3. `Enterprise Plan`이 아닌 경우 `Self-hosted Mock`을 사용할 수 없으므로, `Trial`을 활성화 합니다.
4. **Choose Mock Server**에서 `accounts-service-mock`, **Choose Mock Route**에서 `-- Create New --`을 선택하고 **Create**를 클릭합니다.
5. **Create Mock Route** 창에서 **Path**와 **HTTP Method**가 요청과 같은지 확인한 뒤 **Create Mock Route**를 클릭합니다.

![Mock 탭 확인](/img/module-08/module-08-5-1.png)

![Enterprise 활성화](/img/module-08/module-08-5-2.png)

![Mock 탭에서 새 Mock Route 생성](/img/module-08/module-08-5-3.png)

![Path·HTTP Method 확인](/img/module-08/module-08-5-4.png)

> **HTTP Method가 요청과 같은지 꼭 확인합니다.** (예: HEAD 요청이면 HEAD)

`Health`가 추가되었다면 추가로 만들 라우트는 다음과 같습니다. **같은 경로에 메서드가 여러 개이면 GET을 마지막에** 만듭니다. (Mockbin에서 메서드 충돌을 피하기 위해서입니다.)

| 순서 | 메서드 | 경로 |
| --- | --- | --- |
| 1 | `POST` | `/accounts` (Create a new account) |
| 2 | `GET` | `/accounts` (List all accounts) |
| 3 | `POST` | `/accounts/{accountId}/credit` (Credit an account) |
| 4 | `POST` | `/accounts/{accountId}/debit` (Debit an account) |
| 5 | `GET` | `/accounts/{accountId}` (Retrieve a single account) |
| 6 | `GET` | `/health` (기존에 생성함 - Health check endpoint) |

> 컬렉션에 `HEAD /health` 요청이 있다면 그 요청도 같은 방법으로 만들고, **`GET /health`보다 먼저** 만듭니다.

`{accountId}`가 들어가는 경로는 Insomnia가 **요청을 보낸 실제 계정 UUID**를 경로에 넣어 줍니다. 이 UUID는 8단계에서 다시 쓰므로, **Create a new account**를 먼저 보내 `accountId`가 환경에 저장된 상태에서 credit / debit / retrieve를 이어서 보냅니다. (Module 04의 After-response 스크립트가 `accountId`를 저장합니다.)

모두 만들면 Mock 서버를 열었을 때 왼쪽에 라우트 목록이 보입니다.

![Mock 라우트 목록](/img/module-08/module-08-5-5.png)

### 6. Mock ID 복사

`transactions-service`가 Mock을 찾는 주소의 일부(`MOCK_PATH_ID`)를 Mock 서버에서 가져옵니다.

1. `accounts-service-mock` Mock 서버를 열고 아무 라우트(예: `/health`)를 선택합니다.
2. 상단의 **Show URL**을 클릭합니다.
3. 아래처럼 `/bin/` 뒤의 **`mock_`로 시작하는 값**을 복사합니다.

```text
http://localhost:8080/bin/mock_99d7057a2c684e259d5ce091c98f13fd/health
                         └────────── 이 부분(mock_ 포함) ─────────┘
```

![Show URL로 Mock ID 확인](/img/module-08/module-08-6-1.png)

![Mock ID 확인](/img/module-08/module-08-6-2.png)

> `mock_` 접두사까지 포함해서 복사합니다. 값은 사람마다 다릅니다.

### 7. Mock ID로 스택 기동

내 저장소를 클론한 폴더의 `labs/transactions-service`에서 복사한 값을 `MOCK_PATH_ID`로 넣어 Compose를 기동합니다. `<value-of-mock-hash>`를 6단계에서 복사한 값으로 바꿉니다.

**macOS / Linux**

```bash
cd labs/transactions-service
MOCK_PATH_ID=<value-of-mock-hash> docker compose up -d
```

**Windows (PowerShell)**

```powershell
cd labs\transactions-service
$env:MOCK_PATH_ID = "<value-of-mock-hash>"
docker compose up -d
```

> 기동 후 PowerShell을 다시 열었다면 `$env:MOCK_PATH_ID`를 다시 설정해야 합니다. 값을 파일로 저장해 두려면 `.env.example`을 `.env`로 복사하고 `MOCK_PATH_ID=` 뒤에 값을 붙여 넣으면 됩니다. (`.env`는 `.gitignore`에 포함되어 Git에 올라가지 않습니다.)

Mockbin + Redis, `transactions-api` 컨테이너, HashiCorp Vault가 함께 기동됩니다.

```bash
docker compose ps
```

![Compose 기동 결과](/img/module-08/module-08-7.png)

### 8. Mock 활성화와 환경 설정

#### 8-1. Mock 라우트 활성화 (Test)

Mock 서버에 만든 라우트는 **Test**를 눌러야 Mockbin에 실제로 올라가 응답합니다.

1. `accounts-service-mock` Mock 서버에서 라우트를 하나씩 선택하고 **Test**를 클릭합니다. (6개 모두)
2. 각 라우트에서 `200 OK`와 Mock 응답 본문이 오는지 확인합니다.

![Mock 라우트 Test로 활성화](/img/module-08/module-08-8-1.png)

> 이때 `Mock Body`의 `account_id` 값이 8-2에서 쓸 `accountId`입니다. (예: `d08c6647-68bb-424a-a269-23bcaff1fd98`) Show URL의 경로(`/accounts/<UUID>/credit`)에서도 확인할 수 있습니다.

#### 8-2. transactions-service 환경에 `accountId` 추가

1. `transactions-service` 컬렉션의 **Collection** 탭을 엽니다.
2. 환경 선택기에서 **OpenAPI env localhost:8082**를 편집하고 `accountId`를 추가합니다. 값은 Mock 라우트 경로에 들어 있는 UUID와 **정확히 같아야** 합니다.

```json
{
  "scheme": "http",
  "host": "localhost:8082",
  "accountId": "<Mock 라우트 경로의 UUID>"
}
```

3. 환경을 **OpenAPI env localhost:8082**로 선택합니다.

![AccountId 확인](/img/module-08/module-08-8-2.png)

![Env 수정](/img/module-08/module-08-8-3.png)

![Env 에 AccountId 추가](/img/module-08/module-08-8-4.png)

#### 8-3. 요청 실행

`transactions-service` 컬렉션의 요청을 순서대로 실행합니다. 모두 Mock `accounts-service`와 통신합니다.

| 요청 | 기대 결과 |
| --- | --- |
| Check service health | `200 OK` (Accounts 의존성이 정상) |
| Create new transaction credit | `201 Created` |
| Create new transaction debit | `201 Created` |
| Retrieve account transactions | `200 OK`, 방금 기록한 거래 목록 |

![transactions-service 요청 실행](/img/module-08/module-08-8-5.png)

### 9. 커밋하고 `main`에 병합

1. **Git(Sync)** → **Commit**에서 변경 파일(`transactions-service.yaml` 등)을 Stage하고 아래 메시지로 **Commit and push**합니다.

   ```text
   chore: update environment to work with mocked accounts service
   ```

2. **Git(Sync)** → **Commit**을 열어 **변경 파일이 하나도 없는지** 확인합니다. 남아 있다면 1번처럼 커밋·Push합니다. (이 모듈에서는 `main`으로 옮기기 전에 모든 변경을 커밋해야 합니다.)
3. **Git(Sync)** → **Branches**에서 `main`을 **Checkout**합니다.
4. `main`으로 전환하면 Insomnia가 방금 쓴 파일을 변경 사항으로 다시 표시할 수 있습니다. **Git(Sync)** → **Commit**을 열어 변경 목록이 나오면 **모든 파일을 Discard**(파일 옆 뒤로가기 아이콘)합니다. 목록이 비어 있어야 병합할 수 있습니다.
5. 다시 **Branches**에서 `feature/add-mock-server`의 **Merge**를 클릭합니다.
6. **Git(Sync)** → **Push**로 원격 `main`에 반영합니다.

> **"You have uncommitted changes in your working tree" 오류가 나오면:** 병합 전에 **Commit** 창을 닫았다가 다시 열어 변경 목록이 비었는지 확인하고, 남아 있으면 Discard를 반복합니다. 그래도 같은 오류가 나면 **Branches** 목록에서 `main`이 이미 `feature/add-mock-server`와 같은 커밋(`chore: update environment to work with mocked accounts service`)이면 병합은 끝난 것이므로 바로 다음 Push 단계로 갑니다.
>
> **절대 하지 말아야 할 것:** Commit 창에 `accounts-service-mock.yaml` 같은 파일이 **삭제(Deleted)** 로 표시된 상태에서 커밋하지 않습니다. 삭제를 커밋하면 Mock 설정이 `main`에서 사라집니다. 그런 항목은 Discard합니다.

> Module 09에서 같은 Compose의 Vault를 쓰므로 스택은 **끄지 않고 그대로** 둡니다.

## 문제 해결

| 증상 | 원인과 해결 |
| --- | --- |
| Mock 라우트에서 `Test`가 실패 | Mockbin(`http://localhost:8080`)이 떠 있는지 확인합니다. `docker compose ps`로 `account-service-mock`을 봅니다. |
| transactions의 요청이 `404` 또는 `500` | `accountId`가 Mock 라우트 경로의 UUID와 다릅니다. 8-2의 값을 다시 맞춥니다. |
| health의 Accounts 의존성이 DOWN | 8-1의 **Test**를 `/health`에 하지 않았거나 `MOCK_PATH_ID`가 틀렸습니다(`mock_` 접두사 포함 여부 확인). 값을 고쳐 `docker compose up -d`를 다시 실행합니다. |
| `MOCK_PATH_ID` 변수 경고 | 7단계처럼 값을 지정하지 않고 `docker compose up`을 실행한 경우입니다. 값을 넣어 다시 기동합니다. |
| Mock 서버 파일이 저장소에 없음 | 4단계에서 Folder를 `labs/transactions-service/mocks`로 지정했는지 확인합니다. |

## 확인

- `accounts-service-mock` Mock 서버가 `labs/transactions-service/mocks/`에 저장되고 Git에 커밋됨
- Mock 라우트 6개(`/accounts` POST·GET, credit, debit, `/accounts/{id}` GET, `/health`)가 실제 응답으로 채워짐
- `docker compose ps`에 `transactions`, `account-service-mock`, `redis`, `vault`가 실행 중
- `accounts-service` 없이도 `transactions-service`의 credit / debit / list 요청이 성공 (`accountId`는 Mock과 일치)
- `feature/add-mock-server`가 `main`에 병합되고 Push됨

## 정리

- Insomnia와 Mockbin으로 **self-hosted Mock**을 만들었습니다.
- 실제 요청으로 **Mock 라우트**를 채웠습니다.
- Mock 설정을 **Git으로 버전 관리**했습니다.
- 상위 `accounts-service` 없이 **로컬 개발**이 가능해졌습니다.
