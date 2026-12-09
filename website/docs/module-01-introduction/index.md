---
title: "Kong Insomnia 소개"
---

Academy 코드: `KDLL-231`

## 목적

Kong Insomnia의 기능·이점과 Desktop App / Inso CLI 역할, IDE 레이아웃, Environments, 보안 기본을 파악합니다. 이후 모듈의 설계·디버그·테스트·CI 흐름의 위치를 확인합니다.

## 사전 조건

- Insomnia **13.5.0** 설치
- 워크숍 저장소를 로컬에 클론할 수 있는 환경 (Module 02부터 사용)

## 랩

없음 (제품 개요)

## 모듈 개요

이 모듈은 Insomnia 기능과 이점을 높은 수준에서 정리합니다.

다루는 주제:

- Insomnia Features & Benefits
- Two Tools: Desktop App + Inso CLI
- Enterprise Features Overview
- Insomnia Layout: IDE Structure
- Insomnia Environments
- Security Considerations

![Module Overview](/img/module-01/module-01-overview.png)

## Insomnia란

Kong Insomnia는 현대 API 워크플로를 위한 **협업형 IDE**입니다.

- 잘 정의되고 소비 가능한 API를 빠르게 반복 생산합니다.
- **Design · Debug · Test · Document**를 단일 인터페이스에서 수행합니다.
- 개인 개발과 팀 협업을 모두 지원합니다.

이 워크숍은 Insomnia **13.5.0**을 기준으로 합니다. OpenAPI는 **API Collection**의 **Spec** 탭에서 작성합니다.

![What is Insomnia](/img/module-01/module-01-1.png)

## API 개발의 세 단계

| 단계 | 내용 |
|---|---|
| **Design** | API Spec을 작성하고 린트·즉시 피드백을 받습니다. |
| **Debug** | 요청을 보내고 응답을 검사합니다. REST, SOAP, gRPC, GraphQL, MCP를 지원합니다. |
| **Test** | 테스트 스크립트를 작성하고 에디터에서 결과를 확인하며, **Inso CLI**로 CI/CD에서 자동화합니다. |

![3 Vital Stages](/img/module-01/module-01-3.png)

## 두 가지 도구: Desktop App + Inso CLI

| 도구 | 역할 |
|---|---|
| **Desktop App** | GUI로 API를 설계·디버그합니다. |
| **Inso CLI** | CI/CD·APIOps 파이프라인에서 린트·테스트·컬렉션 실행을 자동화합니다. |

