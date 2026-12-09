---
title: "Spectral 커스텀 린팅"
---

Academy 코드: `KDLL-236`

## 목적

팀 API 표준을 Spectral 규칙 세트로 표현하고, Insomnia 13.5 Spec 탭에서 커스텀 규칙 세트를 적용한 뒤 UI 린트와 Inso CLI(`inso lint spec`)로 동일한 결과를 확인합니다.

## 사전 조건

- Insomnia **13.5.0**
- Module 03 수준의 Accounts OpenAPI(컬렉션 Spec 탭 또는 랩 파일)
- Module 02 Git 동기화를 썼다면 프로젝트에 `.insomnia`가 있어도 됩니다
- (선택) Inso CLI 13.5 - Module 07에서 본격 설치. 미리 쓰려면 [Inso CLI 설치](https://developer.konghq.com/inso-cli/) 참고

## 랩

경로: `labs/accounts-service`

```bash
cd labs/accounts-service
docker compose up -d
```

이 모듈에서 쓰는 파일:

| 파일 | 역할 |
|---|---|
| `api/openapi.yaml` | accounts 라우트에 맞춘 스타터 명세(의도적 린트 이슈 포함) |
| `api/.spectral.yml` | 워크숍용 커스텀 Spectral 규칙 세트 |

베이스 URL: `http://localhost:8081`

## Spectral 규칙 세트 개요

Spectral은 OpenAPI(및 기타) 문서에 JSONPath 기반 규칙을 적용합니다. Insomnia 13.x는 컬렉션 Spec에 **Default OAS Ruleset**을 기본으로 쓰고, 팀 표준이 있으면 YAML 규칙 세트로 교체합니다.

지원하는 최상위 키는 `extends`와 `rules`입니다. 커스텀 JavaScript 함수는 허용되지 않으며, Spectral 내장 함수(`truthy`, `pattern`, `schema` 등)만 사용합니다.

랩의 `.spectral.yml`은 `spectral:oas`를 확장하고 교육용 규칙을 몇 개만 둡니다.

- `operation-operationId` - 모든 operation에 `operationId` 필수 (error)
- `operation-4xx-response` - 최소 하나의 4xx 응답 문서화 (warn)
- `path-no-verbs` - 경로에 get/create/update/delete/fetch 동사 지양 (warn)
- `info-contact` / `info-contact-email` - API 소유 연락처 (warn)

```yaml
extends: spectral:oas
rules:
  operation-operationId:
    description: Every operation must declare operationId.
    given: $.paths[*][get,post,put,patch,delete]
    severity: error
    then:
      field: operationId
      function: truthy
  # ... 나머지 규칙은 api/.spectral.yml 참고
```

## 실습 단계

### 1. Spec 준비

다음 중 하나로 Spec을 엽니다.

1. Module 03에서 만든 **API Collection** → **Spec** 탭
2. 또는 `api/openapi.yaml` 내용을 Spec 에디터에 붙여 넣기 / Import

스타터 명세는 실습용으로 다음을 비워 두었습니다.

- `info.contact` 없음 → `info-contact` 경고
- `POST /accounts/{account_id}/credit`에 `operationId` 없음 → error
- 같은 credit operation에 4xx 응답 없음 → warn
- `GET /accounts`에 4xx 없음 → warn (목록 API도 클라이언트 오류를 문서화하는 팀 표준 예시)

![Module 06 Spec 탭과 Default OAS Ruleset](/img/module-06/module-06-1.png)

### 2. 커스텀 규칙 세트 추가

1. Spec 탭 하단 **Default OAS Ruleset** 옆 **업로드** 아이콘을 클릭합니다.
2. `labs/accounts-service/api/.spectral.yml`을 선택합니다.
3. Insomnia가 프로젝트에 커스텀 규칙 세트를 두고, UI에는 **Custom Ruleset**으로 표시합니다. (로컬 파일명은 `.spectral.yaml`로 저장될 수 있습니다.)
4. **Custom Ruleset**을 열어 내용이 랩 파일과 같은지 확인합니다.

이미 Custom Ruleset이 있으면 교체(다시 업로드)하거나 로컬 `.spectral.yaml`을 편집한 뒤 UI에서 새로고침합니다.

![Module 06 규칙 세트 업로드](/img/module-06/module-06-2.png)

### 3. UI 린트 결과 확인

Spec을 저장하면 린트가 다시 실행됩니다. 패널에서 다음을 확인합니다.

- `operation-operationId` error (credit)
- `info-contact` warn
- `operation-4xx-response` warn (list, credit)

Insomnia는 같은 검사를 CLI로 재현할 때 쓸 수 있는 `inso lint spec ...` 명령을 UI에 보여 줄 수 있습니다. 표시된 명령을 메모해 둡니다.

![Module 06 린트 경고·에러](/img/module-06/module-06-3.png)

### 4. Inso CLI로 동일 규칙 실행

랩 디렉터리에서 파일 경로로 린트합니다. `--ruleset`은 폴더에 있는 기본 `.spectral.y(a)ml`보다 우선합니다.

```bash
cd labs/accounts-service
inso lint spec ./api/openapi.yaml --ruleset ./api/.spectral.yml --ci
```

Git 동기화 프로젝트(`.insomnia`)라면 컬렉션/문서 식별자로도 됩니다.

```bash
inso lint spec "Accounts API" --ci
# 또는
inso lint spec -w . --ci
```

예상 출력 요지: lint errors/warnings 건수, `info-contact`, `operation-operationId`, `operation-4xx-response` 위치.

### 5. 명세 수정 후 클린 린트

Spec(또는 `api/openapi.yaml`)을 다음처럼 고칩니다.

1. `info`에 contact 추가:

```yaml
info:
  title: Accounts API
  version: 1.0.0
  contact:
    name: Accounts API team
    email: accounts-api@example.com
```

2. credit operation에 `operationId: creditAccount` 복구
3. credit에 `400` / `404` 응답 추가 (랩 `routes.py`와 동일)
4. (선택) `GET /accounts`에 `400` 또는 팀 표준에 맞는 4xx 추가

저장 후 UI 린트와 CLI를 다시 실행합니다. custom 규칙 기준 error/warn이 사라져야 합니다. `extends: spectral:oas` 때문에 기본 OAS 경고가 남을 수 있습니다. 필요하면 severity를 조정하거나 해당 규칙을 끕니다.

![Module 06 클린 린트](/img/module-06/module-06-4.png)

## 확인

- Spec 탭에 **Custom Ruleset**이 적용됨
- 의도적 이슈가 UI와 `inso lint spec`에서 같은 규칙 이름으로 보임
- contact / operationId / 4xx 수정 후 커스텀 error가 없음
- 랩에 `api/.spectral.yml`과 `api/openapi.yaml`이 존재함

## 스크린샷 슬롯

| 슬롯 | 내용 |
|---|---|
| `module-06-1.png` | Spec 탭 + Default OAS Ruleset |
| `module-06-2.png` | 커스텀 규칙 세트 업로드 / Custom Ruleset |
| `module-06-3.png` | 린트 경고·에러 목록 |
| `module-06-4.png` | 수정 후 클린(또는 OAS만 남은) 린트 |
