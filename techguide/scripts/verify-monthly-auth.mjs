import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { exportJWK, generateKeyPair, SignJWT } from 'jose';
import { createServer } from 'vite';

// このプロセスのテストサーバーだけでGoogleの公開鍵配信を再現する。
const { privateKey, publicKey } = await generateKeyPair('RS256');
const jwk = { ...(await exportJWK(publicKey)), kid: 'local-test', alg: 'RS256' };
const clientId = '123456-localtest.apps.googleusercontent.com';
const email = 'test-admin@techguide.jp';
const store = await mkdtemp(join(tmpdir(), 'monthly-google-check-'));
Object.assign(process.env, {
  MACCLIPY_MONTHLY_LOCAL_DIR: store,
  MACCLIPY_ADMIN_EMAIL: email,
  MACCLIPY_GOOGLE_CLIENT_ID: clientId,
  MACCLIPY_FEEDBACK_SECRET: randomBytes(32).toString('base64url'),
});
const originalFetch = globalThis.fetch;
globalThis.fetch = (input, options) => {
  if (String(input) === 'https://www.googleapis.com/oauth2/v3/certs') {
    return Promise.resolve(Response.json({ keys: [jwk] }));
  }
  return originalFetch(input, options);
};
let server;
try {
  server = await createServer({
    server: { host: '127.0.0.1', port: 5187, open: false },
    logLevel: 'error',
  });
  await server.listen();
  const address = server.httpServer.address();
  const origin = 'http://127.0.0.1:' + address.port;
  const get = (path, cookie = '') =>
    fetch(origin + path, { headers: { cookie }, redirect: 'manual' });
  const post = (path, cookie, fields) =>
    fetch(origin + path, {
      method: 'POST',
      headers: { cookie, origin, 'x-sveltekit-action': 'true', accept: 'application/json' },
      body: new URLSearchParams(fields),
      redirect: 'manual',
    });
  const root = '/macclipy/admin/';
  const login = root + 'login/?month=2026-10';
  const admin = root + '?month=2026-10';
  const csv = root + 'responses.csv';
  const monthly = await get('/api/macclipy/monthly/');
  assert.equal(monthly.status, 200);
  const message = await monthly.json();
  assert.match(message.month, /^20\d{2}-(0[1-9]|1[0-2])$/);
  assert.equal(message.surveyURL, `https://techguide.jp/macclipy/survey/${message.month}/`);
  const protectedPage = await get(admin);
  assert.equal(protectedPage.status, 303);
  assert.equal(protectedPage.headers.get('location'), login);
  assert.equal((await get(csv)).status, 401);
  assert.equal((await (await post(root + '?/save', '', {})).json()).type, 'redirect');

  const start = async () => {
    const page = await get(login);
    assert.equal(page.status, 200);
    const header = page.headers
      .getSetCookie()
      .find((value) => value.startsWith('macclipy_google_login='));
    assert.match(header, /HttpOnly/);
    assert.match(header, /SameSite=Strict/i);
    const cookie = header.split(';')[0];
    const state = JSON.parse(Buffer.from(cookie.split('=')[1].split('.')[0], 'base64url'));
    const html = await page.text();
    assert.ok(html.includes(state.nonce));
    assert.ok(!html.includes(email));
    assert.ok(!html.includes('type="password"'));
    return { cookie, nonce: state.nonce };
  };
  const issue = (nonce, account) =>
    new SignJWT({
      email: account,
      email_verified: true,
      hd: 'techguide.jp',
      nonce,
    })
      .setProtectedHeader({ alg: 'RS256', kid: jwk.kid })
      .setSubject('test-account')
      .setIssuer('https://accounts.google.com')
      .setAudience(clientId)
      .setIssuedAt()
      .setExpirationTime('5m')
      .sign(privateKey);

  const crossSite = await fetch(origin + login, {
    method: 'POST',
    headers: { cookie: (await start()).cookie, origin: 'https://example.invalid' },
    body: new URLSearchParams({ credential: 'unused' }),
    redirect: 'manual',
  });
  assert.equal(crossSite.status, 403);
  const password = await post(login, (await start()).cookie, { password: 'obsolete' });
  assert.equal((await password.json()).status, 400);
  const denied = await start();
  const wrong = await post(login, denied.cookie, {
    credential: await issue(denied.nonce, 'another@techguide.jp'),
  });
  assert.equal((await wrong.json()).status, 403);
  assert.ok(
    !wrong.headers.getSetCookie().some((value) => value.startsWith('macclipy_monthly_admin=')),
  );
  const allowed = await start();
  const credential = await issue(allowed.nonce, email);
  assert.equal((await (await post(login, '', { credential })).json()).status, 401);
  const success = await post(login, allowed.cookie, { credential });
  const result = await success.json();
  assert.equal(result.type, 'redirect');
  assert.equal(result.location, admin);
  assert.ok(
    success.headers
      .getSetCookie()
      .some((value) => value.startsWith('macclipy_google_login=') && value.includes('Max-Age=0')),
  );
  const session = success.headers
    .getSetCookie()
    .find((value) => value.startsWith('macclipy_monthly_admin='));
  assert.match(session, /HttpOnly/);
  assert.match(session, /SameSite=Strict/i);
  assert.match(session, /Max-Age=28800/);
  const cookie = session.split(';')[0];
  const page = await get(admin, cookie);
  assert.equal(page.status, 200);
  assert.ok((await page.text()).includes('月次配信とアンケート'));
  assert.equal((await get(csv, cookie)).status, 200);
  const saved = await post(root + '?/save', cookie, {
    month: '2026-10',
    title: '認証確認',
    message: 'テスト用',
    customQuestions: '[]',
  });
  assert.equal((await saved.json()).type, 'success');
  assert.ok((await (await get(admin, cookie)).text()).includes('認証確認'));
  const logout = await post(root + '?/logout', cookie, {});
  assert.ok(logout.headers.get('set-cookie')?.includes('Max-Age=0'));
  console.log(
    '月次API、未認証の閲覧・保存・CSV拒否、旧パスワード・別サイトからの送信拒否、Googleアカウント制限、nonceの失効、対象月、保存、CSV、ログアウトを確認しました。',
  );
} finally {
  await server?.close();
  globalThis.fetch = originalFetch;
  await rm(store, { recursive: true, force: true });
}
