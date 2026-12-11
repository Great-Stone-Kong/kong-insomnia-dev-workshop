---
title: "Spectral 커스텀 린팅"
---

Academy 코드: `KDLL-236`

## 목적

Spectral을 사용해 조직의 API 표준(예: `DELETE` 엔드포인트 금지)을 `.spectral.yaml` 커스텀 규칙 세트로 정의하고, Insomnia에 적용해 규칙 위반을 탐지·수정합니다. 또한 기능 제거(Breaking Change)에 따른 Semantic Versioning(`1.1.0` → `2.0.0`)과 Git PR 병합 절차를 실습합니다.

## 사전 조건

- Module 05 완료: `feature/add-test-scripts-and-delete-endpoint` 브랜치에 `1.1.0` 버전 및 `DELETE` 엔드포인트가 커밋된 상태
- Insomnia **13.5.0**
- 로컬에 클론된 워크숍 저장소 (`resources/module-06/.spectral.yaml` 사용)

## Spectral 커스텀 린팅 개요

- **Spectral**은 OpenAPI, JSON Schema, AsyncAPI 명세를 검사하는 규칙 엔진으로, 스타일·구조·일관성 문제를 자동으로 탐지합니다.
- Insomnia는 기본적으로 OpenAPI용 **Default OAS Ruleset**을 내장하고 있습니다.
- 커스텀 규칙 세트(`.spectral.yaml`)를 통해 조직 표준에 맞게 규칙을 제어할 수 있습니다.
  - **Add**: 새 규칙 추가 (예: 모든 파라미터에 `description` 필수)
  - **Replace**: 기본 규칙 재정의 (예: `operationId` 네이밍 패턴 변경)
  - **Remove**: 기본 규칙 비활성화 (`severity: off`)

### 규칙 수정 참고 예시 (프로젝트에 추가하지 않음)

기본 규칙 비활성화 예시:

```yaml
extends: spectral:oas
rules:
  info-contact: off
```

커스텀 규칙 추가 예시 (파라미터 설명 필수화):

```yaml
rules:
  parameter-description:
    severity: error
    given: "$.paths[*][*].parameters[*]"
    then: {field: description, function: truthy}
```

> 위 두 예시는 문법 참고용입니다. 실제 실습에서는 아래 Step 3의 `no-delete-accounts` 규칙을 사용합니다.

## 실습 단계

### 1. 기능 브랜치 생성 (`feature/custom-spectral-rules`)

Module 05에서 작업한 `feature/add-test-scripts-and-delete-endpoint` 브랜치(`1.1.0` + `DELETE` 포함)가 체크아웃된 상태에서 새 브랜치를 분기합니다.

1. Insomnia 좌측 하단 **Git(Sync)** 메뉴를 클릭하고 **Branches**를 선택합니다.
2. **New branch name**에 `feature/custom-spectral-rules`를 입력합니다.
3. **+ Create**를 클릭하여 새 브랜치로 전환합니다.

![feature/add-test-scripts-and-delete-endpoint 기반 신규 브랜치 생성](/img/module-06/module-06-1.png)

### 2. 명세 파일 버전 업데이트 (`1.1.0` → `2.0.0`)

이번 모듈에서는 기존 `DELETE` 기능을 제거할 예정입니다. 기능 제거는 **Breaking Change**이므로 Major 버전을 올립니다.

1. **Spec** 탭에서 `info.version`을 `1.1.0`에서 `2.0.0`으로 수정합니다.

```yaml
info:
  title: Accounts API
  version: 2.0.0
```

2. 좌측 하단 **Git(Sync)** 메뉴에서 버전 변경 사항을 커밋하고 푸시합니다.

![Spec 버전 수정](/img/module-06/module-06-2.png)]

### 3. `.spectral.yaml` 파일 확인 및 업로드

워크숍 저장소에 미리 제공된 `resources/module-06/.spectral.yaml` 파일을 확인한 뒤 Insomnia Spec 에디터로 불러옵니다.

1. `resources/module-06/.spectral.yaml` 파일을 열어 아래 커스텀 규칙(`no-delete-accounts`)이 정의되어 있는지 확인합니다.

```yaml
extends: spectral:oas

rules:
  no-delete-accounts:
    description: DELETE operations on accounts are not permitted
    severity: error
    given: "$.paths[*].delete"
    then:
      function: falsy
```

2. Insomnia에서 `accounts-service` **Spec** 탭을 엽니다.
3. Spec 에디터 좌측 하단의 **Default OAS Ruleset** 옆 **Upload** 아이콘을 클릭하고 `resources/module-06/.spectral.yaml` 파일을 선택합니다.
   - macOS 파일 선택 창에서 숨김 파일(`.spectral.yaml`)이 보이지 않으면 `Cmd + Shift + .`을 눌러 표시합니다.
