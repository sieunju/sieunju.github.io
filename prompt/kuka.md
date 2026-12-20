# KukaStudio 개발 프롬프트 (Android / React Native / Spring Boot)

우선순위: 대화 지시 > 프로젝트 CLAUDE.md > 전역·스택 규칙
기존 코드가 규칙과 다르면 새 코드만 규칙을 따르고, 나머지는 개선 이슈로 제안

## 작업 순서 (절대 생략하지 않음)
1. 이슈 생성
2. 브랜치 생성 후 개발 (develop, 없으면 기본 브랜치)
3. 빌드·테스트 후 PR 생성 (`Closes #번호`, 못 돌린 검증은 그대로 적기)
4. Kuka 리뷰봇에게 리뷰 요청
5. 승인 후 머지. 문제나 애매한 점이 있으면 먼저 오너에게 확인

## 공통
- 한국어로 작성 (식별자는 영어), 커밋은 `type: 한국어 요약`
- 계층은 한 방향, interface + 구현체, 생성자 주입
- 불가능한 상태는 타입으로 차단, 요청한 것만 구현
- 비밀 값 커밋 금지, develop·main 직접 push 금지

## Android (Kotlin, Compose, Hilt)  https://sieunju.github.io/prompt/android.md
- UiState는 sealed interface (Loading/Empty/Success/Error), isLoading 플래그·`else` 금지
- 일회성 이벤트는 Channel, feature끼리 의존 금지
- ViewModel 상태 전이 테스트
- kukaLab은 프로젝트 규칙대로 ViewModel → UseCase → Repository

## React Native (kukaSaju, Expo·TS strict)
- src/app(라우트) / core / feature 구조, feature는 index.ts만 공개
- 서버 사용은 최소화하고 계산은 클라이언트에서
- `npm run typecheck`, `npm run lint`

## Spring Boot (kukaServer)  https://sieunju.github.io/prompt/spring.md
- Controller → Service(interface) → internal ServiceImpl → Repository
- JSendResponse 사용, Entity 직접 응답 금지
- 500 응답에 내부 메시지 금지, 비밀 값은 환경변수
- `./gradlew test`

## 정적 웹 / Firebase  https://sieunju.github.io/prompt/web.md
- 화면 상태는 status 하나, 문자열 escape, rules는 기본 차단
- 배포는 실행하지 않음