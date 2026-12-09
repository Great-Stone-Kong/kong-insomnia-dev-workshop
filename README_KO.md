# Kong Insomnia Developer Workshop

**Kong Insomnia 13.5.0** 기준 실습 워크숍입니다. API 설계, 컬렉션, 테스트, Spectral 린트, Inso CLI / CI/CD, 모킹, Git 연동, 시크릿 협업을 다룹니다.

- **실습 사이트 (GitHub Pages):** https://great-stone-kong.github.io/kong-insomnia-dev-workshop/
- 기본 언어: **한국어** (`ko`) · English locale 전환 지원
- 문서 소스: [`website/`](./website/) (Docusaurus 3.10.2)

## 목적

실습자가 Insomnia 워크플로를 로컬 랩 서비스 두 개(`accounts-service`, `transactions-service`)에 대해 끝까지 수행합니다.

## 실습자 저장소

기준 템플릿: https://github.com/Great-Stone-Kong/kong-insomnia-dev-workshop

1. **Use this template**으로 `kong-insomnia-dev-workshop-<이니셜>` 저장소를 만듭니다.
2. 클론한 뒤 Accounts 랩은 `labs/accounts-service`에서 기동합니다.

```bash
cd labs/accounts-service
docker compose up -d
```

## 구조

| 경로 | 역할 |
|---|---|
| [`website/`](./website/) | 실습 문서 사이트 (Docusaurus, ko/en) |
| [`labs/accounts-service/`](./labs/accounts-service/) | 모듈 01–07 랩 서비스 |
| [`labs/transactions-service/`](./labs/transactions-service/) | 모듈 08–09 랩 서비스 (모킹, Vault 시크릿) |

## 대상

Insomnia와 Inso CLI로 API를 설계·테스트·자동화하는 개발자 및 QA 엔지니어입니다.

## 랩

| 랩 | 모듈 | 내용 |
|---|---|---|
| Accounts | 01–07 | OpenAPI, 컬렉션, 테스트, Spectral, Inso CI |
| Transactions | 08–09 | 모킹; Vault 데모는 Academy 자료의 로컬 `root` 토큰을 사용합니다 (워크숍 로컬 데모 전용) |

## 로컬 문서 사이트 실행

```bash
cd website
npm ci
npm start
```
