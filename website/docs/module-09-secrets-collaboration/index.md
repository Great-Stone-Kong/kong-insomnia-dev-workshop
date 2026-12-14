---
title: "시크릿과 안전한 협업"
---

Academy 코드: `KDLL-239`

## 목적

API 키·토큰 같은 시크릿을 평문으로 저장하거나 Git에 올리지 않고 안전하게 다루는 방법을 익힙니다. Insomnia의 **로컬 시크릿 환경 변수**와 **외부 Vault(HashiCorp Vault, AppRole 인증)** 를 비교하고, `transactions-service` 컬렉션 요청에 Vault의 API 키를 주입한 뒤 시크릿 값 없이 안전하게 커밋합니다.

## 사전 조건

- Module 08 완료 (`feature/add-mock-server`가 `main`에 병합되고 Push된 상태)
- Insomnia **13.5.0**
- Docker (Module 08에서 띄운 Compose 스택. 아래 3단계에서 `vault` 컨테이너 확인)
- Windows는 PowerShell, macOS/Linux는 Terminal

이 모듈도 새 저장소를 만들 필요 없이, Module 08까지 사용한 **같은 Insomnia 프로젝트**의 `transactions-service` 컬렉션(`labs/transactions-service/api/transactions-service.yaml`)을 그대로 사용합니다.

## 시크릿 관리가 중요한 이유

API 키, 토큰, 자격 증명 같은 시크릿은 **평문으로 저장하거나 소스 관리에 커밋하면 안 됩니다.** Insomnia는 다음 방법을 제공합니다.

| 방법 | 설명 | 팀 공유 |
| --- | --- | --- |
| **로컬 시크릿 환경 변수** | 디스크에 **암호화**해서 저장, UI에서 값이 가려짐. 개인 개발자용 | 불가 (Git 동기화·공유 안 됨) |
| **외부 Vault 참조** | 실행 시점에 엔터프라이즈 Vault(HashiCorp Vault 등)에서 값을 가져옴 | 가능 (Vault가 원본) |

> 로컬 시크릿은 공유할 수 없습니다. 팀 협업에는 외부 Vault를 사용합니다.

이 모듈에서는 두 방법을 모두 살펴보고, 외부 Vault는 **HashiCorp Vault(on-premises) + AppRole 인증**으로 `transactions-service`에 적용합니다.

## 랩

| 항목 | 값 |
| --- | --- |
| Compose Vault | `http://localhost:8200` (`labs/transactions-service/docker-compose.yaml`의 `vault`) |
| 초기화 스크립트 | `labs/transactions-service/vault-init.sh` (Vault 컨테이너 기동 시 자동 실행) |
| 자격 증명 조회 스크립트 | `labs/transactions-service/get-vault-creds.sh` |
| KV 시크릿 경로 | `secret/transactions-api/api-key` (키 이름 `value`, 값 `super-secret-api-key`) |

`vault-init.sh`는 KV 시크릿, 읽기 전용 정책, AppRole(`transactions-role`)을 만들어 둡니다.

> Compose의 Vault는 **개발 모드**(`VAULT_DEV_ROOT_TOKEN_ID=root`)이며 **로컬 워크숍 데모 전용**입니다. 공유·스테이징·프로덕션 Vault에서는 `root` 토큰을 쓰지 않습니다.

## 실습 단계

### 1. 기능 브랜치 만들기

1. Insomnia에서 `transactions-service`가 있는 프로젝트를 선택합니다.
2. 좌측 하단 **Git(Sync)** 메뉴 → **Branches**를 엽니다. (`main`이 최신이 아니면 **Pull** 먼저)
3. 새 브랜치 이름에 `feature/vault-integration`을 입력하고 **Create**를 클릭합니다. Insomnia가 새 브랜치로 전환합니다.

![feature/vault-integration 브랜치 생성](/img/module-09/module-09-1.png)

### 2. 로컬 시크릿 환경 변수 (Private Vault)

