# 코드 스타일과 설계 방식

안드로이드를 중심으로 서버(Spring Boot), React Native, 웹, 배포 자동화까지 다룹니다.
아래는 만들어 온 코드와 [스택별 규칙](../prompt/)에서 뽑은 기준입니다.

**기준 질문: "6개월 뒤 다른 사람이 이 파일만 열고 안전하게 고칠 수 있는가?"**

## 1. 일하는 방식

- **필요하면 만듭니다.** 반복되는 불편은 도구로 바꿉니다.
  - [httptracking](https://github.com/sieunju/httptracking): 앱 안에서 HTTP 로그 확인
  - [gallery](https://github.com/sieunju/gallery): 이미지 선택·편집
  - [permissions](https://github.com/sieunju/permissions): 권한 요청
  - [local-review-bot](https://github.com/sieunju/local-review-bot): 로컬 LLM 으로 PR 리뷰
- **실험하며 배웁니다.** [til](https://github.com/sieunju/til) 에 주제별 모듈을 만들어 직접 확인합니다.
- **눈으로 확인하고 고칩니다.** 실행해 보지 않은 것을 "확인했다"고 쓰지 않습니다.
- **흐름을 남깁니다.** 이슈 → 브랜치 → 구현 → PR. 머지와 배포는 사람이 합니다.

## 2. 설계 방식

### 경계를 먼저 긋는다

- 의존은 한 방향입니다: `app → feature → core`. feature 끼리는 참조하지 않습니다.
- 데이터·서비스 경계는 interface 와 구현체로 나눕니다.
- 의존성은 생성자로 주입합니다. 전역 싱글톤과 이벤트 버스를 새로 만들지 않습니다.

```
:app                 Application, 단일 Activity + NavHost
:core:navigator      Router 인터페이스, feature 진입 Route
:core:designsystem   Theme, 공통 컴포넌트
:core:<name>         두 곳 이상에서 쓰는 기능
:feature:<name>      화면 단위 기능
build-logic          convention plugin
```

### 확장은 구현을 더하는 것으로

화면 이동은 feature 가 자기 `Router` 를 등록하고, 앱은 주입받은 `Set` 을 사용합니다.
새 화면을 더할 때 기존 분기문을 고치지 않습니다.

### 불가능한 상태는 타입으로 막는다

서로 배타적인 상태를 `Boolean` 과 nullable 필드 조합으로 표현하지 않습니다.

```kotlin
sealed interface MemoUiState {
    data object Loading : MemoUiState
    data object Empty : MemoUiState
    data class Success(val list: List<Memo>) : MemoUiState
    data class Error(val message: String) : MemoUiState
}
```

`when` 은 `else` 없이 작성해, 상태가 늘면 컴파일 에러가 나게 합니다.
한 번만 처리할 일(화면 이동, 스낵바)은 상태에 넣지 않고 이벤트로 분리합니다.

### 수명주기에 맞게 보관한다

상태는 전역 보관 같은 우회보다, 그 상태의 수명에 맞는 곳(ViewModel 등)에 둡니다.

### 단순함을 우선한다

- 요청한 것만 만듭니다. 한 번 쓰는 코드에 추상화를 만들지 않습니다.
- 계층은 필요가 생길 때 더합니다.
- 단, 타입 분리를 단순함이라는 이유로 `Boolean` 플래그로 되돌리지 않습니다.

## 3. 코드 작성

- 한 클래스·함수는 한 가지 책임을 집니다.
- 이름으로 의도를 드러내고, 주석은 "무엇"이 아니라 "왜"를 씁니다.
- 예외를 삼키지 않습니다. 로그를 남기고 사용자에게 보일 상태로 바꿉니다.
- 주석 처리한 코드와 쓰지 않는 코드를 남기지 않습니다.
- 필요한 곳만 고칩니다. 관련 없는 리팩터링은 따로 제안합니다.
- 커밋은 `type: 한국어 요약` 이고, 한 커밋에는 한 가지 변경만 담습니다.

## 4. 검증과 리뷰

- 버그는 재현하는 테스트를 먼저 씁니다.
- 리팩터링은 전후로 테스트가 통과해야 합니다.
- 순수 로직과 상태 전이에는 단위 테스트를 붙입니다.
- 리뷰는 스타일 지적보다 실제 결함을 우선합니다.
  순서는 보안 → 동시성·수명주기 → null 안전성 → Compose → 구조입니다.

## 5. 지나온 변화

| 예전 | 지금 |
|---|---|
| RxJava 기반 `BaseViewModel` | Coroutines · Flow |
| 싱글톤, static listener | 생성자 주입 |
| 플래그와 nullable 로 표현한 화면 상태 | `sealed interface` |

예전 코드가 모두 옮겨진 것은 아닙니다. 새 코드는 지금 기준을 따르고, 기존 코드는 이슈로 나눠 고칩니다.
