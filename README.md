# 일정 (Schedule Widget)

회의 일정과 시계를 한 화면에 보여주는 Windows 데스크탑 위젯입니다. 미니멀 아날로그 시계, 월간 달력, 그리고 자신의 Google 계정과 연동되는 캘린더 동기화를 제공합니다.

## 사용자 관점에서의 흐름

> **사용자는 .exe를 설치하고 "Google 계정으로 로그인"만 누르면 됩니다.**

OAuth Client ID/Secret 입력 같은 기술적 단계는 모두 빌드 시점에 처리되므로 일반 사용자에게는 노출되지 않습니다. 사용자는 본인의 Google 계정으로 로그인하면 본인의 캘린더가 표시됩니다.

## 주요 기능

- 미니멀 아날로그 시계 (실시간, 매끄러운 초침, 닷 마커 디자인)
- 시계 우상단 ⚙ 아이콘 → 설정 모달 (시계 동작, 알림 시간)
- 월간 달력 (FullCalendar, 한국어, 일정 유형별 색상)
- 일정 카드 클릭 시 상세 모달
- **Google Calendar 연동**: 본인 Google 계정 로그인 → 본인 캘린더 동기화
- 표시할 캘린더 선택, 자동 동기화, 수동 새로고침
- 글자/시계/달력 크기가 **창 크기에 따라 자동 조정**
- Electron `safeStorage`로 OAuth 토큰 암호화 저장 (OS 키체인)

## 기술 스택

Electron + Vite + React 18 + TypeScript + Tailwind CSS + Framer Motion + FullCalendar + Zustand

---

# 관리자 가이드 (최초 1회)

배포용 .exe를 만들기 전에 다음 한 번의 설정이 필요합니다.

## 1단계. Google Cloud Console에서 OAuth 클라이언트 발급

1. <https://console.cloud.google.com> 접속 → 새 프로젝트 생성 (예: `schedule-widget`).
2. **API 및 서비스 → 라이브러리** → "Google Calendar API" 검색 → **사용 설정**.
3. **API 및 서비스 → OAuth 동의 화면**:
   - 사용자 유형: **외부**
   - 앱 이름: 자유롭게 (예: `Schedule Widget`)
   - 사용자 지원 이메일: 본인 Gmail
   - Scopes: `.../auth/calendar.readonly` 추가
   - 테스트 단계에서는 Test users에 사용자 Gmail 추가 (게시 전까지 이 사용자만 로그인 가능)
4. **사용자 인증 정보 → 사용자 인증 정보 만들기 → OAuth 클라이언트 ID**:
   - 애플리케이션 유형: **데스크탑 앱**
   - 생성된 **Client ID**와 **Client Secret** 복사

## 2단계. 자격 증명을 빌드에 포함

`electron/oauth-config.ts` 파일을 열어 두 값을 채웁니다.

```ts
// electron/oauth-config.ts

export const BUNDLED_OAUTH = {
  clientId: '여기에-Client-ID-붙여넣기.apps.googleusercontent.com',
  clientSecret: 'GOCSPX-여기에-Client-Secret-붙여넣기',
};
```

> 또는 환경변수 `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`를 설정해도 동일합니다 (개발 시 `.env` 파일에 두고 dotenv로 로드 가능).

> ⚠ 채워진 `oauth-config.ts`를 공개 저장소에 푸시하지 마세요. 데스크탑 앱의 client secret은 Google 공식 문서 기준으로 "완전한 비밀"은 아니지만 (PKCE로 보완), 공개 노출은 권장되지 않습니다.

## 3단계. 빌드 및 배포

```bash
npm install
npm run dist:win
```

`release/`에 생성된 NSIS `.exe` 인스톨러를 사용자에게 배포합니다. 사용자는 별도의 Google Cloud 설정 없이 설치 후 바로 로그인 가능합니다.

---

# 사용자 가이드

## 설치

배포받은 `.exe` 파일을 실행해 설치합니다.

## Google 캘린더 연동

1. 앱 우상단 **Google 연동** 버튼 클릭.
2. **Google 계정으로 로그인** 버튼 클릭.
3. 기본 브라우저가 열리면 본인 Google 계정으로 로그인.
4. 캘린더 읽기 권한 허용.
5. 앱으로 돌아오면 자동으로 일정이 표시됩니다.
6. (선택) 설정에서 표시할 캘린더에 체크.

## 연결 해제

설정 → Google Calendar → **연결 해제** 버튼.

OS 키체인에 저장된 토큰이 삭제됩니다. Google 계정 측에서 권한을 회수하려면 <https://myaccount.google.com/permissions> 에서도 제거할 수 있습니다.

---

# 개발자 가이드

## 설치 & 개발 실행

```bash
npm install
npm run electron:dev    # Vite + Electron 동시 실행
npm run dev             # 브라우저(localhost:5173)에서만 실행
```

## 디렉토리 구조

```
ggc_click/
├── electron/
│   ├── main.ts
│   ├── preload.ts
│   ├── oauth-config.ts          # ⚠ 관리자가 Client ID/Secret 입력
│   └── ipc/
│       ├── calendar.ipc.ts
│       ├── google-auth.ts       # PKCE OAuth flow + 토큰 저장
│       └── settings.ipc.ts
├── public/
├── src/
│   ├── api/                     # sampleEvents, googleCalendar
│   ├── components/
│   │   ├── calendar/
│   │   ├── clock/
│   │   ├── layout/
│   │   └── settings/
│   ├── store/                   # Zustand stores
│   ├── types/
│   ├── utils/
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
└── vite.config.ts
```

## 시계 디자인

- 닷(dot) 형태의 시간 마커 (3·6·9·12 위치는 약간 더 큰 점)
- 둥근 끝의 얇은 시침·분침
- 끝 디스크 없는 호박색 초침
- 얇은 회색 테두리

다른 미니멀 시계 디자인(예: Mondaine)과 시각적으로 명확히 구별되도록 닷 마커·둥근 캡·디스크 없는 초침을 사용했습니다.

## 일정 분류 규칙

`src/utils/eventClassifier.ts`에서 Google Calendar 일정 제목을 키워드 기반으로 자동 분류합니다.

| 유형         | 키워드 예시                                                      | 색상   |
| ------------ | --------------------------------------------------------------- | ------ |
| 본회의       | "본회의"                                                        | 파란색 |
| 상임위원회   | "위원회", "상임위", "교육", "보건복지", "농정해양", "도시환경" 등 | 보라색 |
| 특별위원회   | "특별위원회", "특위", "예산결산", "예결"                        | 초록색 |
| 의원 일정    | "간담회", "현장방문", "의원"                                    | 주황색 |
| 개인 일정    | (기본)                                                          | 회색   |

## 토큰 저장 위치

- 우선: OS 키체인 기반 `safeStorage` → `<userData>/tokens.enc`
- 폴백: `<userData>/tokens.json` (safeStorage 사용 불가 시)

`<userData>` 경로 (productName: `일정`):
- Windows: `%APPDATA%/일정/`
- macOS: `~/Library/Application Support/일정/`
- Linux: `~/.config/일정/`

## 보안 메모

- OAuth 토큰 교환은 Electron **main process**에서만 수행됩니다.
- Renderer(React)에는 access token이 직접 전달되지 않습니다.
- `client_secret`은 데스크탑 앱 컨텍스트에서 PKCE로 보완되며, 토큰은 `safeStorage`로 암호화됩니다.

## 라이선스

내부 사용.
