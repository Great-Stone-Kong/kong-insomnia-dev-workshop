---
title: "워크숍 소개"
---

이 워크숍은 **Kong Insomnia 13.5.0**으로 API를 설계하고, 테스트하며, 자동화하는 개발자 실습입니다. OpenAPI 명세, 컬렉션·스크립팅, 테스트, Spectral 린트, Inso CLI와 CI/CD, 모킹, Git 연동, 시크릿 협업까지 한 흐름으로 다룹니다.

원 교육 내용은 Kong Academy의 [(KDAC-203) Kong Insomnia for Developers](https://education.konghq.com/learning-journey-progression/journey/edbbf9c2-8463-45c2-a042-1fa72a8ca1b2)입니다.

## 대상

- Insomnia로 API 설계·검증을 처음 체계화하는 백엔드·풀스택 개발자
- 컬렉션 테스트와 Inso CLI를 CI에 연결하려는 QA·플랫폼 엔지니어
- Git 기반 협업과 시크릿 관리를 Insomnia 워크플로에 넣는 팀

## 사전 준비

| 항목 | 요구 |
|---|---|
| Insomnia | **13.5.0** (`/Applications/Insomnia.app` 등) |
| Docker | 랩 서비스 기동 |
| Node.js | Inso CLI 설치·실행 (필요 시) |
| Git | 프로젝트 동기화·버전 관리 |

## 랩 맵

| 모듈 | 랩 경로 |
|---|---|
| 01–07 | [`labs/accounts-service`](https://github.com/Great-Stone-Kong/kong-insomnia-dev-workshop/tree/main/labs/accounts-service) |
| 08–09 | [`labs/transactions-service`](https://github.com/Great-Stone-Kong/kong-insomnia-dev-workshop/tree/main/labs/transactions-service) |

모듈 09의 Vault 데모는 Academy 자료에 있는 로컬 `root` 토큰을 사용합니다. 워크숍 로컬 데모 전용이며, 운영 시크릿으로 쓰지 않습니다.

## 시간표

| 모듈 | 제목 | Academy | 시간 |
|---|---|---|---|
| [01](/docs/module-01-introduction) | Introduction to Kong Insomnia | KDLL-231 | ~20분 |
| [02](/docs/module-02-project-setup-git) | Project Setup & Git Integration | KDLL-232 | ~25분 |
| [03](/docs/module-03-api-design) | Designing an API Specification | KDLL-233 | ~30분 |
| [04](/docs/module-04-collections-scripting) | Collections and Scripting | KDLL-234 | ~30분 |
| [05](/docs/module-05-testing) | Testing APIs | KDLL-235 | ~30분 |
| [06](/docs/module-06-spectral-linting) | Custom Linting with Spectral | KDLL-236 | ~25분 |
| [07](/docs/module-07-inso-cicd) | CI/CD Testing with Inso CLI | KDLL-237 | ~30분 |
| [08](/docs/module-08-mocking) | Mocking with Insomnia | KDLL-238 | ~25분 |
| [09](/docs/module-09-secrets-collaboration) | Secrets and Secure Collaboration | KDLL-239 | ~25분 |

합계 약 4시간입니다.

## 사이트

게시 후 문서는 GitHub Pages에서 제공합니다.

https://great-stone-kong.github.io/kong-insomnia-dev-workshop/

로컬 미리보기:

```bash
cd website
npm ci
npm start
```

## 진행 순서

1. [Module 01](/docs/module-01-introduction)부터 순서대로 진행합니다.
2. 모듈 01–07은 `labs/accounts-service`를 Docker로 기동한 뒤 실습합니다.
3. 모듈 08–09는 `labs/transactions-service`로 전환합니다.
4. 각 모듈의 스크린샷 슬롯은 이후 콘텐츠 작업에서 채워집니다.
