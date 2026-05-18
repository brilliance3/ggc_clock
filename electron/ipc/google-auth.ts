import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { app, safeStorage, shell } from 'electron';
import { BUNDLED_OAUTH, hasBundledOAuth } from '../oauth-config';

const TOKEN_FILE_ENC = 'tokens.enc';
const TOKEN_FILE_PLAIN = 'tokens.json';
const SCOPE = 'https://www.googleapis.com/auth/calendar.readonly';

export interface Tokens {
  access_token: string;
  refresh_token?: string;
  expires_at: number; // ms epoch
  scope?: string;
  token_type?: string;
}

// ------------------------ Helpers ------------------------

function base64url(buf: Buffer): string {
  return buf
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function genPkce(): { verifier: string; challenge: string } {
  const verifier = base64url(crypto.randomBytes(32));
  const challenge = base64url(
    crypto.createHash('sha256').update(verifier).digest(),
  );
  return { verifier, challenge };
}

function tokenPath(encrypted: boolean): string {
  return path.join(
    app.getPath('userData'),
    encrypted ? TOKEN_FILE_ENC : TOKEN_FILE_PLAIN,
  );
}

function requireBundledOAuth(): { clientId: string; clientSecret: string } {
  if (!hasBundledOAuth()) {
    throw new Error(
      'Google OAuth 자격 증명이 빌드에 포함되어 있지 않습니다. 관리자에게 문의하세요.',
    );
  }
  return { clientId: BUNDLED_OAUTH.clientId, clientSecret: BUNDLED_OAUTH.clientSecret };
}

// ------------------------ Token storage ------------------------

export function saveTokens(tokens: Tokens): void {
  const json = JSON.stringify(tokens);
  try {
    if (safeStorage.isEncryptionAvailable()) {
      const buf = safeStorage.encryptString(json);
      fs.writeFileSync(tokenPath(true), buf);
      try {
        fs.unlinkSync(tokenPath(false));
      } catch {
        /* ignore */
      }
    } else {
      fs.writeFileSync(tokenPath(false), json, 'utf-8');
    }
  } catch (err) {
    console.error('[google-auth] saveTokens failed:', err);
  }
}

export function loadTokens(): Tokens | null {
  try {
    const encP = tokenPath(true);
    if (fs.existsSync(encP) && safeStorage.isEncryptionAvailable()) {
      const buf = fs.readFileSync(encP);
      return JSON.parse(safeStorage.decryptString(buf)) as Tokens;
    }
    const plainP = tokenPath(false);
    if (fs.existsSync(plainP)) {
      return JSON.parse(fs.readFileSync(plainP, 'utf-8')) as Tokens;
    }
  } catch (err) {
    console.error('[google-auth] loadTokens failed:', err);
  }
  return null;
}

export function clearTokens(): void {
  for (const p of [tokenPath(true), tokenPath(false)]) {
    try {
      fs.unlinkSync(p);
    } catch {
      /* ignore */
    }
  }
}

// ------------------------ OAuth flow ------------------------

/**
 * Performs Google OAuth 2.0 + PKCE flow for installed apps using the
 * credentials bundled with this build (see electron/oauth-config.ts).
 */
export async function startOAuthFlow(): Promise<Tokens> {
  const creds = requireBundledOAuth();

  const { verifier, challenge } = genPkce();
  const state = base64url(crypto.randomBytes(16));

  return new Promise<Tokens>((resolve, reject) => {
    const server = http.createServer();

    const cleanup = (): void => {
      try {
        server.close();
      } catch {
        /* ignore */
      }
    };

    const timeout = setTimeout(
      () => {
        cleanup();
        reject(new Error('Google 인증 시간 초과 (5분)'));
      },
      5 * 60 * 1000,
    );

    server.on('error', (err) => {
      clearTimeout(timeout);
      reject(err);
    });

    server.on('request', async (req, res) => {
      try {
        const reqUrl = new URL(
          req.url ?? '/',
          `http://127.0.0.1:${(server.address() as { port: number }).port}`,
        );
        if (!reqUrl.pathname.startsWith('/oauth/callback')) {
          res.writeHead(404).end();
          return;
        }

        const code = reqUrl.searchParams.get('code');
        const returnedState = reqUrl.searchParams.get('state');
        const error = reqUrl.searchParams.get('error');

        if (error) {
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(
            `<!doctype html><meta charset="utf-8"><title>인증 실패</title><body style="font-family:sans-serif;padding:40px;text-align:center"><h2>❌ 인증 실패</h2><p>${error}</p><p>창을 닫고 앱으로 돌아가세요.</p></body>`,
          );
          clearTimeout(timeout);
          cleanup();
          reject(new Error(`Google 인증 거부: ${error}`));
          return;
        }

        if (!code || returnedState !== state) {
          res.writeHead(400, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(
            '<!doctype html><meta charset="utf-8"><body style="font-family:sans-serif;padding:40px"><h2>잘못된 요청</h2></body>',
          );
          clearTimeout(timeout);
          cleanup();
          reject(new Error('잘못된 인증 콜백 (state 불일치)'));
          return;
        }

        const redirectUri = `http://127.0.0.1:${(server.address() as { port: number }).port}/oauth/callback`;

        const tokenResp = await fetch('https://oauth2.googleapis.com/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            code,
            client_id: creds.clientId,
            client_secret: creds.clientSecret,
            redirect_uri: redirectUri,
            grant_type: 'authorization_code',
            code_verifier: verifier,
          }),
        });

        if (!tokenResp.ok) {
          const text = await tokenResp.text();
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(
            `<!doctype html><meta charset="utf-8"><body style="font-family:sans-serif;padding:40px"><h2>토큰 교환 실패</h2><pre>${escapeHtml(text)}</pre></body>`,
          );
          clearTimeout(timeout);
          cleanup();
          reject(new Error(`토큰 교환 실패: ${text}`));
          return;
        }

        const data = (await tokenResp.json()) as {
          access_token: string;
          refresh_token?: string;
          expires_in?: number;
          scope?: string;
          token_type?: string;
        };

        const tokens: Tokens = {
          access_token: data.access_token,
          refresh_token: data.refresh_token,
          expires_at: Date.now() + (data.expires_in ?? 3600) * 1000,
          scope: data.scope,
          token_type: data.token_type,
        };
        saveTokens(tokens);

        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(
          `<!doctype html><meta charset="utf-8"><title>인증 완료</title><body style="font-family:-apple-system,'Segoe UI',sans-serif;padding:60px;text-align:center;background:#F8FAFC;color:#111827"><h1 style="color:#1D4ED8">✅ Google Calendar 연동 완료</h1><p style="color:#6B7280">이 창을 닫고 앱으로 돌아가세요.</p></body>`,
        );

        clearTimeout(timeout);
        resolve(tokens);
        setTimeout(cleanup, 1000);
      } catch (err) {
        clearTimeout(timeout);
        cleanup();
        reject(err as Error);
      }
    });

    server.listen(0, '127.0.0.1', async () => {
      const addr = server.address();
      if (!addr || typeof addr === 'string') {
        clearTimeout(timeout);
        cleanup();
        reject(new Error('OAuth 콜백 서버 시작 실패'));
        return;
      }
      const port = addr.port;
      const redirectUri = `http://127.0.0.1:${port}/oauth/callback`;
      const params = new URLSearchParams({
        client_id: creds.clientId,
        redirect_uri: redirectUri,
        response_type: 'code',
        scope: SCOPE,
        state,
        code_challenge: challenge,
        code_challenge_method: 'S256',
        access_type: 'offline',
        prompt: 'consent',
        include_granted_scopes: 'true',
      });
      const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
      try {
        await shell.openExternal(authUrl);
      } catch (err) {
        clearTimeout(timeout);
        cleanup();
        reject(err as Error);
      }
    });
  });
}

