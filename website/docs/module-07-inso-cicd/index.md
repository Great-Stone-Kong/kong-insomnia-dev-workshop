---
title: "Inso CLI CI/CD 테스트"
---

Academy 코드: `KDLL-237`

## 목적

Insomnia 13.5와 맞춘 **Inso CLI**로 OpenAPI 린트·컬렉션/테스트를 헤드리스 실행하고, GitHub Actions 샘플로 CI에 연결합니다.

## 사전 조건

- Module 05 완료 (컬렉션 테스트·스크립트)
- Module 06 Spectral 규칙 / `api/openapi.yaml` 숙지
- Module 02 Git 동기화로 `.insomnia`가 있거나, Insomnia export YAML을 쓸 수 있음
- Docker(랩 서비스) 및 CI에서 쓸 Git 원격(선택)

## 랩

경로: `labs/accounts-service`

```bash
cd labs/accounts-service
docker compose up -d
```

관련 자산:

| 경로 | 역할 |
|---|---|
| `api/openapi.yaml` | 파일 경로 린트 대상 |
| `api/.spectral.yml` | Spectral 규칙 세트 |
| `.github/workflows/inso-ci.yml` | lint(+ 주석 처리된 test) 샘플 워크플로 |
| `.insomnia/` (Git sync 후) | Inso가 컬렉션·환경을 읽는 데이터 |

## Inso CLI 설치 (13.5 라인)

공식 안내: [Inso CLI](https://developer.konghq.com/inso-cli/). **Kong Inso는 npm 패키지 `inso`(무관 패키지)가 아닙니다.** 아래 중 하나를 사용합니다.

### macOS (Homebrew)

```bash
brew install inso
inso --version
# 기대: 13.5.0
```

### 바이너리 (Windows / Linux / macOS)

[Insomnia releases](https://github.com/Kong/insomnia/releases)에서 Inso zip/tar를 받아 압축을 풀고 `inso --version`으로 확인합니다.

### Docker

```bash
docker pull kong/inso:13.5.0
docker run --rm kong/inso:13.5.0 --version
```

Git 저장소 마운트 예:

```bash
docker run --rm -v "$PWD:/var/temp" -w /var/temp kong/inso:13.5.0 \
  lint spec ./api/openapi.yaml --ruleset ./api/.spectral.yml --ci
```

## 데이터 소스

Inso는 보통 다음을 순서대로 찾습니다.

1. 작업 디렉터리의 `.insomnia` (Git sync가 생성)
2. 로컬 Insomnia 앱 데이터 디렉터리
3. `-w` / `--workingDir`로 지정한 폴더·export 파일

```bash
# Git-synced 프로젝트 루트
inso lint spec "Accounts API" -w . --ci

# export YAML만 있는 경우 (파일명은 예시)
inso run collection "Accounts API" -w ./accounts-export.yaml --env "Base Environment" --ci
```

### 암호화 키 (13.5)

로컬 Insomnia DB의 민감 필드를 읽을 때만 필요합니다. **Git sync의 `.insomnia`나 export 파일만 쓰면 CI에 키가 필요 없습니다.**

```bash
# 권장: 환경 변수 (셸 히스토리에 안 남김)
export INSOMNIA_ENCRYPTION_KEY='<Preferences에서 Copy Key / Export Key>'
inso run collection "Accounts API" --env "Base Environment" --ci

# 또는 플래그 (히스토리에 남을 수 있음)
inso run collection "Accounts API" --env "Base Environment" \
  --encryption-key '<key>' --ci
```

`--ci`는 프롬프트를 끄고 CI용 종료 코드를 씁니다.

## 실습 단계

### 1. 버전 확인

```bash
inso --version
```

13.5.x인지 확인합니다.

### 2. 스펙 린트

Module 06과 동일하게 파일 경로로 실행합니다.

```bash
cd labs/accounts-service
inso lint spec ./api/openapi.yaml --ruleset ./api/.spectral.yml --ci
```

![Module 07 터미널 린트](/img/module-07/module-07-1.png)

### 3. 컬렉션 / 테스트 실행

식별자·환경 이름은 Insomnia 프로젝트에 맞게 바꿉니다.

```bash
# 요청 + pre/after 스크립트 (13.3+ 권장 경로)
inso run collection "Accounts API" --env "Base Environment" --ci

# 레거시 unit test 스위트 (Preferences > Show legacy unit tests)
inso run test "Accounts API" --env "Base Environment" --ci
```

accounts-service가 `http://localhost:8081`에서 응답해야 합니다. CI에서는 서비스 기동 스텝을 추가하거나 mock/스텁 환경을 씁니다.

![Module 07 터미널 테스트 실행](/img/module-07/module-07-2.png)

### 4. GitHub Actions 워크플로

랩에 샘플이 있습니다: `labs/accounts-service/.github/workflows/inso-ci.yml`.

요지:

- `kong/setup-inso@v2`로 **inso-version: 13.5.0** 설치
- `inso lint spec ./api/openapi.yaml --ruleset ./api/.spectral.yml --ci`
- `.insomnia` 커밋 후 `inso run collection` / `inso run test` 스텝 주석 해제
- 시크릿은 워크플로에 하드코딩하지 않음. 암호화 키가 필요하면 `secrets.INSOMNIA_ENCRYPTION_KEY` → `INSOMNIA_ENCRYPTION_KEY`

```yaml
name: Inso CI
on:
  push:
    paths: ["api/**", ".insomnia/**", ".github/workflows/inso-ci.yml"]
jobs:
  lint-and-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: kong/setup-inso@v2
        with:
          inso-version: 13.5.0
      - name: Lint OpenAPI with workshop Spectral ruleset
        run: |
          inso lint spec ./api/openapi.yaml \
            --ruleset ./api/.spectral.yml \
            --ci
```

이 저장소를 monorepo로 푸시할 때는 `defaults.run.working-directory: labs/accounts-service`처럼 작업 디렉터리를 맞춥니다. 랩을 단독 리포로 쓸 때는 워크플로 경로 그대로입니다.

Docker 이미지 대안:

```yaml
- name: Lint with kong/inso image
  run: |
    docker run --rm -v "$PWD:/var/temp" -w /var/temp kong/inso:13.5.0 \
      lint spec ./api/openapi.yaml --ruleset ./api/.spectral.yml --ci
```

## 확인

- `inso --version`이 13.5.x
- 로컬에서 lint가 Module 06과 같은 규칙 결과를 냄
- (선택) `run collection` 또는 `run test`가 `--ci`로 종료 코드 반환
- `inso-ci.yml`이 랩에 있고 시크릿이 커밋되지 않음

## 스크린샷 슬롯

| 슬롯 | 내용 |
|---|---|
| `module-07-1.png` | 터미널 `inso lint spec` |
| `module-07-2.png` | 터미널 `inso run collection` 또는 `run test` |

워크플로 YAML은 위 코드 블록을 사용합니다. Actions UI 스크린샷은 선택입니다.
