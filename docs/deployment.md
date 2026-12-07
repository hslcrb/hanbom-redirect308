# 배포 구성

## 현재 구성

- 저장소: `hslcrb/hanbom-redirect308`, 공개 저장소
- Worker: `hanbom-redirect308`
- 운영 브랜치: `main`
- 빌드: `npm run check && npm run audit && npm run build`
- 배포: `npm run deploy`, 내부 명령 `cf deploy --prebuilt`
- Node.js: `.node-version` 및 Workers Builds의 `NODE_VERSION=24.22.3`
- GitHub Actions, 스케줄 폴링, 별도 배포 webhook 서버: 사용하지 않음

Workers Builds의 저장소 연결은 `main` 푸시를 직접 받아 검사와 배포를 실행합니다. 다른 브랜치나 공개 PR에 운영 배포 자격 증명을 제공하는 트리거는 만들지 않습니다.

## 최소 빌드

`cloudflare.config.ts`가 Worker 설정의 원본입니다. 여섯 호스트 이름은 `config/domains.json`을 읽어 구성합니다. `scripts/build.mjs`는 다음 파일을 만듭니다.

```text
.cloudflare/output/v1/config.json
.cloudflare/output/v1/workers/default/worker.config.json
.cloudflare/output/v1/workers/default/bundle/worker.js
```

Worker는 이미 표준 ES 모듈이므로 TypeScript 변환이나 프론트엔드 번들러가 필요하지 않습니다. 배포 도구는 잠금 파일에 고정된 Cloudflare CLI를 사용합니다. `.cloudflare/` 생성물과 `node_modules/`는 커밋하지 않습니다.

## 새로 설치하는 운영자를 위한 절차

1. 자신의 GitHub 저장소로 복제하고 도메인 목록을 자신의 소유 호스트로 교체합니다.
2. `npm ci`, `npm run check`, `npm run audit`, `npm run build`를 실행합니다.
3. `npm run deploy -- --dry-run`으로 결과를 확인합니다.
4. 자신의 Cloudflare 계정으로 `npx cf auth login` 후 Worker를 배포합니다. CI에서는 Cloudflare가 관리하는 API 토큰을 사용합니다.
5. Cloudflare Workers Builds에서 저장소를 연결하고 운영 브랜치를 `main`, 루트를 `/`, 빌드·배포 명령을 위 값으로 설정합니다.
6. `NODE_VERSION`과 `CLOUDFLARE_ACCOUNT_ID`를 해당 계정에 맞게 설정합니다. `CF_SEND_TELEMETRY=false`는 배포 CLI의 사용량 전송을 끕니다.
7. Custom Domain마다 실제 HTTPS 연결과 308·Location을 확인합니다. 연결 API 성공만으로 인증서 발급까지 완료됐다고 판단하지 않습니다.
8. `main`에 변경을 푸시하고 Builds의 커밋 SHA, 성공 결과, 실제 Worker 배포와 응답을 함께 확인합니다.

접속 호스트를 유지하려면 도메인 목록을 원본 설정과 일치시켜야 합니다. 신규 최상위 도메인은 이 저장소에서 생성할 수 없습니다.

## 자격 증명

Cloudflare Workers Builds가 관리하는 배포 자격 증명을 사용하며, 토큰 값은 저장소·문서·빌드 스크립트에 포함하지 않습니다. 이번 연결에는 계정에서 이미 사용할 수 있는 관리형 빌드 토큰을 재사용했습니다. 새 전용 토큰을 발급하려면 연결 계정에 해당 토큰 관리 권한이 필요합니다. 토큰 이름과 권한 범위 변경은 실제 계정 설정에서 관리하세요.

포크 운영자는 자신의 계정과 자격 증명을 설정해야 합니다. 원 저장소의 자격 증명을 가져다 쓸 수 없습니다. 운영 토큰에는 필요한 Workers 배포 및 도메인 관리 범위만 허용하는 구성을 권장합니다.

## 검증과 복구

`npm run smoke`는 기본 호스트의 리디렉트를 따라가지 않고 상태와 보안 헤더를 확인합니다. 실제 목적지 문서까지 확인하려면 먼저 단일 응답의 Location을 확인한 뒤 브라우저에서 열어 확인하세요. 다른 별칭도 별도로 TLS 검증이 필요합니다.

문제가 있으면 문제가 생긴 변경을 Git에서 되돌리고 `main`에 반영해 재배포하거나, Cloudflare의 정상 버전으로 롤백합니다. `Cache-Control: no-store`를 유지하므로 새 목적지나 수정 응답을 브라우저에서 다시 받을 수 있습니다.

## 공식 자료

- [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/)
- [Builds configuration](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/)
- [Cloudflare CLI projects](https://developers.cloudflare.com/cf/projects/)
- [Custom Domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)
