# 우리둘 (Duri)

부부·커플을 위한 라이프스타일 앱. 둘만의 공유 캘린더, 같이 쓰는 장보기 목록, 데이트 제안 **띵동!**, 기념일 D-day를 한 앱에서.

- 앱: Expo SDK 58 (React Native 0.88) + expo-router + TypeScript
- 백엔드: Firebase (Authentication, Firestore, Cloud Functions)
- 푸시: Expo Push (Cloud Functions가 파트너에게 발송)
- 디자인: 코지 크레용 (크림색 점무늬 바탕, 갈색 테두리와 밀린 그림자, 주아체)

## 화면

| 탭 | 내용 |
| --- | --- |
| 홈 | 민수 ♡ 지연, 띵동! 알림(⌃로 접기), 다가오는 기념일 D-day, 오늘 일정, 장보기 미리보기 3개 |
| 캘린더 | 월/주 보기, 사람별 점 표시, 공유된 생리 예정일 점선, 일정별 "확인했어요" + 한 줄 반응, 일정 등록 |
| 장보기 | 목록 여러 개, 진행 막대, 항목마다 👍/👎, 완료 항목은 아래로 |
| 데이트 | 띵동! 보내기(언제·뭐 할까·선택지 2–4개·응답 기한), 데이트 로그 |
| 기념일 | 다가오는 기념일, 함께한 일수와 다음 마일스톤, 몰래 준비(상대에게 안 보임) |
| 설정 | 사귄 날·결혼기념일, 생리 주기 기록과 공유 수준(공유 안 함 / 예정일만 / 상세), 연결 해제 |

## 처음 실행하기

### 1. Firebase 프로젝트 만들기

1. [Firebase 콘솔](https://console.firebase.google.com)에서 새 프로젝트를 만들어요.
2. **Authentication → 로그인 방법**에서 **이메일/비밀번호**를 켜요.
3. **Firestore Database**를 만들어요. 위치는 `nam5 (미국)`을 기준으로 코드가 맞춰져 있어요 (함수 지역 `us-central1`). 다른 위치를 고르면 `functions/src/index.ts`의 `region`과 `.env`의 `EXPO_PUBLIC_FUNCTIONS_REGION`을 같은 지역으로 바꿔야 해요.
4. **프로젝트 설정 → 내 앱 → 웹 앱 추가**를 누르고 나오는 설정값을 복사해요.
5. Cloud Functions를 쓰려면 프로젝트를 **Blaze(종량제) 요금제**로 바꿔야 해요. 소규모 사용은 무료 한도 안에서 거의 비용이 들지 않아요.

### 2. 앱 설정

```bash
npm install                 # .npmrc의 legacy-peer-deps 설정이 함께 적용돼요
npx expo install @react-native-community/datetimepicker   # 날짜 선택기
npx expo install --fix      # 나머지 패키지를 SDK 58에 맞는 버전으로 정리 (꼭 실행)
npx expo-doctor@latest      # 버전이 다 맞는지 확인
cp .env.example .env        # 4번에서 복사한 값 채우기
```

푸시 알림을 받으려면 EAS 프로젝트 ID가 필요해요.

```bash
npm install -g eas-cli
eas login
eas init                    # app.json의 extra.eas.projectId가 채워져요
```

### 3. 서버(규칙·함수) 배포

```bash
npm install -g firebase-tools
firebase login
firebase use --add          # 1번에서 만든 프로젝트 선택
cd functions && npm install && cd ..
npm run deploy:rules
npm run deploy:functions
```

### 4. 실행

```bash
npx expo start
```

휴대폰에 Expo Go를 설치하고 QR 코드를 찍으면 바로 열려요. 푸시 알림은 실제 기기에서만 동작해요.

두 사람이 각자 가입한 뒤, 한 사람이 **초대 코드 만들기** → 다른 사람이 코드를 입력하면 연결돼요.

## 데이터 구조 (Firestore)

```
users/{uid}                      이름, 생일, coupleId, pushToken, 방해 금지 시간, 시간대, 생리 주기 공유 수준
users/{uid}/cycles/{id}          생리 기록 (본인만 읽기·쓰기)
invites/{code}                   초대 코드 (서버 함수 전용)
couples/{id}                     members, names, inviteCode, datingStart, weddingDate
  events/{id}                    일정 (같이 보기 / 나만 보기, 파트너 반응)
  lists/{id}, items/{id}         장보기 목록과 항목 (votes: { uid: 1 | -1 })
  proposals/{id}                 띵동! (선택지, 응답 기한, 상태)
  anniversaries/{id}             기념일 (hiddenFrom: 몰래 준비 대상)
  cycleShare/{uid}               공유를 켠 사람의 다음 예정일 (본인만 씀)
```

보안 규칙(`firestore.rules`)이 지키는 것:

- 커플 멤버만 커플 데이터에 접근
- 나만 보기 일정은 작성자만, 몰래 준비 기념일은 대상자에게 읽기 차단
- 생리 기록 원본은 본인만, 파트너는 본인이 공유한 예정일만
- 커플 연결·해제는 서버 함수로만

## 알림 (functions/src/index.ts)

| 언제 | 누구에게 | 문구 예시 |
| --- | --- | --- |
| 일정 등록 | 파트너 | 민수님이 화요일 저녁 '회식' 일정을 등록했어요 |
| 장보기 추가 (5분에 한 번) | 파트너 | 지연님이 '이번 주 장보기'에 우유을(를) 추가했어요 |
| 띵동! 제안 | 파트너 | 지연님이 오늘 저녁 영화 보자고 해요! 1. 스파이더맨 2. 듄 골라주세요! |
| 띵동! 확정 | 제안한 사람 | 민수님이 '듄'을(를) 골랐어요. 캘린더에 등록했어요 |
| 매일 오전 9시(현지) | 각자 | 기념일 N일 전, 오늘 파트너 회식, 공유된 예정일 3일 전 |

방해 금지 시간(기본 23시–7시)에는 기념일 당일 알림만 보내요.

## 출시

App Store 출시 절차는 [docs/app-store-release.md](docs/app-store-release.md), 개인정보처리방침 초안은 [docs/privacy-policy.md](docs/privacy-policy.md)에 있어요.

## 다음 단계

- 애플·구글·카카오 로그인
- 날짜·시간 선택기 (지금은 텍스트 입력)
- 구글·애플 캘린더 가져오기, 홈 화면 위젯
- 장보기 알림 묶음을 '5분 뒤 한 번에'로 개선
