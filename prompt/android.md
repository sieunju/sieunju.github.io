---
paths:
  - "**/AndroidManifest.xml"
  - "**/src/main/java/**/*.{kt,java}"
  - "**/*ViewModel.kt"
  - "**/*UiState.kt"
  - "**/*Screen.kt"
  - "**/*Activity.kt"
  - "**/*Fragment.kt"
---

# Android 규칙 (Android 프로젝트에만 적용)

## 1. 화면 상태는 `sealed interface`로 나눈다 (가장 중요)

### 금지
```kotlin
// 이렇게 만들지 않는다
data class MemoUiState(
    val isLoading: Boolean = true,
    val isError: Boolean = false,
    val errorMessage: String? = null,
    val list: List<Memo> = emptyList(),
)

_uiState.update { it.copy(isLoading = false, list = result) }
```
- `isLoading = true`이면서 `isError = true`인 불가능한 상태가 만들어진다.
- `copy()`에서 필드 하나를 안 바꾸면 이전 값이 남는다.
- 화면이 어떤 필드 조합을 먼저 봐야 하는지 코드에 드러나지 않는다.

이름만 바꾼 변형도 금지: `val data: T? = null`(null = 로딩), `status: Enum` + nullable 데이터, `Progress(isLoading)`를 data class 안에 넣기.

### 이렇게 작성한다
```kotlin
sealed interface MemoUiState {
    data object Loading : MemoUiState
    data object Empty : MemoUiState
    data class Success(val list: List<Memo>) : MemoUiState
    data class Error(val message: String) : MemoUiState
}

@HiltViewModel
class MemoViewModel @Inject constructor(
    private val repository: MemoRepository,
) : ViewModel() {

    private val _uiState = MutableStateFlow<MemoUiState>(MemoUiState.Loading)
    val uiState: StateFlow<MemoUiState> = _uiState.asStateFlow()

    private var loadJob: Job? = null

    init {
        load()
    }

    fun load() {
        loadJob?.cancel()
        loadJob = viewModelScope.launch {
            _uiState.value = MemoUiState.Loading
            _uiState.value = fetch()
        }
    }

    private suspend fun fetch(): MemoUiState = try {
        val list = repository.fetch()
        if (list.isEmpty()) MemoUiState.Empty else MemoUiState.Success(list)
    } catch (ex: CancellationException) {
        throw ex
    } catch (ex: Exception) {
        Timber.w(ex, "memo fetch failed")
        MemoUiState.Error(ex.message.orEmpty())
    }
}
```
```kotlin
val uiState by viewModel.uiState.collectAsStateWithLifecycle()
when (val state = uiState) { // else 금지
    MemoUiState.Loading -> LoadingContent()
    MemoUiState.Empty -> EmptyContent()
    is MemoUiState.Success -> MemoList(state.list)
    is MemoUiState.Error -> ErrorContent(state.message, onRetry = viewModel::load)
}
```

### 세부 기준
- 상태 전환은 **새 상태 객체 대입**이다. `copy()`는 같은 상태 안에서 값만 바꿀 때만 쓴다.
  ```kotlin
  _uiState.update { if (it is MemoUiState.Success) it.copy(list = it.list - memo) else it }
  ```
- 진행률은 해당 상태가 가진다: `data class Scanning(val done: Int, val total: Int)`.
- 당겨서 새로고침처럼 **데이터를 보여준 채** 진행하는 것만 `Success(isRefreshing)`을 허용한다.
- 검색어·필터처럼 모든 상태에서 유지되는 입력값은 sealed 상태 밖의 별도 상태로 둔다.
- 화면마다 `UiState`는 하나. `MutableStateFlow`/`LiveData`를 필드별로 흩뿌리지 않는다.
- Flow 소스가 있으면 `map`/`combine` 후 `stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), Loading)`.

## 2. 이벤트
- 한 번만 처리할 일(공유, 스낵바, 화면 이동)은 `sealed interface XxxEvent` + `Channel(Channel.BUFFERED).receiveAsFlow()`. 상태에 넣지 않는다.
- 리스트 클릭은 `sealed interface XxxClickEvent : BaseListClickEvent`로 올리고 화면에서 `when` 처리.

## 3. 모듈 구조 (신규 프로젝트 기본형, 참고: sieunju/kukaLab)
```
:app                 Application(Hilt), 단일 MainActivity + NavHost
:core:navigator      Router 인터페이스, feature 진입 Route
:core:designsystem   Theme, 공통 컴포넌트, BaseUiModel
:core:<name>         두 곳 이상에서 쓰는 기능
:feature:<name>      화면 단위 기능
build-logic          convention plugin
```
- **feature끼리 의존하지 않는다.** 이동은 `core:navigator`의 `@Serializable` Route로만.
- 각 feature는 `internal class XxxRouter : Router`를 만들고 `@Binds @IntoSet`으로 등록한다.
- 내부 화면 Route는 feature 안에 둔다. feature 밖에 필요 없는 것은 `internal`.
- 모듈 `build.gradle.kts`는 convention plugin 위주로 짧게. 버전은 `gradle/libs.versions.toml`에만.

## 4. 계층
- 흐름: Composable → ViewModel → (UseCase) → Repository / DataSource
- UseCase는 여러 Repository를 조합하거나 재사용할 때만 만든다.
- 네이밍: API 응답 `XxxDTO`, DB 테이블 `XxxEntity`, 도메인 모델은 접미사 없음, 화면 모델 `XxxUiModel`.
- Composable에는 비즈니스 로직을 넣지 않는다. 필터링·정렬·변환은 ViewModel에서.

## 5. 기술 선택
- 신규: Kotlin, Jetpack Compose, Coroutines/Flow, Hilt, Navigation Compose, Timber.
- 기존 모듈이 XML·DataBinding·RxJava·LiveData·Java면 그 방식을 유지한다. 전환은 별도 이슈로.
- 문자열은 `strings.xml`. 프로젝트가 지원하는 **모든 언어**에 추가한다.
- LazyColumn 아이템 타입이 여러 개면 `BaseUiModel` + `contentType`.

## 6. 검증
```bash
./gradlew assembleDebug
./gradlew testDebugUnitTest
```
- ViewModel을 바꾸면 상태 전이(Loading → Success / Empty / Error)를 테스트한다.
- 화면 변경은 실제로 확인한 방법(에뮬레이터, Preview, 미확인)을 PR에 적는다.
