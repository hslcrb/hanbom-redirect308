# 한봄 바로가기 · hanbom-redirect308

[![License: GPL v3 or later](https://img.shields.io/badge/License-GPL--3.0--or--later-blue.svg)](LICENSE)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-F38020?logo=cloudflare&logoColor=white)](https://developers.cloudflare.com/workers/)
[![HTTP 308](https://img.shields.io/badge/HTTP-308%20Permanent%20Redirect-166534)](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4.9)
[![Runtime dependencies](https://img.shields.io/badge/runtime_dependencies-0-167D8D)](package.json)
[![Last commit](https://img.shields.io/github/last-commit/hslcrb/hanbom-redirect308)](https://github.com/hslcrb/hanbom-redirect308/commits/main)
[![GitHub stars](https://img.shields.io/github/stars/hslcrb/hanbom-redirect308?style=flat)](https://github.com/hslcrb/hanbom-redirect308/stargazers)

복잡한 도메인 주소 입력은 그만! 이제 한봄고로 바로 이동하세요.

**[한봄.rhee.life](https://xn--4n3b585b.rhee.life/) → [한봄고등학교 공식 홈페이지](https://hanbom-h.goesw.kr/hanbom-h/main.do)**

화면을 먼저 띄우거나 JavaScript를 실행하지 않습니다. Cloudflare가 접속 즉시 HTTP **308 Permanent Redirect**를 반환합니다. 이 프로젝트는 학교에서 운영하거나 승인한 공식 서비스가 아닌 개인의 오픈소스 편의 도구입니다.

**작은 생활 편의 기술을 누구나 읽고, 배우고, 고쳐 쓸 수 있도록 공개합니다.** 동작하는 소스와 함께 테스트, 배포 설정, 문제를 해결한 개발 과정도 공유합니다. 자신의 환경에 맞게 활용하려면 아래 실행 방법과 GPL 조건을 확인하세요.

## 접속 주소

| 표시 주소 | 용도 |
| --- | --- |
| [dev.redirect.hanbom.rhee.life](https://dev.redirect.hanbom.rhee.life/) | 요청된 기본 주소 |
| [한봄.rhee.life](https://xn--4n3b585b.rhee.life/) | 가장 짧은 완성형 한글 별칭 |
| [한봄.고.rhee.life](https://xn--4n3b585b.xn--299a.rhee.life/) | 한글 별칭 |
| [한봄.고등학교.rhee.life](https://xn--4n3b585b.xn--299a9h35rem0b.rhee.life/) | 한글 별칭 |
| [한.봄.rhee.life](https://xn--6q8b.xn--4n3b.rhee.life/) | 한글 별칭 |
| [ㅎㅂ.ㄱ.rhee.life](https://xn--5pdv.xn--ypd.rhee.life/) | 초성 별칭, 클라이언트 호환성 실험용 |

주소의 연결·TLS 검증 결과는 [도메인 문서](docs/domains.md)와 [개발기](DEVELOPMENT.md)에 기록합니다. 특히 초성 별칭은 완성형 한글 주소와 같은 호환성을 보장하지 않습니다.

`한봄.고`, `한봄.고등학교`, `한.봄`, `ㅎㅂ.ㄱ`만으로는 공용 인터넷 주소가 되지 않습니다. 2026-12-07 확인한 IANA 루트 목록에는 `.고`, `.고등학교`, `.봄`, `.ㄱ`이 위임되어 있지 않아, 소유 도메인 `rhee.life` 아래에 별칭을 구성했습니다. 한글 DNS 표현에는 **Punycode**를 사용하며 Base64와 다릅니다. [근거와 대응표](docs/domains.md)

## 동작과 보안

| 요청 | 응답 |
| --- | --- |
| GET 또는 HEAD, 모든 경로 | 308, 고정된 공식 홈페이지로 이동 |
| POST·PUT·PATCH·DELETE·OPTIONS 등 | 405, `Allow: GET, HEAD`, 이동하지 않음 |
| `?next=`, `?url=`, `X-Forwarded-Host` 등 | 목적지에 영향을 주지 않음 |

목적지는 `https://hanbom-h.goesw.kr/hanbom-h/main.do#` 하나로 고정됩니다. 맨 끝의 빈 `#`는 기존 주소의 fragment를 학교 페이지에 넘기지 않기 위한 장치이며, 실제 HTTP 요청 문서는 `/hanbom-h/main.do`로 동일합니다.

- 요청 본문을 읽거나 학교 서버로 전달하지 않습니다.
- Worker는 학교 사이트를 프록시하거나 외부 서버에 요청하지 않습니다.
- HTML·JavaScript·쿠키·데이터베이스·런타임 외부 의존성이 없습니다.
- `no-store`로 오래된 308 저장을 막고, `no-referrer`로 참조 주소 전송을 억제합니다.
- HTTPS, 호스트 단위 HSTS, CSP, `nosniff`, 프레임 차단 헤더를 사용합니다.

적용 범위와 제보 방법은 [SECURITY.md](SECURITY.md)를 참고하세요.

## 실행과 검증

Node.js **24.22.3**을 기준으로 검증했습니다. 지원 엔진 범위는 [package.json](package.json)의 `engines`를 따릅니다.

```sh
npm ci
npm run check
npm run dev
```

`npm run dev`는 `http://127.0.0.1:8787`에서 같은 핸들러를 실행하는 작은 Node 미리보기 서버입니다. Cloudflare 런타임 자체를 에뮬레이션하지 않습니다. 브라우저로 접속하면 실제 학교 사이트로 이동하므로, 헤더를 보려면 다음처럼 확인합니다.

```sh
curl -I http://127.0.0.1:8787/
```

배포 파일 생성과 업로드 전 확인:

```sh
npm run build
npm run deploy -- --dry-run
```

`cloudflare.config.ts`를 원본으로 단일 모듈용 **Cloudflare Build Output v1**을 생성합니다. 번들러 없이 소스를 그대로 복사하고 `cf deploy --prebuilt`로 배포합니다. 배포 후 `npm run smoke`로 실제 서비스의 GET·HEAD·쿼리 변조 방지·POST 차단을 검사합니다.

## 자동 배포

**GitHub `main` 변경 → Cloudflare Workers Builds → 검사 → 배포**

| 설정 | 값 |
| --- | --- |
| 저장소 | `hslcrb/hanbom-redirect308` |
| 운영 브랜치 | `main` |
| 빌드 명령 | `npm run check && npm run audit && npm run build` |
| 배포 명령 | `npm run deploy` |
| Cloudflare CLI | `cf@1.0.0-rc.7`, 잠금 파일 포함 |
| GitHub Actions | 사용하지 않음 |
| PR·기타 브랜치 운영 배포 | 사용하지 않음 |
| `workers.dev`·미리보기 URL | 비활성화 |

검사·고위험 의존성 감사·빌드가 실패하면 해당 변경을 운영으로 올리지 않습니다. 연결 설정과 재현 방법은 [배포 문서](docs/deployment.md), 실제 빌드·배포 검증 결과는 [개발기](DEVELOPMENT.md)에 남깁니다.

## 라이선스와 명칭

이 프로젝트의 코드를 **GNU GPL v3.0 or later (`GPL-3.0-or-later`)**로 공개합니다. 누구나 열람·학습·실행·수정·재배포할 수 있으며 상업적 사용도 가능합니다. 재배포할 때는 GPL 조건에 따라 저작권·라이선스 고지를 유지하고 해당 소스를 제공해야 합니다.

공개한 코드를 이용하는 사람이 조건을 확인할 수 있도록 [라이선스 안내](docs/licensing.md)에 적용 범위를 정리했습니다. 전문은 [LICENSE](LICENSE)를 확인하세요.

학교명은 이동 대상을 식별하기 위해 사용합니다. 학교·기관의 교표, 로고, 사진, 홈페이지 콘텐츠를 저장소에 복제하지 않았으며, 제3자 상표에 대한 사용 권한을 GPL로 부여하지 않습니다. [LICENSE](LICENSE) · [NOTICE](NOTICE)

## 개발 기록

[개발기 전체](DEVELOPMENT.md) · [첫 구현 및 배포 기록](docs/development/2026-12-07.md) · [도메인 설계](docs/domains.md) · [보안 정책](SECURITY.md)