설치는 조직 소프트웨어 센터 또는 [공식 다운로드](https://insomnia.rest/) / Inso 설치 안내를 따릅니다. 이 워크숍은 Desktop **13.5.0**과 맞춘 Inso **13.5.0**을 권장합니다.

로그인 시 이점:

- 여러 프로젝트를 관리하고 **Git Sync**를 사용할 수 있습니다.
- Git 또는 Cloud Sync로 공유 프로젝트에서 협업합니다.
- Enterprise에서는 **SSO (OIDC/SAML)** 로 접근합니다.

![Desktop App and Inso CLI](/img/module-01/module-01-two-tools.png)

## Enterprise 기능 개요

이후 모듈에서 다루는 Enterprise 관련 항목입니다.

| 기능 | 설명 |
|---|---|
| **Organisations** | 관련 프로젝트와 팀을 묶습니다. |
| **RBAC** | 역할 기반 접근 제어 |
| **Mocking** | Cloud 및 Self-hosted (요청 제한 완화) |
| **Secrets Management** | HashiCorp Vault, AWS Secrets Manager, Azure Key Vault, GCP Secret Manager |
| **Data Residency** | 자산을 local / Git / cloud 중 어디에 둘지 지정 |
| **SSO & Access Control** | SAML/OIDC, SCIM, invite·도메인 제한 |

![Enterprise Features](/img/module-01/module-01-enterprise.png)

## IDE 레이아웃

API Collection을 열면 상단에서 다음을 전환합니다.

| 영역 | 역할 |
|---|---|
| **Spec** | OpenAPI YAML/JSON 편집, 린트, 미리보기, Generate → Requests |
| **Collection** | 폴더·요청, Auth / Headers / Scripts / Docs, 전송·응답 |
| **Tests** | 테스트 스위트 |
| **Environments** | Base / Sub 환경, `base_url`, confidential 변수 |

13.5에서는 컬렉션 수준 Auth · Headers · Scripts · Docs를 두고 하위 요청이 상속합니다 (Module 04).

멘탈 모델:

1. **Organization / Workspace** - 조직 또는 Personal 공간
2. **Project** - Local / Git Sync / Cloud 등 저장 방식 (이 워크숍은 Git Sync)
3. **API Collection** - Spec · 요청 · Environments · Tests 단위

## Environments

환경은 변수를 **한 번 정의**하고 요청에서 동적으로 참조합니다. URL·토큰·API 키를 개별 요청에 하드코딩하지 않습니다.

| 종류 | 설명 |
|---|---|
| **Global Environment** | 프로젝트 안 여러 컬렉션이 공유하는 공통 설정 |
| **Base Environment** | 컬렉션의 기본 공유 설정 |
| **Sub-Environments** | local-dev / staging / production 등 단계별 설정 (Shared 또는 Private) |

Shared(Global·Base 및 Shared Sub)는 Git 또는 Cloud Sync로 팀과 동기화됩니다. **Private** 환경은 로컬에만 두고 Sync에 올리지 않습니다.

![Insomnia Environments](/img/module-01/module-01-environments.png)

### 환경 사용 방식

- API base URL 정의 (예: `{{ _.base_url }}` 또는 `{{ base_url }}`)
- 인증 토큰·자격 증명을 동적으로 설정
- 리전, 버전, 역할 등 매개변수화

예시:

```json
{
  "base_url": "http://localhost:8081",
  "api_key": "super-secret-key"
}
```

Insomnia는 OpenAPI `servers` 블록에서 환경을 자동 생성할 수 있습니다. 생성된 환경 이름은 프로젝트에 맞게 바꿉니다.

![How Environments Are Used](/img/module-01/module-01-env-usage.png)

## 보안 고려사항

- 민감 값은 **Private Environments** 또는 외부 Vault에 둡니다.
- 시크릿 타입·Private 환경으로 Git에 비밀값이 커밋되지 않게 합니다.
- Enterprise Vault 연동은 Module 09(Secrets)에서 다룹니다.

환경이 주는 효과:

- API 단계(local / staging / prod)를 빠르게 전환
- 자격 증명·설정을 안전하게 관리
- 요청을 재사용하기 쉽게 유지하고 팀 협업을 단순화

![Security Considerations](/img/module-01/module-01-security.png)

## 워크숍 맵

| 모듈 | 랩 | 초점 |
|---|---|---|
| 01 소개 | 없음 | 기능·도구·환경·보안 개요 |
| 02 프로젝트·Git | `labs/accounts-service` | 서비스 기동, Git Sync, `base_url` |
| 03 API 설계 | `labs/accounts-service` | Spec 탭 OpenAPI |
| 04 컬렉션·스크립트 | `labs/accounts-service` | Collection Auth/Headers/Scripts |
| 05 테스트 | `labs/accounts-service` | Tests |
| 06 Spectral 린트 | `labs/accounts-service` | 커스텀 린트 |
| 07 Inso · CI/CD | `labs/accounts-service` | Inso CLI |
| 08 모킹 | `labs/transactions-service` | Mock / mockbin |
| 09 시크릿·협업 | `labs/transactions-service` | Vault · secrets |

**Modules 1–7**은 Accounts API(`localhost:8081`), **Modules 8–9**는 Transactions 스택을 사용합니다.

## 실습 단계

### 1. 버전 확인

1. Insomnia를 실행합니다.
2. macOS: **Insomnia → About Insomnia**. Windows/Linux: **Help → About**.
3. 버전이 **13.5.0**인지 확인합니다.

### 2. 로그인

1. Email 또는 SSO로 로그인합니다.
2. 계정이 없으면 생성합니다. Scratch Pad만 쓰면 Git Sync 실습과 달라질 수 있습니다.

### 3. 홈·Create 확인

1. 홈에서 **Create** / **Import**를 확인합니다.
2. **Create → API Collection** 경로만 열어 보고, 실제 생성은 Module 02에서 진행합니다.

## 요약과 다음 단계

- Insomnia는 Design · Debug · Test를 아우르는 API IDE입니다.
- Desktop App과 Inso CLI 두 도구로 GUI와 자동화를 나눕니다.
- Environments로 유연하고 안전한 협업 워크플로를 구성합니다.
- Enterprise 기능(Git Sync, RBAC, mocking, secrets 등)은 이후 모듈에서 실습합니다.

![Summary](/img/module-01/module-01-summary.png)

**다음:** [Module 02 프로젝트 설정과 Git 연동](/docs/module-02-project-setup-git/)

## 확인

- [ ] Insomnia 버전이 **13.5.0**입니다.
- [ ] Desktop App과 Inso CLI의 역할을 구분합니다.
- [ ] Design · Debug · Test 세 단계를 설명할 수 있습니다.
- [ ] Global / Base / Sub · Shared / Private 환경 차이를 이해합니다.
- [ ] 민감 값은 Private 환경 또는 Vault에 둔다는 점을 확인합니다.
