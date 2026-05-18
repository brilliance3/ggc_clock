/**
 * ============================================================================
 *  Google OAuth credentials — bundled into the distributed build
 * ============================================================================
 *
 *  HOW TO FILL IN (관리자가 1회만 수행):
 *
 *   1. Google Cloud Console (https://console.cloud.google.com) 접속
 *   2. 새 프로젝트 생성
 *   3. APIs & Services → Library → "Google Calendar API" 검색 → 사용 설정
 *   4. OAuth consent screen 구성:
 *        - User Type: External
 *        - App name, support email 입력
 *        - Scopes: ../auth/calendar.readonly 추가
 *        - (테스트 단계에서는 Test users에 사용할 계정 Gmail 추가)
 *   5. Credentials → Create Credentials → OAuth client ID
 *        - Application type: Desktop app
 *   6. 생성된 Client ID와 Client Secret을 아래 두 줄에 붙여넣기
 *   7. `npm run dist:win` 으로 빌드 후 사용자에게 .exe 배포
 *
 *  ⚠ 주의
 *   - 이 파일은 빌드 결과(.exe)에 그대로 포함됩니다. 데스크탑 앱의 client_secret은
 *     Google 공식 문서 기준 "완전한 비밀"이 아니지만 (PKCE로 보완), 공개 저장소에
 *     푸시하지는 마세요.
 *   - 환경변수 GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET이 설정되어 있으면 그 값이
 *     우선합니다 (개발 시 .env 활용 가능).
 * ============================================================================
 */

const fromEnv = (k: string): string => {
  if (typeof process === 'undefined') return '';
  return (process.env[k] ?? '').trim();
};

export const BUNDLED_OAUTH = {
  clientId: fromEnv('GOOGLE_CLIENT_ID') || '',
  clientSecret: fromEnv('GOOGLE_CLIENT_SECRET') || '',
};

export const hasBundledOAuth = (): boolean =>
  Boolean(BUNDLED_OAUTH.clientId && BUNDLED_OAUTH.clientSecret);