Insomnia는 개인 개발자용 **로컬 시크릿 환경**을 지원합니다. 값은 디스크에 암호화되어 저장되고, Git으로 동기화되거나 다른 사람과 공유되지 않으며, UI에서 가려집니다.

#### 2-1. Vault Key 생성

1. **Preferences**(macOS는 상단 메뉴 **Insomnia → Settings**) → **General** → **Security**로 이동합니다.
2. **Generate Vault Key**를 클릭합니다.

- **Save encrypted vault key locally**를 켜면 이 PC에 Vault Key가 저장되고, 끄면 로그아웃 후 다시 로그인할 때마다 키를 입력해야 합니다.
- 이 키를 **잃어버리면 암호화된 값이 모두 사라져 다시 입력**해야 하므로 안전하게 보관합니다.

![Generated Vault Key](/img/module-09/module-09-2-1.png)

#### 2-2. Private Sub-Environment에 Secret 변수 만들기

1. `transactions-service` 컬렉션의 환경 편집 화면을 엽니다.
2. **Private Sub-Environment**를 새로 만듭니다.
3. 변수를 추가하고 **Type을 `Secret`** 으로 지정합니다. (예: 이름 `demoToken`, 값은 임의의 문자열)
4. 요청 필드에서 `Control + Space`로 자동완성을 열면 `vault.<변수명>` 형태로 참조할 수 있습니다.

![Environment 설정](/img/module-09/module-09-2-2.png)

![Private Sub-Environment와 Secret 변수](/img/module-09/module-09-2-3.png)

> 이 방식은 **내 PC에서만** 쓸 수 있습니다. 팀과 공유해야 하는 시크릿은 아래 외부 Vault 방식을 씁니다. 이후 단계에서 이 변수는 사용하지 않으므로 확인만 하고 넘어가도 됩니다.

### 3. 로컬 HashiCorp Vault 확인과 자격 증명 얻기

Module 08에서 `docker compose up -d`를 했다면 `vault` 컨테이너가 이미 떠 있습니다. 내 저장소를 클론한 폴더의 `labs/transactions-service`에서 확인합니다.

```bash
docker compose ps
```

`vault`가 보이지 않으면 Vault만 기동합니다. (`MOCK_PATH_ID` 없이도 됩니다.)

```bash
docker compose up -d vault
```

Compose가 만든 Vault에는 `secret/transactions-api/api-key` 시크릿과 AppRole이 이미 준비되어 있습니다. **Role ID와 Secret ID**를 얻습니다.

**macOS / Linux** (`curl`, `jq` 필요)

```bash
./get-vault-creds.sh
# role-id: 1e90574e-2d87-0bb2-5efb-46692083d872
# secret-id: 3256202a-d9d3-b284-e2c8-37dd91911928
```

**Windows (PowerShell)**

```powershell
$h = @{ "X-Vault-Token" = "root" }
$role   = Invoke-RestMethod -Headers $h "http://localhost:8200/v1/auth/approle/role/transactions-role/role-id"
$secret = Invoke-RestMethod -Method Post -Headers $h "http://localhost:8200/v1/auth/approle/role/transactions-role/secret-id"
"role-id:   $($role.data.role_id)"
"secret-id: $($secret.data.secret_id)"
```

두 값을 메모해 둡니다. 다음 단계에서 사용하며, 값은 사람마다·실행할 때마다 다릅니다.

> `secret-id`는 새로 발급할 때마다 값이 바뀌고, 유효 시간은 **60분**입니다. 만료되면 위 명령을 다시 실행해 새 값으로 바꿔 입력합니다. Role ID/Secret ID는 채팅·커밋·스크린샷에 노출하지 않습니다.

![Role ID와 Secret ID 조회](/img/module-09/module-09-3.png)

### 4. Insomnia에 HashiCorp Vault 자격 증명 추가

