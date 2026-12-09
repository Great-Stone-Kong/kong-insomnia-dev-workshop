---
title: "Kong Insomnia 소개"
---

Academy 코드: `KDLL-231`

## 목적

Kong Insomnia 13.5.0의 역할과 UI 구조를 파악하고, 이 워크숍에서 다루는 설계·테스트·자동화·모킹·시크릿 흐름의 위치를 확인합니다.

## 사전 조건

- Insomnia **13.5.0** 설치
- 워크숍 저장소를 로컬에 클론할 수 있는 환경 (다음 모듈에서 사용)

## 랩

없음 (제품 개요)

## Insomnia 개요

Kong Insomnia는 API를 설계·호출·테스트·협업하는 **협업형 API IDE**입니다. 요청을 보내는 HTTP 클라이언트에 그치지 않고, OpenAPI 명세(Spec), 환경 변수, 테스트, Git 동기화, Mock, 시크릿/Vault 연동까지 한 워크스페이스에서 이어 갑니다.

이 워크숍은 Insomnia **13.5.0**을 기준으로 합니다. 이전 버전에서 쓰이던 별도 Design Document 워크스페이스 대신, **API Collection** 안의 **Spec** 탭에서 OpenAPI를 작성합니다.

## 13.5 하이라이트 (워크숍 관련)

| 기능 | 이 워크숍에서의 의미 |
|---|---|
| API Collection + Spec | 컬렉션 하나당 OpenAPI 명세 1개. Module 03에서 Spec 탭에 Accounts API를 작성합니다. |
| Collection-level Auth / Headers / Scripts / Docs | 폴더 없이도 컬렉션 상단에서 공통 Auth·Headers·Scripts·Docs를 두고 하위 요청이 상속합니다 (Module 04). |
| OpenAPI 3.1 / 3.2 | Spec 편집기에서 최신 OpenAPI를 작성·린트합니다 (Module 03, 06). |
| Lint → CLI 힌트 | Spec 탭에서 린트하면 동일한 `inso lint spec` CLI 명령을 UI에서 확인할 수 있습니다 (Module 06–07). |
| Local encryption | 로컬 DB의 민감 필드가 암호화됩니다. Inso CLI로 비밀값을 읽을 때 `INSOMNIA_ENCRYPTION_KEY` / `--encryption-key`가 필요할 수 있습니다. |
| Confidential env vars | 환경 변수에 기밀(마스킹) 값을 둘 수 있습니다 (13.4+). |
| Git Sync | 프로젝트를 Git 저장소와 연결하고 `.insomnia` YAML로 자산을 버전 관리합니다 (Module 02, 07). |
| Mocks | 응답의 Mock 탭 또는 self-hosted mockbin으로 목 서버를 만듭니다 (Module 08). |
| Secrets / Vault | 시크릿과 Vault 연동으로 자격 증명을 분리합니다 (Module 09). |

## 멘탈 모델: Workspace · Project · Collection

1. **Organization / Workspace** - Insomnia에 로그인한 조직(또는 Personal) 공간입니다. 왼쪽 사이드바에서 프로젝트를 모아 둡니다.
2. **Project** - 저장 방식(Local Vault, Git Sync, Cloud 등)을 고르는 단위입니다. 이 워크숍은 **Git Sync**로 실습 저장소와 맞춥니다.
3. **API Collection** - 프로젝트 안의 작업 단위입니다. Spec(OpenAPI), 생성된 요청, Environments, Tests, Collection-level Auth/Headers/Scripts/Docs를 한곳에 둡니다.

요청(Request)은 컬렉션(또는 폴더) 아래에 두고, 환경 변수는 Environments에서 `base_url` 같은 값을 바꿉니다.

## UI 위치: Spec · Collection · Tests · Environments

API Collection을 열면 상단(또는 컬렉션 화면)에서 다음을 전환합니다.

| 영역 | 역할 |
|---|---|
| **Spec** | OpenAPI YAML/JSON 편집, 린트, 미리보기, Generate → Requests |
| **Collection** (요청 트리) | 폴더·요청 목록, Auth/Headers/Scripts/Docs, 전송·응답 |
| **Tests** | 컬렉션/폴더/요청 단위 테스트 스위트 |
| **Environments** | Base / Sub 환경, `base_url`, confidential 변수 |

홈/웰컴 화면에서는 Create로 API Collection을 만들고, Import로 기존 명세나 내보내기 파일을 가져올 수 있습니다.

![Module 01 웰컴 또는 홈 화면](/img/module-01/module-01-1.png)

![Module 01 Create API Collection](/img/module-01/module-01-2.png)

![Module 01 Spec / Collection / Tests 탭](/img/module-01/module-01-3.png)

## 워크숍 맵

| 모듈 | 랩 | 초점 |
|---|---|---|
| 01 소개 | 없음 | Insomnia 13.5 제품 투어 |
| 02 프로젝트·Git | `labs/accounts-service` | 서비스 기동, Git Sync, `base_url` |
| 03 API 설계 | accounts | Spec 탭에서 OpenAPI 작성 |
| 04 컬렉션·스크립트 | accounts | Collection Auth/Headers/Scripts |
| 05 테스트 | accounts | Tests 탭 |
| 06 Spectral 린트 | accounts | 커스텀 린트 |
| 07 Inso · CI/CD | accounts | `.insomnia` + Inso CLI |
| 08 모킹 | `labs/transactions-service` | Mock / mockbin |
| 09 시크릿·협업 | transactions | Vault · secrets |

**Modules 1–7**은 Accounts API(`localhost:8081`)를, **Modules 8–9**는 Transactions 스택(`8082` 등)을 사용합니다.

## 실습 단계

### 1. 버전 확인

1. Insomnia를 실행합니다.
2. macOS: 메뉴 **Insomnia → About Insomnia**. Windows/Linux: **Help → About** (또는 Preferences의 앱 버전).
3. 버전이 **13.5.0**인지 확인합니다. 다르면 이 워크숍 UI 라벨과 다를 수 있으므로 13.5.0으로 맞춥니다.

### 2. 홈과 Create 확인

1. 웰컴/홈에서 최근 프로젝트와 **Create** / **Import**를 찾습니다.
2. **Create → API Collection** 경로를 열어 두었다가 닫아도 됩니다. 실제 프로젝트·컬렉션 생성은 Module 02에서 진행합니다.

### 3. 탭 위치 확인 (선택)

이미 열어 둔 컬렉션이 있으면 **Spec**, 요청 트리(Collection), **Tests**, **Environments**가 보이는지 확인합니다. 없으면 Module 02에서 컬렉션을 만든 뒤 다시 확인합니다.

## 확인

- [ ] Insomnia 버전이 **13.5.0**이다.
- [ ] Workspace → Project → API Collection 관계를 설명할 수 있다.
- [ ] Spec / Collection / Tests / Environments가 어디에 있는지 안다.
- [ ] Modules 1–7은 accounts, 8–9는 transactions라는 맵을 안다.
