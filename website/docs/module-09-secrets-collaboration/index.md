---
title: "시크릿과 안전한 협업"
---

Academy 코드: `KDLL-239`

## 목적

API 키·토큰을 화면에 노출하거나 Git에 평문으로 올리지 않도록 Insomnia의 confidential 변수, 로컬 암호화 키, HashiCorp Vault(랩 Compose)를 연결합니다. 컬렉션은 공유하고 시크릿은 vault 참조·비공개 환경으로 분리하는 협업 패턴을 실습합니다.

## 사전 조건

- Module 08 완료 (`labs/transactions-service` Compose 기동 가능)
- Insomnia **13.5.0** (confidential 변수는 **13.4+**)
- `curl`, `jq` (Vault AppRole 자격 증명 조회용)
- Docker

## 랩

| 항목 | 값 |
| --- | --- |
| Compose Vault | `http://localhost:8200` |
| 초기화 스크립트 | `labs/transactions-service/vault-init.sh` (컨테이너 기동 시 실행) |
| AppRole 조회 | `labs/transactions-service/get-vault-creds.sh` |
| KV 시크릿 경로 | `secret/transactions-api/api-key` (값 키 `value`) |

Compose의 Vault는 개발 모드입니다.

```text
VAULT_DEV_ROOT_TOKEN_ID=root
```

**로컬 워크숍 데모 전용**입니다. 공유·스테이징·프로덕션 Vault에 `root` 토큰을 쓰지 마세요.

## 실습 단계

### 1. Confidential 환경 변수 (13.4+)

1. Module 08에서 가져온 transactions 컬렉션 환경을 table 보기로 엽니다.
2. 민감한 키(예: `apiKey`)를 추가합니다.
3. 변수 옆 **자물쇠(lock)** 아이콘을 눌러 confidential로 표시합니다.
4. Preferences → General에서 **Hide Confidential values in Preview/Console**이 켜져 있는지 확인합니다. 미리보기·타임라인·콘솔에 `••••••`로 가려집니다.

요청에는 실제 값이 그대로 전달됩니다. confidential은 **화면 유출 완화**이지 디스크 암호화가 아닙니다. Git Sync·Export 시 값은 평문으로 파일에 들어갈 수 있으므로, 저장소에 올리면 안 되는 값은 Secret 타입 또는 외부 Vault 참조를 사용합니다.

![Confidential 변수 lock 토글](/img/module-09/module-09-1.png)

**조직 강제(Enterprise, 13.5+):** 관리자가 계정 전체에 confidential 숨김을 강제하면 설정에 *Enforced by your organization*이 표시되고 끌 수 없습니다. 외부 Vault에서 가져온 값은 항상 confidential입니다.

### 2. 로컬 암호화 키와 Inso

Insomnia **13.5+**는 로컬 DB의 민감 필드(인증, 쿠키 값, 클라이언트 인증서, 외부 vault 자격 증명 등)를 암호화합니다. 앱 사용에는 키가 필요 없고, **로컬 DB 파일을 읽는 Inso** (`inso run collection` / `inso run test`)에만 필요합니다. Git Sync의 `.insomnia` 폴더나 Export YAML로 CI를 돌리면 보통 키가 필요 없습니다.

키 복사·내보내기:

1. Preferences → General → Security → **Local Encryption Key**
2. **Copy Key**(한 줄) 또는 **Export Key**(`insomnia-encryption-key.json`)
3. 확인 대화상자에서 위험을 인지한 뒤 계속합니다.

```bash
export INSOMNIA_ENCRYPTION_KEY="$(cat insomnia-encryption-key.json)"
# 또는 Copy Key로 받은 한 줄 문자열
inso run collection '<collection-id>'
```

`--encryption-key`도 동작하지만 셸 히스토리에 남을 수 있으므로 환경 변수를 권장합니다. 키는 비밀번호처럼 다루고, **내보낸 기기 밖·Git 저장소에 넣지 않습니다**.

### 3. Compose Vault 확인과 AppRole 자격 증명