4. 업로드된 파일은 Git 저장소 루트 폴더에 저장되며, 이후 다른 명세 파일의 린팅에도 재사용할 수 있습니다.

![OAS Ruleset Upload](/img/module-06/module-06-3-1.png)]

![Custom lint result](/img/module-06/module-06-3-2.png)]

### 4. 규칙 적용 확인 및 `.spectral.yaml` 조회

업로드가 완료되면 OpenAPI 명세가 커스텀 규칙으로 자동 재검사됩니다.

1. 하단 린트 패널에 `Custom Ruleset`과 함께 아래 에러가 표시되는지 확인합니다.
   - `no-delete-accounts: DELETE operations on accounts are not permitted`
2. 에러 메시지의 줄 번호(`Ln ...`)를 클릭하면 Spec 에디터에서 위반된 `delete:` 블록이 하이라이트됩니다.
3. 하단의 **Custom Ruleset** 링크에 마우스를 올리면 `.spectral.yaml`의 로컬 전체 경로를 확인할 수 있고, 링크를 클릭하면 파일 내용을 다이얼로그로 바로 열람할 수 있습니다.

![Checking the custom lint](/img/module-06/module-06-4.png)]

### 5. 린트 이슈 해결 (Compliance Fix)

규칙을 준수하도록 `DELETE` 요청과 명세 정의를 제거합니다.

1. **Collection** 탭에서 `Delete an account` 요청을 삭제합니다.
2. **Spec** 탭에서 `/accounts/{account_id}` 아래의 `delete` operation을 제거합니다.
3. 하단 린트 패널에서 에러가 사라지고 **No lint problems** 상태가 되는지 확인합니다.

![Solve the lint error](/img/module-06/module-06-5.png)]

### 6. 컨텍스트를 담은 커밋 및 `main` 브랜치 병합

#### 6-1. 변경 사항 커밋 및 푸시 (Insomnia UI)

1. Insomnia 좌측 하단 **Git(Sync)** 메뉴를 클릭하고 **Commit**을 선택합니다.
2. 변경 목록에 `.spectral.yaml`, 수정된 OpenAPI Spec, 삭제된 `Delete an account` 요청이 표시되는지 확인하고 모두 스테이징(Stage)합니다.
3. **Commit Message**에 아래 메시지를 입력합니다.
   - `feat!: remove DELETE /accounts/{account_id} to meet API compliance`
   - 메시지 타입 뒤의 `!`는 **Breaking Change**를 의미합니다(Conventional Commits).
4. **Commit and push** 버튼을 클릭하여 `feature/custom-spectral-rules` 원격 브랜치에 반영합니다.

#### 6-2. `main` 브랜치로 병합 (Insomnia UI 또는 GitHub PR)

**방법 A: GitHub Pull Request로 병합 (권장)**

1. GitHub 저장소로 이동하여 **Pull requests** → **New pull request**를 클릭합니다.
2. Base 브랜치를 `main`, Compare 브랜치를 `feature/custom-spectral-rules`로 선택합니다.
3. PR 설명에 적용한 API 표준(`no-delete-accounts`)과 버전이 `2.0.0`으로 올라간 이유를 기록한 뒤 PR을 생성하고 **Merge pull request**로 병합합니다.
4. Insomnia로 돌아와 좌측 하단 **Git(Sync)** 메뉴 → **Branches**에서 `main` 브랜치를 **Checkout**합니다.
   - `main` 체크아웃 직후 **Commit** 창에 미커밋 변경이 남아 있다면 파일 옆 뒤로가기 아이콘(**Discard**)으로 정리합니다.
5. **Git(Sync)** 메뉴 → **Pull**을 클릭하여 병합된 최신 `main` 브랜치를 로컬에 반영합니다.

**방법 B: Insomnia UI에서 직접 병합**

1. Insomnia 좌측 하단 **Git(Sync)** 메뉴 → **Branches**를 엽니다.
2. `main` 브랜치의 **Checkout**을 클릭하여 전환합니다.
   - `main`에 미커밋 변경이 남아 있다면 **Commit** 창에서 파일 옆 뒤로가기 아이콘(**Discard**)을 수행합니다.
3. 다시 **Branches**에서 `feature/custom-spectral-rules`의 **Merge** 버튼을 클릭합니다.
4. 병합이 완료되면 **Git(Sync)** 메뉴 → **Push**를 클릭하여 원격 `main` 브랜치에 반영합니다.

## 확인

- `feature/custom-spectral-rules` 브랜치에서 작업하고 `info.version`을 `2.0.0`으로 업데이트함
- `resources/module-06/.spectral.yaml`을 확인하고 Spec 에디터에 업로드하여 **Custom Ruleset**이 적용됨
- `no-delete-accounts` 린트 에러를 확인하고 `Delete an account` 요청 및 `delete` operation을 제거해 에러를 해소함
- `feat!:` 커밋 메시지로 푸시한 뒤 `main` 브랜치로 PR을 병합함
