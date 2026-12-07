# 도메인과 한글 주소

이 프로젝트의 모든 연결 주소는 한봄고등학교 홈페이지인
<https://hanbom-h.goesw.kr/hanbom-h/main.do>로 이동한다.
운영용 ASCII 주소와 한글 별칭은 모두 `rhee.life` 아래에 둔다.

## 연결한 호스트

2026년 12월 7일 기준 아래 여섯 호스트의 Cloudflare Workers Custom Domain 연결 요청이 성공했다.
후속 실측에서 아래 여섯 호스트 모두 인증서 검증을 켠 HTTPS 요청에 308과 고정 Location을 반환했다.
기본 호스트의 GET·HEAD·쿼리 변조 방지·POST 차단 검사도 통과했다. 초성 주소의 클라이언트 호환성은 별도 사항이다.

| 표시 주소 | DNS·Cloudflare에 사용하는 ASCII 호스트 | 호환성 |
| --- | --- | --- |
| `dev.redirect.hanbom.rhee.life` | `dev.redirect.hanbom.rhee.life` | 기본 주소 |
| `한봄.rhee.life` | `xn--4n3b585b.rhee.life` | 완성형 한글 별칭 |
| `한봄.고.rhee.life` | `xn--4n3b585b.xn--299a.rhee.life` | 완성형 한글 별칭 |
| `한봄.고등학교.rhee.life` | `xn--4n3b585b.xn--299a9h35rem0b.rhee.life` | 완성형 한글 별칭 |
| `한.봄.rhee.life` | `xn--6q8b.xn--4n3b.rhee.life` | 완성형 한글 별칭 |
| `ㅎㅂ.ㄱ.rhee.life` | `xn--5pdv.xn--ypd.rhee.life` | 초성 실험 주소. 아래 호환성 설명 참고 |

기계가 읽는 동일한 목록과 관측 상태는 [`config/domains.json`](../config/domains.json)에 기록한다.
이 파일의 `routingStatus`와 `tlsStatus`는 서로 다른 상태다.
`custom-domain-attached`만으로 유효한 인증서와 외부 접속 성공을 보장하지 않는다.

Cloudflare [Custom Domains 공식 문서](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)에 따르면
Custom Domain은 Worker를 해당 호스트의 모든 경로에 연결하고 DNS 레코드와 필요한 인증서를 관리한다.
기존 CNAME과 충돌하는 호스트에는 바로 추가할 수 없으므로, 추가·변경할 때 기존 서비스를 먼저 확인한다.

## 원래 요청한 짧은 주소의 한계

