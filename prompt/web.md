---
paths:
  - "public/**/*.{js,html,css}"
  - "functions/**/*.js"
  - "firebase.json"
  - "**/*.rules"
---

# 웹 / Firebase 규칙 (정적 웹 프로젝트에만 적용, 참고: sieunju/wedding_web)

## 구조
- `public/` Hosting 정적 파일, `functions/` 서버 로직, `scripts/` 운영 도구.
- 빌드 툴이 없는 프로젝트에는 프레임워크·번들러를 요청 없이 추가하지 않는다.
- 외부 라이브러리·폰트는 프로젝트의 기존 방식(자체 호스팅 `vendor/`, `fonts/`)을 따른다.

## 코드
- 개인 정보(이름, 날짜, 장소, 계좌, 사진)는 데이터로 분리한다. HTML·JS에 하드코딩하지 않는다.
- 화면 상태는 `status: 'loading' | 'success' | 'empty' | 'error'` 하나로 관리한다. 불리언 플래그 여러 개를 조합하지 않는다.
- 여러 템플릿이 공유하는 로직은 공통 파일 한 곳에 둔다. 템플릿을 하나 고치면 나머지에도 필요한지 확인한다.
- 사용자·DB에서 온 문자열은 `textContent`로 넣거나 escape한다.

## 보안
- Firestore / Storage / Database rules는 **기본 차단**, 필요한 읽기만 연다. rules 완화는 먼저 묻는다.
- `.env`, 서비스 계정 키, `.firebaserc`의 실제 프로젝트 ID는 커밋하지 않는다.

## 검증
- 로컬(`scripts/serve-local.sh` 또는 Firebase emulator)에서 모바일 폭으로 확인한다.
- `firebase deploy`는 실행하지 않는다.
