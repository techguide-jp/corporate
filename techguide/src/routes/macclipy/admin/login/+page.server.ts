import { dev } from '$app/env';
import { fail, redirect } from '@sveltejs/kit';
import {
  ADMIN_COOKIE,
  ADMIN_PATH,
  LOGIN_COOKIE,
  LOGIN_PATH,
  adminConfiguration,
  monthQuery,
} from '$lib/server/macclipy/monthlyAdmin';
import { loginLimiter, readMonthlyForm } from '$lib/server/macclipy/monthlyRuntime';
import { monthlyConfigurationMessage } from '$lib/server/macclipy/monthlyConfiguration';
import {
  createGoogleChallenge,
  readGoogleChallenge,
  verifyGoogleAdmin,
  LOGIN_SECONDS,
} from '$lib/server/macclipy/monthlyGoogle';
import { issueAdminSession, ADMIN_SESSION_SECONDS } from '$lib/server/macclipy/monthlyTokens';
import type { Actions, PageServerLoad } from './$types';

export const prerender = false;

export const load: PageServerLoad = async ({ cookies, setHeaders }) => {
  setHeaders({
    'cache-control': 'private, no-store',
    'x-robots-tag': 'noindex, nofollow',
    'cross-origin-opener-policy': 'same-origin-allow-popups',
    'referrer-policy': 'strict-origin-when-cross-origin',
  });
  try {
    const { google, key } = await adminConfiguration();
    const { nonce, cookie } = createGoogleChallenge(key);
    cookies.set(LOGIN_COOKIE, cookie, {
      path: LOGIN_PATH,
      httpOnly: true,
      secure: !dev,
      sameSite: 'strict',
      maxAge: LOGIN_SECONDS,
    });
    return { clientId: google.clientId, nonce };
  } catch (error) {
    return { configurationError: monthlyConfigurationMessage(error, dev) };
  }
};

export const actions: Actions = {
  default: async ({ request, cookies, getClientAddress, url }) => {
    if (request.headers.get('origin') !== url.origin) {
      return fail(403, { message: 'ログイン画面を開き直してください。' });
    }
    if (!loginLimiter.consume(getClientAddress()))
      return fail(429, { message: '試行回数が多いため、15分ほど時間をおいてください。' });
    let config;
    try {
      config = await adminConfiguration();
    } catch (error) {
      return fail(503, { message: monthlyConfigurationMessage(error, dev) });
    }
    const nonce = readGoogleChallenge(cookies.get(LOGIN_COOKIE) ?? '', config.key);
    cookies.delete(LOGIN_COOKIE, { path: LOGIN_PATH });
    if (!nonce)
      return fail(401, { message: 'ログインの有効時間が切れました。もう一度お試しください。' });
    let credential;
    try {
      credential = (await readMonthlyForm(request)).get('credential');
    } catch {
      return fail(400, { message: 'ログイン情報を読み取れませんでした。再度お試しください。' });
    }
    if (typeof credential !== 'string' || !credential) {
      return fail(400, { message: 'Googleでログインしてください。' });
    }
    try {
      if (!(await verifyGoogleAdmin(credential, nonce, config.google))) {
        return fail(403, {
          message: 'ログインできませんでした。管理者のGoogleアカウントを選んでください。',
        });
      }
    } catch {
      // 検証例外にはトークンの内容が含まれるため、画面やログに渡さない。
      return fail(401, { message: 'Googleの認証を確認できませんでした。もう一度お試しください。' });
    }
    cookies.set(ADMIN_COOKIE, issueAdminSession(config.key), {
      path: ADMIN_PATH,
      httpOnly: true,
      secure: !dev,
      sameSite: 'strict',
      maxAge: ADMIN_SESSION_SECONDS,
    });
    redirect(303, ADMIN_PATH + '/' + monthQuery(url));
  },
};
