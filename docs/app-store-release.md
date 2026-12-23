# App Store 출시 가이드

## 0. 준비물

- [ ] Apple Developer Program 가입 (연 99달러) — https://developer.apple.com/programs/enroll/
- [ ] 개인정보처리방침 공개 URL (`docs/privacy-policy.md`의 [ ] 부분을 채워서 공개)
  - 쉬운 방법: Notion 페이지에 붙여 넣고 "웹에 게시", 또는 GitHub Pages
- [ ] 지원(문의) URL 또는 이메일
- [ ] 심사용 데모 계정 2개 (서로 연결된 상태)

## 1. 번들 ID 확인

`app.json`의 `ios.bundleIdentifier`가 `com.hamny88.duri`로 되어 있어요. 한 번 App Store에 올리면 바꿀 수 없으니, 원하는 값이 있으면 지금 바꾸세요 (안드로이드 `package`도 같이).

## 2. EAS 연결과 환경 변수

```bash
npm install -g eas-cli
eas login
eas init                                   # app.json에 projectId가 채워져요
eas env:push --environment production --path .env   # Firebase 설정값을 빌드 서버에 등록
eas env:push --environment preview --path .env
```

`.env`는 GitHub에 올라가지 않기 때문에, 빌드 서버에도 따로 등록해야 앱이 Firebase에 연결돼요.

## 3. 푸시 알림 (APNs)

첫 iOS 빌드 때 EAS가 "푸시 알림 키를 만들까요?"라고 물으면 **Yes**. Apple 계정으로 로그인하면 인증서와 푸시 키를 알아서 만들어 줘요.

## 4. 빌드와 업로드

```bash
eas build -p ios --profile production      # 클라우드에서 빌드 (15~30분)
eas submit -p ios --latest                 # App Store Connect로 업로드
```

`eas submit`이 App Store Connect에 앱 레코드가 없으면 만들어 줘요.

## 5. TestFlight

App Store Connect → TestFlight에서 내 Apple ID와 파트너 Apple ID를 테스터로 추가 → 아이폰 TestFlight 앱으로 설치해서 실제로 써 보세요.

확인할 것: 가입 → 초대 코드 연결 → 일정 등록 시 파트너 알림 → 띵동! 보내고 고르기 → 장보기 👍/👎 → 기념일 → 회원 탈퇴.

## 6. App Store Connect 입력값

| 항목 | 예시 |
| --- | --- |
| 이름 | 우리둘 - 커플 캘린더 |
| 부제 (30자) | 둘만의 일정, 장보기, 데이트, 기념일 |
| 카테고리 | 라이프스타일 (보조: 생산성) |
| 연령 등급 | 4+ (질문에 모두 '없음') |
| 키워드 | 커플,부부,공유캘린더,장보기,기념일,디데이,데이트,신혼 |
| 스크린샷 | 6.9인치 아이폰 (1320×2868) 최소 3장 — 홈, 캘린더, 장보기, 띵동!, 기념일 |
| 개인정보처리방침 URL | (공개한 주소) |

### 앱 개인정보 (App Privacy) 답변

"데이터를 수집합니다" → 아래 항목 선택. 모두 **사용자와 연결됨: 예 / 추적에 사용: 아니요 / 목적: 앱 기능**.

| 분류 | 항목 |
| --- | --- |
| 연락처 정보 | 이메일 주소, 이름 |
| 건강 및 피트니스 | 건강 (생리 주기 기록 — 선택 기능) |
| 사용자 콘텐츠 | 기타 사용자 콘텐츠 (일정, 장보기, 메모) |
| 식별자 | 사용자 ID |

### 심사 메모 (Review Notes) 예시

```
우리둘은 커플 두 명이 함께 쓰는 앱입니다. 기능을 확인하시려면 서로 연결된 아래 계정을 사용해 주세요.

계정 A: review-a@example.com / [비밀번호]
계정 B: review-b@example.com / [비밀번호]

- 홈 상단의 '띵동!' 카드는 파트너(B)가 데이트를 제안하면 나타납니다.
- 계정 삭제: 홈 오른쪽 위 설정(톱니바퀴) → 맨 아래 '회원 탈퇴'
- 생리 주기 기록은 선택 기능이며, 공유는 기본적으로 꺼져 있습니다.
```

## 7. 제출

빌드를 선택하고 **심사에 제출**. 승인되면 "수동 출시"로 날짜를 정하거나 바로 출시하세요.

## 자주 반려되는 이유 (체크)

- [ ] 데모 계정이 로그인되지 않음 / 연결 안 된 상태
- [ ] 개인정보처리방침 URL이 열리지 않음
- [ ] 스크린샷이 실제 앱과 다름
- [ ] 앱 안에서 계정 삭제를 찾기 어려움 (설정 맨 아래 '회원 탈퇴'로 해결)