다음 주소들은 `rhee.life` 없이 그대로 공용 DNS에 등록한 주소가 아니다.
2026년 12월 6일 갱신된 [IANA 최상위 도메인 목록](https://data.iana.org/TLD/tlds-alpha-by-domain.txt)
`Version 2026120600`에서 `.고`, `.고등학교`, `.봄`, `.ㄱ`에 해당하는 최상위 도메인은 확인되지 않았다.

| 원래 요청 | 필요한 최상위 도메인 | 이번에 연결한 대안 |
| --- | --- | --- |
| `한봄.고` | `.고` / `xn--299a` | `한봄.고.rhee.life` |
| `한봄.고등학교` | `.고등학교` / `xn--299a9h35rem0b` | `한봄.고등학교.rhee.life` |
| `한.봄` | `.봄` / `xn--4n3b` | `한.봄.rhee.life` |
| `ㅎㅂ.ㄱ` | `.ㄱ` / `xn--ypd` | `ㅎㅂ.ㄱ.rhee.life` · 실험 주소 |

DNS 설정이나 Worker 코드만으로 위임되지 않은 최상위 도메인을 만들 수 없다.
따라서 주소를 안내할 때 끝의 `.rhee.life`를 생략하지 않는다.
별도의 브라우저 확장이나 사설 DNS로 만든 별칭은 모든 사용자가 바로 접속하는 공용 주소와 다르며,
이 프로젝트는 그러한 별칭 설치를 요구하지 않는다.

## Punycode는 Base64가 아니다

한글 주소는 IDNA 처리 과정에서 DNS가 사용할 ASCII 형태로 바뀐다.
국제화된 이름의 ASCII 레이블은 일반적으로 `xn--`로 시작하며,
예를 들어 `한봄`은 `xn--4n3b585b`로 표현된다.
이는 [Punycode](https://www.rfc-editor.org/rfc/rfc3492.html)를 사용하는 도메인 표기 방식이다.
Base64나 URL 경로의 퍼센트 인코딩으로 호스트를 바꾸는 방식과는 다르다.

DNS 설정에는 위 표의 ASCII 호스트를 사용한다.
안내 문구에는 한글 이름을 표시할 수 있지만, 브라우저가 주소창에 한글과 ASCII 중 무엇을 보여줄지는
브라우저의 국제화 주소 표시 정책에 따른다.
문자열을 인코딩할 수 있다는 사실만으로 등록 가능성이나 인증서 발급 가능성이 확인되는 것은 아니다.

## 초성 주소는 실험 상태

`ㅎㅂ.ㄱ.rhee.life`의 Custom Domain 연결은 성공했지만, 모든 URL 처리기와 인증서 서비스에서 같은 방식으로
다룬다고 보장하지 않는다. 중요한 안내에는 기본 ASCII 주소나 완성형 한글 별칭을 사용한다.

[WHATWG URL 표준](https://url.spec.whatwg.org/#idna)은 웹에서 Unicode IDNA Compatibility Processing,
즉 UTS #46을 사용한다고 명시한다.
[Unicode IDNA 매핑표](https://www.unicode.org/Public/idna/latest/IdnaMappingTable.txt)는
호환 자모 `ㅎ`, `ㅂ`, `ㄱ`을 각각 결합 자모 `U+1112`, `U+1107`, `U+1100`으로 매핑한다.
Node의 WHATWG URL 구현으로 변환한 결과는 `xn--5pdv.xn--ypd.rhee.life`였다.

반면 [RFC 5892 §2.9](https://www.rfc-editor.org/rfc/rfc5892.html#section-2.9)와
[§3](https://www.rfc-editor.org/rfc/rfc5892.html#section-3)의 엄격한 IDNA2008 규칙은
이런 결합 자모를 허용하지 않는다.
Python `idna.encode(..., uts46=True)` 검증에서도 `U+1112`가 거부되었다.
따라서 “초성 도메인은 모든 브라우저에서 무조건 불가능하다”와 “어디서나 정상 동작한다”는 설명은 모두 피한다.
이 주소는 공급자 설정 성공과 별개로 실제 TLS·브라우저 호환성을 확인해야 하는 실험용 별칭이다.

## 주소 추가 시 확인할 항목

1. 소유한 DNS 영역 아래의 호스트인지, 이미 다른 서비스가 쓰는 이름인지 확인한다.
2. 표시 이름과 WHATWG URL 처리 결과인 ASCII 호스트를 함께 기록한다.
3. Custom Domain 연결 후 인증서가 유효한 HTTPS 접속과 308 응답을 별도로 검증한다.
4. `Location`이 고정된 학교 주소인지 확인하고, 외부 입력으로 목적지가 바뀌지 않는지 검증한다.
5. 실제 관측 결과에 따라 도메인 목록과 개발기를 갱신한다.

Worker가 리다이렉트의 `Location`에 덧붙이는 빈 `#`는 기존 URL의 fragment가 학교 주소에 상속되지 않게 하는 장치다.
학교 서버가 받는 HTTP 대상은 위의 `/hanbom-h/main.do`와 같다.
관련 규칙은 [RFC 9110 §17.11](https://www.rfc-editor.org/rfc/rfc9110.html#section-17.11)에 설명되어 있다.
