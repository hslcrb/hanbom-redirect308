# 보안 정책

이 서비스는 한봄고등학교 공식 홈페이지로 이동시키는 고정 리디렉터입니다.

## 보안 경계

| 항목 | 동작 |
| --- | --- |
| 목적지 | 코드에 고정한 `https://hanbom-h.goesw.kr/hanbom-h/main.do#` |
| 허용 메서드 | GET, HEAD |
| 그 밖의 메서드 | 405, `Allow: GET, HEAD`, Location 없음 |
| 사용자 경로·쿼리·헤더 | 목적지 결정에 사용하지 않음 |
| 요청 본문 | 읽거나 전달하지 않음 |
| 외부 통신 | Worker에서 fetch, 프록시, 원격 코드 로딩을 수행하지 않음 |
| 브라우저 코드·저장 | HTML/JavaScript, 쿠키, localStorage 없음 |
| 캐시 | `Cache-Control: no-store`로 오래된 308 저장 방지 |
| 참조 주소 | `Referrer-Policy: no-referrer` |
| fragment | 고정 Location 끝의 빈 `#`로 기존 fragment 상속 방지 |

CSP의 기본 리소스·폼·프레임 정책을 차단하고 `nosniff`, `X-Frame-Options: DENY`, 해당 호스트에만 적용되는 HSTS를 설정합니다. 전체 `rhee.life`의 HSTS 정책은 변경하지 않습니다.

이 설계는 열린 리디렉트, 입력 반사, 요청 본문 중계 같은 이 서비스 자체의 공격 경로를 줄입니다. 방문자의 컴퓨터에 이미 설치된 악성코드를 제거하거나, 학교 홈페이지의 보안을 대신 보장하지는 않습니다.

## 배포와 개인정보

운영 코드에는 런타임 비밀값·데이터베이스·수집 기능이 없습니다. Cloudflare는 서비스를 제공하기 위해 네트워크 메타데이터를 처리할 수 있습니다. Worker 관측 기능은 10% 샘플링을 사용하고, 쿼리 문자열을 지우며, 자동 invocation 로그를 끕니다. 애플리케이션은 요청 URL·본문·헤더를 로그로 남기지 않습니다.

배포는 GitHub `main`과 Cloudflare Workers Builds를 연결합니다. 의존성 버전과 잠금 파일을 고정하고, 배포 전에 구문 검사·테스트·`npm audit --audit-level=high`를 실행합니다. HIGH 또는 CRITICAL 의존성 취약점이 확인되면 배포를 중단합니다. 운영 배포 자격 증명은 Cloudflare가 관리하며 저장소에는 넣지 않습니다. 공개 PR 브랜치에 운영 배포를 허용하지 않습니다.

## 제보

민감정보가 없는 일반적인 문제는 [Issues](https://github.com/hslcrb/hanbom-redirect308/issues)에 남길 수 있습니다. 비밀값이나 개인정보를 공개 이슈에 올리지 마세요. GitHub의 비공개 보안 제보 기능이 활성화된 경우 해당 기능을 이용하고, 그렇지 않으면 유지관리자의 프로필에 표시된 연락 경로를 사용하세요. 존재 여부를 확인하지 않은 별도 보안 메일 주소는 운영하지 않습니다.

## 근거

- [RFC 9110: 308 Permanent Redirect](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.4.9)
- [RFC 9110: Disclosure of Fragment after Redirects](https://www.rfc-editor.org/rfc/rfc9110.html#section-17.11)
- [W3C Referrer Policy](https://www.w3.org/TR/referrer-policy/)
- [Cloudflare Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/)
