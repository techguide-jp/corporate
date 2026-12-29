import assert from 'node:assert/strict';
import test from 'node:test';
import { generateKeyPair, SignJWT, type JWTPayload } from 'jose';
import { googleAdminConfig } from './monthlyConfiguration.ts';
import { adminSigningKey, issueAdminSession, validAdminSession } from './monthlyTokens.ts';
import {
  createGoogleChallenge,
  readGoogleChallenge,
  verifyGoogleAdmin,
  LOGIN_SECONDS,
} from './monthlyGoogle.ts';

const clientId = '123456-localtest.apps.googleusercontent.com';
const email = 'test-admin@techguide.jp';
const config = googleAdminConfig(clientId, email);
const signingKey = adminSigningKey('local-test-secret-never-used-in-production', clientId, email);
const challenge = createGoogleChallenge(signingKey);

void test('Google configuration only accepts one administrator and a web client ID', () => {
  assert.deepEqual(googleAdminConfig(clientId, email.toUpperCase()), config);
  for (const other of [undefined, '', '*@techguide.jp', 'admin@example.org', email + ',' + email]) {
    assert.throws(() => googleAdminConfig(clientId, other));
  }
  for (const id of [undefined, '', '123.invalid', clientId + '.example.org']) {
    assert.throws(() => googleAdminConfig(id, email));
  }
});

void test('login nonce is time limited, scoped, and separate from the admin session', () => {
  const { nonce, cookie } = createGoogleChallenge(signingKey, 100);
  const admin = issueAdminSession(signingKey, 100);
  assert.notEqual(nonce, challenge.nonce);
  assert.equal(readGoogleChallenge(cookie, signingKey, 101), nonce);
  assert.equal(readGoogleChallenge(cookie, signingKey, 99), null);
  assert.equal(readGoogleChallenge(cookie, signingKey, 100 + LOGIN_SECONDS * 1000), null);
  assert.equal(readGoogleChallenge(cookie, signingKey + 'other', 101), null);
  assert.equal(readGoogleChallenge(admin, signingKey, 101), null);
  assert.equal(validAdminSession(cookie, signingKey, 101), false);
  for (const [client, account] of [
    [clientId + '2', email],
    [clientId, 'changed@techguide.jp'],
  ]) {
    const key = adminSigningKey('local-test-secret-never-used-in-production', client, account);
    assert.equal(validAdminSession(admin, key, 101), false);
  }
});

void test('only an ID token for this client, browser, verified address and Workspace is accepted', async () => {
  const keys = await generateKeyPair('RS256');
  const now = Math.floor(Date.now() / 1000);
  const valid = {
    aud: clientId,
    azp: clientId,
    iss: 'https://accounts.google.com',
    sub: 'test-account',
    email,
    email_verified: true,
    hd: 'techguide.jp',
    nonce: challenge.nonce,
    iat: now,
    exp: now + 3600,
  };
  const signed = (changes: JWTPayload) =>
    new SignJWT({ ...valid, ...changes })
      .setProtectedHeader({ alg: 'RS256' })
      .sign(keys.privateKey);
  const check = async (changes: JWTPayload) =>
    verifyGoogleAdmin(await signed(changes), challenge.nonce, config, () =>
      Promise.resolve(keys.publicKey),
    );
  assert.equal(await check({}), true);
  assert.equal(await check({ email: email.toUpperCase(), iss: 'accounts.google.com' }), true);
  for (const claims of [
    { email: 'other@techguide.jp' },
    { email_verified: false },
    { email_verified: 'true' },
    { hd: undefined },
    { hd: 'other.example' },
    { sub: '' },
    { nonce: 'another-browser' },
    { azp: 'different-client' },
    { aud: [clientId, 'another-client'] },
  ])
    assert.equal(await check(claims), false);
  for (const claims of [
    { iss: 'https://example.org' },
    { aud: 'different-client' },
    { exp: now - 120 },
    { iat: now - 720 },
    { nonce: undefined },
    { iat: undefined },
    { sub: undefined },
    { exp: undefined },
  ])
    await assert.rejects(check(claims));
  const other = await generateKeyPair('RS256');
  await assert.rejects(
    verifyGoogleAdmin(await signed({}), challenge.nonce, config, () =>
      Promise.resolve(other.publicKey),
    ),
  );
});