1. **Preferences**(macOS는 **Insomnia → Settings**) → **Credentials** 탭을 엽니다.
2. **Service Provider Credential List**의 **Add Credential** → **HashiCorp Vault**를 선택합니다.
3. 다음 값을 입력합니다.

   | 항목 | 값 |
   | --- | --- |
   | Credential Name | `local-hcv` |
   | System Type | **On-Premises** |
   | Auth Method | **AppRole** |
   | Server Address | `http://localhost:8200` |
   | Role Id | 3단계에서 얻은 `role-id` |
   | Secret Id | 3단계에서 얻은 `secret-id` |

4. **Create**를 클릭해 저장합니다.

![Credentials → Add Credential → HashiCorp](/img/module-09/module-09-4-1.png)

![Authenticate With HashiCorp 설정](/img/module-09/module-09-4-2.png)

![HashiCorp Vault Credential 확인](/img/module-09/module-09-4-3.png)

### 5. 환경 변수에서 Vault 시크릿 참조

`transactions-service` 컬렉션의 환경 `OpenAPI env localhost:8082`에 Vault 값을 가리키는 변수를 만듭니다.

1. 환경 편집 화면에서 `OpenAPI env localhost:8082`에 새 변수 `api_key`를 추가합니다.
2. 값 입력란에서 `Control + Space`를 눌러 **External Vault - Link secret from external vault** 태그를 삽입하고, 태그를 클릭해 **Edit Tag**를 엽니다.
3. 다음과 같이 설정합니다.

   | 항목 | 값 |
   | --- | --- |
   | Vault Service Provider | `HashiCorp Vault` |
   | Credential For Vault Service Provider | `local-hcv` |
   | KV Secret Engine Version | `V2` |
   | Secret Mount Path | `secret` |
   | Secret Path | `transactions-api/api-key` |
   | Version | (비워 둠) |
   | Secret Key | `value` |

4. **Live Preview**에 `super-secret-api-key`가 보이면 성공입니다. **Done**을 클릭합니다.

![Edit Tag 설정과 Live Preview](/img/module-09/module-09-5-1.png)

![Edit Tag 설정과 Live Preview](/img/module-09/module-09-5-2.png)

![Edit Tag 설정과 Live Preview](/img/module-09/module-09-5-3.png)

![Edit Tag 설정과 Live Preview](/img/module-09/module-09-5-4.png)

> Live Preview가 비어 있거나 오류면 3단계의 `secret-id`가 만료되었거나(60분) Vault 컨테이너가 꺼져 있는 경우가 대부분입니다. 새 `secret-id`를 발급해 4단계의 `local-hcv`를 **Edit Credential**로 수정합니다.



