---
paths:
  - "**/*Controller.kt"
  - "**/*ServiceImpl.kt"
  - "**/application*.{yml,yaml,properties}"
  - "**/model/{dto,entity,vo}/**/*.kt"
---

# Spring Boot(Kotlin) 규칙 (서버 프로젝트에만 적용, 참고: sieunju/spring-web)

## 패키지 구조
```
features/<feature>/
  <Feature>Controller.kt      얇게. 요청 받기 → Service 호출 → 응답 조립
  <Feature>Service.kt         interface
  impl/<Feature>ServiceImpl.kt  @Service internal class
  <Feature>Repository.kt      DB가 있을 때만
  model/dto | entity | vo     응답 | JPA | 요청 본문
core/    config, filter, exception, 공통 응답 모델
component/  여러 feature가 쓰는 인프라 (JWT, Redis, 파일)
```
- Controller는 VO를 받고 DTO를 반환한다. **Entity를 그대로 응답하지 않는다.**
- 다른 곳에서는 Service interface로만 주입받는다. 생성자 주입.

## 응답과 예외
- 모든 API는 `JSendResponse`로 응답한다. 객체 payload는 루트에 펼쳐지므로 `data` 래퍼를 다시 만들지 않는다.
- DTO 필드명은 envelope의 `status`, `message`와 겹치지 않게 한다. JSON은 snake_case.
- 예외는 `core/exception`의 `@ControllerAdvice`에서 처리한다. Controller마다 try/catch를 두지 않는다.
- 상태 코드를 의미에 맞게 쓴다 (입력 오류 400, 인증 401, 권한 403, 서버 오류 500).
- **500 응답에 내부 예외 메시지를 내려보내지 않는다.** 상세 내용은 로그에만.
- 성공/실패처럼 갈리는 결과는 `Result` 또는 `sealed interface`로 표현한다.

## 설정과 데이터
- 비밀 값은 환경변수로 주입한다 (`${KIS_APP_KEY}`). yml에 평문을 새로 추가하지 않는다.
- 새 API를 만들면 `SecurityConfig`에서 공개/인증 여부를 정하고 PR에 적는다.
- DataSource가 여러 개인 프로젝트에서 JPA feature 패키지를 추가하면 해당 `*DataSourceConfig`에 등록한다.
- DB 스키마 변경은 PR에 명시한다.

## 검증
```bash
./gradlew test
```
- 공개 API를 추가·변경하면 `scripts/api-smoke-test.sh`가 있는 경우 같이 고친다.
- 테스트는 실제 운영 DB나 외부 사이트의 데이터를 바꾸지 않는다.