// ------------------------ Refresh + access ------------------------

export async function refreshAccessToken(refreshToken: string): Promise<Tokens> {
  const creds = requireBundledOAuth();
  const resp = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: creds.clientId,
      client_secret: creds.clientSecret,
      refresh_token: refreshToken,
      grant_type: 'refresh_token',
    }),
  });
  if (!resp.ok) {
    throw new Error(`토큰 갱신 실패: ${await resp.text()}`);
  }
  const data = (await resp.json()) as {
    access_token: string;
    expires_in?: number;
    scope?: string;
    token_type?: string;
  };
  const tokens: Tokens = {
    access_token: data.access_token,
    refresh_token: refreshToken,
    expires_at: Date.now() + (data.expires_in ?? 3600) * 1000,
    scope: data.scope,
    token_type: data.token_type,
  };
  saveTokens(tokens);
  return tokens;
}

export async function getValidAccessToken(): Promise<string | null> {
  let tokens = loadTokens();
  if (!tokens) return null;
  // 60-second safety margin
  if (Date.now() < tokens.expires_at - 60_000) {
    return tokens.access_token;
  }
  if (!tokens.refresh_token) return null;
  tokens = await refreshAccessToken(tokens.refresh_token);
  return tokens.access_token;
}

// ------------------------ Misc ------------------------

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
