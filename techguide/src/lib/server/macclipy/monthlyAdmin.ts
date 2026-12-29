import { dev } from '$app/env';
import { error, redirect, type Cookies } from '@sveltejs/kit';
import { validMonth } from '../../macclipy/monthly';
import { getServerEnv } from '../env';
import { googleAdminConfig, monthlyConfigurationMessage } from './monthlyConfiguration';
import { feedbackSecret } from './monthlyRuntime';
import { adminSigningKey, validAdminSession } from './monthlyTokens';

export const ADMIN_COOKIE = 'macclipy_monthly_admin';
export const ADMIN_PATH = '/macclipy/admin';
export const LOGIN_COOKIE = 'macclipy_google_login';
export const LOGIN_PATH = `${ADMIN_PATH}/login/`;

export function monthQuery(url?: URL) {
  const month = url?.searchParams.get('month');
  return month && validMonth(month) ? `?month=${month}` : '';
}

export async function adminConfiguration() {
  const [id, email, secret] = await Promise.all([
    getServerEnv('MACCLIPY_GOOGLE_CLIENT_ID'),
    getServerEnv('MACCLIPY_ADMIN_EMAIL'),
    feedbackSecret(),
  ]);
  const google = googleAdminConfig(id, email);
  return { google, key: adminSigningKey(secret, google.clientId, google.email) };
}

export async function requireMonthlyAdmin(
  cookies: Cookies,
  redirectToLogin = true,
  url?: URL,
): Promise<void> {
  let key: string;
  try {
    key = (await adminConfiguration()).key;
  } catch (configurationError) {
    error(503, monthlyConfigurationMessage(configurationError, dev));
  }
  if (validAdminSession(cookies.get(ADMIN_COOKIE) ?? '', key)) return;
  if (!redirectToLogin) error(401, 'ログインが必要です。');
  redirect(303, LOGIN_PATH + monthQuery(url));
}