Module 08에서 `docker compose up -d`를 했다면 Vault 컨테이너가 `vault-init.sh`로 KV·policy·AppRole을 이미 준비합니다.

```bash
cd labs/transactions-service
docker compose up -d vault   # 단독 기동 시
./get-vault-creds.sh
```

스크립트는 `role-id`와 `secret-id`를 출력합니다. 스크린샷·공유 노트에는 값을 가리거나 즉시 폐기하세요. `secret_id` TTL은 init 스크립트 기준 60분입니다.

![Vault init / AppRole 출력 (값 마스킹)](/img/module-09/module-09-2.png)

시크릿 존재 확인(데모 root 토큰 - 워크숍 로컬만):

```bash
curl -sS -H 'X-Vault-Token: root' \
  http://localhost:8200/v1/secret/data/transactions-api/api-key | jq .
```

### 4. Insomnia에 HashiCorp Vault 연결

네이티브 External Vault:

1. Preferences → **Credentials**(또는 Cloud Credentials)
2. **Add Credentials** → **HashiCorp**
3. **On-Premises** 선택
4. 인증: **AppRole** - Server address `http://localhost:8200`, Role ID / Secret ID는 `get-vault-creds.sh` 결과
5. (대안) Token 인증이면 address + token `root` - **데모 전용**

요청·헤더·환경 필드에서 `Control+Space`(macOS는 `Control+Space`) → 외부 Vault 템플릿 태그 선택 → mount/path/키를 입력합니다. 이 랩의 KV 경로는 `secret` mount, `transactions-api/api-key`, 필드 `value`입니다.

![Insomnia HashiCorp Vault 자격 증명·템플릿 바인딩](/img/module-09/module-09-3.png)

Inso CLI에서 동일 AppRole을 쓰려면(헤드리스):

```bash
export INSOMNIA_HASHICORP_TYPE=onPrem
export INSOMNIA_HASHICORP_AUTHMETHOD=appRole
export INSOMNIA_HASHICORP_SERVERADDRESS=http://localhost:8200
export INSOMNIA_HASHICORP_ROLE_ID='<role-id>'
export INSOMNIA_HASHICORP_SECRET_ID='<secret-id>'
```

### 5. Git 협업 - 시크릿 없이 컬렉션 동기화

| 올리면 안 되는 것 | 권장 처리 |
| --- | --- |
| `.env`, `MOCK_PATH_ID`가 있는 로컬 env | `.gitignore` 유지, `.env.example`만 공유 |
| Vault `root` / role_id / secret_id | 스크립트로 각자 발급, 채팅·커밋 금지 |
| `insomnia-encryption-key.json` / Copy Key 문자열 | 로컬만 보관 |
| confidential 변수에 넣은 실토큰을 Export·Git Sync | Secret(private sub-environment) 또는 외부 Vault 태그로 교체 |

협업 체크리스트:

1. 컬렉션·스펙·테스트는 Git Sync(`.insomnia`) 또는 Export로 공유합니다.
2. 시크릿 값은 private global sub-environment의 **Secret** 타입이거나 Vault 템플릿 태그로만 둡니다.
3. PR·리뷰 전에 Export YAML에 토큰·키가 없는지 검색합니다.
4. 응답 히스토리에 시크릿이 보였다면 Tools → Clear All Response History로 지웁니다.

## 확인

- confidential 변수가 미리보기에서 마스킹됨
- Vault AppRole로 `secret/transactions-api/api-key`를 Insomnia 템플릿으로 읽을 수 있음
- `VAULT_DEV_ROOT_TOKEN_ID=root`가 워크숍 로컬 데모임을 인지함
- Git에 올릴 자산과 올리면 안 되는 자산을 구분할 수 있음

## 스크린샷 슬롯

| 파일 | 내용 |
| --- | --- |
| `/img/module-09/module-09-1.png` | Confidential 환경 변수 lock 토글 |
| `/img/module-09/module-09-2.png` | Vault init / `get-vault-creds` 출력(마스킹) |
| `/img/module-09/module-09-3.png` | Insomnia Vault 자격 증명·시크릿 바인딩 UI |
