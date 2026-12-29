import { randomBytes } from 'node:crypto';
import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from 'jose';
import type { GoogleAdminConfig } from './monthlyConfiguration.ts';
import { signToken, verifyToken } from './monthlyTokens.ts';

export const LOGIN_SECONDS = 600;
const googleKeys = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'), {
  timeoutDuration: 5000,
});

export function createGoogleChallenge(key: string, now = Date.now()) {
  const nonce = randomBytes(32).toString('base64url');
  const cookie = signToken({ purpose: 'google-login', nonce, issuedAt: now }, key);
  return { nonce, cookie };
}

export function readGoogleChallenge(cookie: string, key: string, now = Date.now()) {
  const state = verifyToken(cookie, key);
  if (
    state?.purpose !== 'google-login' ||
    typeof state.issuedAt !== 'number' ||
    now < state.issuedAt ||
    now - state.issuedAt >= LOGIN_SECONDS * 1000 ||
    typeof state.nonce !== 'string' ||
    !state.nonce
  )
    return null;
  return state.nonce;
}

export async function verifyGoogleAdmin(
  credential: string,
  nonce: string,
  config: GoogleAdminConfig,
  keys: JWTVerifyGetKey = googleKeys,
): Promise<boolean> {
  if (!nonce || !credential || credential.length > 8192) return false;
  const { payload } = await jwtVerify(credential, keys, {
    algorithms: ['RS256'],
    issuer: ['https://accounts.google.com', 'accounts.google.com'],
    audience: config.clientId,
    requiredClaims: ['sub', 'exp', 'iat', 'nonce'],
    maxTokenAge: LOGIN_SECONDS,
    clockTolerance: 5,
  });
  // ドメイン内の全員には許可せず、組織と確認済みアドレスの両方を照合する。
  return (
    typeof payload.sub === 'string' &&
    payload.sub.length > 0 &&
    payload.aud === config.clientId &&
    (payload.azp === undefined || payload.azp === config.clientId) &&
    payload.nonce === nonce &&
    payload.email_verified === true &&
    payload.hd === 'techguide.jp' &&
    typeof payload.email === 'string' &&
    payload.email.toLowerCase() === config.email
  );
}