Vault UI [http://localhost:8200](http://localhost:8200)에서 root 토큰으로 접근하여 값을 확인해볼 수 있습니다.

![Vault에서 관리하는 Secret](/img/module-09/module-09-5-5.png)

### 6. 요청에서 시크릿 사용

`transactions-service` 컬렉션의 **Check service health**(GET) 요청을 수정합니다.

1. **Collection** 탭에서 `health` 폴더의 **Check service health**(GET)를 선택하고 **Auth** 탭을 엽니다.
2. 드롭다운에서 **API Key**를 선택합니다.
3. Key 이름: `X-BanKong-API-Key`
4. Value: `{{ _.api_key }}`
5. Add To: **Header**
6. 환경이 `OpenAPI env localhost:8082`인지 확인하고 **Send**합니다.

![Auth 탭에 API Key 설정](/img/module-09/module-09-6-1.png)

![Auth 탭에 API Key 설정](/img/module-09/module-09-6-2.png)

- 요청은 성공(`200 OK`)하고, 시크릿은 실행 중에 주입되며 편집기에서는 **가려진 상태**로 유지됩니다.

![Console에서 주입된 헤더 확인](/img/module-09/module-09-6-3.png)

### 7. 시크릿 없이 커밋하고 `main`에 병합

#### 7-1. 커밋

1. **Git(Sync)** → **Commit**을 엽니다.
2. `transactions-service.yaml`을 Stage하고 diff를 확인합니다. API Key 헤더 설정(`authentication`)과 `api_key` 변수가 보이지만 **실제 값(`super-secret-api-key`)은 없고**, Vault 설정은 **암호화된 문자열**로 저장됩니다.

   ```text
   refactor: use vault-managed API key in request headers
   ```

3. 위 메시지를 입력하고 **Commit and push**를 클릭합니다.

![커밋 diff에서 시크릿 값이 없는 것을 확인](/img/module-09/module-09-7-1.png)

> diff에 `super-secret-api-key`, Role ID, Secret ID가 평문으로 보이면 **커밋하지 말고** 5단계 설정을 다시 확인합니다.

#### 7-2. `main`으로 병합

Module 08의 9단계와 같은 방식입니다.

1. **Git(Sync)** → **Commit**을 열어 변경 파일이 하나도 없는지 확인합니다.
2. **Git(Sync)** → **Branches**에서 `main`을 **Checkout**합니다.
3. **Commit** 창에 변경 파일이 다시 나타나면 모두 **Discard**(파일 옆 뒤로가기 아이콘)합니다.
4. **Branches**에서 `feature/vault-integration`의 **Merge**를 클릭합니다.
5. **Git(Sync)** → **Push**로 원격 `main`에 반영합니다.

> "You have uncommitted changes in your working tree" 오류가 나면 Commit 창이 비었는지 다시 확인하고 Discard를 반복합니다. `main`이 이미 `feature/vault-integration`과 같은 커밋이면 병합은 끝난 것이므로 Push만 하면 됩니다.

![main 병합과 Push](/img/module-09/module-09-7-2.png)

## Git에 올리면 안 되는 것

| 항목 | 처리 |
| --- | --- |
| Vault `root` 토큰, Role ID, Secret ID | 각자 스크립트로 발급해 Insomnia Credentials에만 입력. 채팅·커밋 금지 |
| 시크릿의 실제 값(API 키 등) | Vault 참조 태그로만 사용 |
| Vault Key (Generate Vault Key로 만든 키) | 로컬에만 보관 |
| `.env` (예: `MOCK_PATH_ID`) | `.gitignore` 유지 |

## 문제 해결

| 증상 | 원인과 해결 |
| --- | --- |
| Live Preview가 비어 있음 | Vault 컨테이너가 꺼져 있거나 Secret ID가 만료(60분)되었습니다. `docker compose up -d vault` 후 새 `secret-id`로 `local-hcv`를 수정합니다. |
| 인증 오류 (permission denied) | Role ID/Secret ID를 잘못 붙여 넣었거나 Server Address가 `http://localhost:8200`이 아닙니다. |
| `get-vault-creds.sh`에서 `jq: command not found` | `jq`를 설치하거나(`brew install jq`) PowerShell 명령을 사용합니다. |
| Live Preview는 되는데 요청 헤더가 비어 있음 | Auth 탭의 Value가 `{{ _.api_key }}`인지, 환경이 `OpenAPI env localhost:8082`인지 확인합니다. |

## 확인

- `feature/vault-integration` 브랜치에서 작업함
- Generate Vault Key로 Vault Key를 만들고 Private Sub-Environment에 Secret 변수를 만들어 봄
- `local-hcv` 자격 증명(HashiCorp Vault, AppRole)을 만들고, `api_key`의 **Live Preview**에 `super-secret-api-key`가 보임
- **Check service health** 요청에 `X-BanKong-API-Key` 헤더가 주입되어 `200 OK`가 나옴
- 커밋 diff에 시크릿의 실제 값이 없음
- 브랜치를 `main`에 병합하고 Push함

## 정리

- Insomnia의 **로컬 시크릿 관리** 기능을 사용했습니다.
- **HashiCorp Vault**를 **AppRole** 인증으로 구성했습니다.
- **Vault 참조**로 요청에 시크릿을 안전하게 주입했습니다.
- 버전 관리에 **평문 시크릿 없이** 커밋했습니다.

