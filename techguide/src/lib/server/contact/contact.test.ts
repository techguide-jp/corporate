import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CONTACT_CATEGORIES,
  createContactFormValuesFromSearchParams,
  getContactCategoryGroupId,
} from '../../contact/form.ts';
import { createLeadEventTracker } from '../../contact/lead.ts';
import { parseContactFormData } from './validation.ts';
import { buildAdminEmail, buildAutoReplyEmail } from './emailTemplates.ts';
import { isContactEmailRejected } from './emailVerification.ts';
import { submitContactForm } from './submit.ts';

function makeForm() {
  const data = new FormData();
  for (const [key, value] of Object.entries({
    category: 'lp',
    name: 'フォーム検証',
    email: 'test@example.com',
    subject: '制作の相談',
    message: '検証用の相談内容',
    landingPage: '/chigasaki/homepage/',
    sourcePage: '/chigasaki/system-development/',
  }))
    data.set(key, value);
  return data;
}

function makeRecruitForm() {
  const data = makeForm();
  for (const [key, value] of Object.entries({
    category: 'recruit',
    role: 'Webエンジニア',
    experienceYears: 'Web開発5年',
    workStyle: 'フリーランス',
    nearestStation: '品川駅',
    aiTools: 'ChatGPT / Codex',
    portfolioUrl: 'https://example.com/portfolio',
  }))
    data.set(key, value);
  return data;
}

await test('recruit applications require experience, portfolio URL and nearest station', () => {
  for (const field of ['experienceYears', 'portfolioUrl', 'nearestStation']) {
    for (const value of [undefined, '', '   ', '\n \n']) {
      const form = makeRecruitForm();
      if (value === undefined) form.delete(field);
      else form.set(field, value);
      const result = parseContactFormData(form);
      assert.equal(result.ok, false, `${field} must not accept ${JSON.stringify(value)}`);
      if (result.ok) throw new Error('Expected validation failure');
      assert.ok(result.fieldErrors[field as keyof typeof result.fieldErrors]);
    }
  }

  const form = makeRecruitForm();
  form.set('portfolioUrl', 'example.com/portfolio');
  const invalidUrl = parseContactFormData(form);
  assert.ok(!invalidUrl.ok && invalidUrl.fieldErrors.portfolioUrl);
});

await test('applications accept multiple portfolio and resume URLs with blank lines and CRLF', () => {
  const form = makeRecruitForm();
  form.set('portfolioUrl', ' https://example.com/portfolio \r\n\r\n http://example.com/resume ');
  const result = parseContactFormData(form);
  if (!result.ok) throw new Error('Expected multiple valid URLs to be accepted');
  for (const email of [
    buildAdminEmail(result.submission),
    buildAutoReplyEmail(result.submission),
  ]) {
    assert.ok(
      email.text.includes(
        'ポートフォリオ・経歴書などあなたがわかるもの（URL）: https://example.com/portfolio\nhttp://example.com/resume',
      ),
    );
    assert.match(email.html, /https:\/\/example.com\/portfolio<br>http:\/\/example.com\/resume/);
  }
});

await test('every portfolio URL is validated, including URLs after the first line', () => {
  for (const invalid of [
    'invalid-url',
    'javascript:alert(1)',
    'ftp://example.com/resume',
    'https://',
    'https://invalid host/resume',
    'https://example.com/one https://example.com/two',
  ]) {
    const form = makeRecruitForm();
    form.set('portfolioUrl', `https://example.com/portfolio\n${invalid}`);
    const result = parseContactFormData(form);
    assert.ok(!result.ok && result.fieldErrors.portfolioUrl, `Must reject ${invalid}`);
  }
});

await test('recruit applications accept omitted optional information', () => {
  const result = parseContactFormData(makeRecruitForm());
  assert.ok(result.ok);
  if (!result.ok) throw new Error('Expected valid application');
  assert.equal(result.submission.availability, '');
  assert.equal(result.submission.aiUsagePractices, '');
  assert.equal(result.submission.strengths, '');
  assert.equal(result.submission.discoverySource, '');
  for (const email of [
    buildAdminEmail(result.submission),
    buildAutoReplyEmail(result.submission),
  ]) {
    assert.match(email.text, /TechGuideを知ったきっかけ: 未入力/);
  }
});

await test('recruit and legacy partnership links select the same application category', () => {
  const applicationCategories = CONTACT_CATEGORIES.filter((category) =>
    /採用|協業|パートナー/.test(category.label),
  );
  assert.deepEqual(applicationCategories, [{ id: 'recruit', label: '採用・協業・パートナー応募' }]);
  for (const category of ['recruit', 'partnership']) {
    const values = createContactFormValuesFromSearchParams(
      new URLSearchParams({ category, subject: '協業の応募', message: '応募内容' }),
    );
    assert.equal(values.category, 'recruit');
    assert.equal(getContactCategoryGroupId(values.category), 'applications');
    assert.equal(values.subject, '協業の応募');
    assert.equal(values.message, '応募内容');
  }
});

await test('email verification API links and submissions use the dedicated product category', () => {
  const category = 'email-verification-api';
  const label = 'メールチェックのAPIについて';
  const values = createContactFormValuesFromSearchParams(new URLSearchParams({ category }));
  assert.equal(values.category, category);
  assert.equal(getContactCategoryGroupId(values.category), 'products');
  assert.equal(values.subject, 'メールチェックのAPIについてのお問い合わせ');
  assert.equal(values.message, '');
  const custom = createContactFormValuesFromSearchParams(
    new URLSearchParams({
      category,
      subject: '一括APIの質問',
      message: '申込フォームで使用します。',
    }),
  );
  assert.equal(custom.subject, '一括APIの質問');
  assert.equal(custom.message, '申込フォームで使用します。');

  const form = makeForm();
  form.set('category', category);
  form.delete('subject');
  const result = parseContactFormData(form);
  if (!result.ok) throw new Error('Expected a valid API inquiry');
  assert.equal(result.submission.subject, label);
  assert.equal(result.submission.categoryLabel, label);
  for (const email of [
    buildAdminEmail(result.submission),
    buildAutoReplyEmail(result.submission),
  ]) {
    assert.ok(email.text.includes(label));
  }

  form.set('category', 'products');
  const groupOnly = parseContactFormData(form);
  assert.ok(!groupOnly.ok && groupOnly.fieldErrors.category);
});

await test('an API inquiry rejects blank or unchanged legacy messages and keeps the edited subject', () => {
  const form = makeForm();
  form.set('category', 'email-verification-api');
  form.set('subject', '利用件数についての質問');
  const legacyTemplate = [
    '利用予定のサービス・用途：',
    '想定する検証件数（1日あたりの目安）：',
    '利用したい機能（単件・一括・未定）：',
    '導入希望時期：',
    'ご質問・補足：',
  ].join('\r\n');
  for (const message of ['', legacyTemplate]) {
    form.set('message', message);
    const unchanged = parseContactFormData(form);
    assert.ok(!unchanged.ok && unchanged.fieldErrors.message);
  }

  form.set('message', '判定結果の意味を確認したいです。');
  const result = parseContactFormData(form);
  if (!result.ok) throw new Error('Expected a valid API inquiry');
  assert.equal(result.submission.subject, '利用件数についての質問');
  assert.equal(result.submission.message, '判定結果の意味を確認したいです。');
});

await test('legacy partnership submissions require application fields and preserve input for retry', () => {
  const form = makeForm();
  form.set('category', 'partnership');
  const result = parseContactFormData(form);
  assert.equal(result.ok, false);
  if (result.ok) throw new Error('Expected application fields to be required');
  assert.equal(result.values.category, 'recruit');
  assert.equal(result.values.name, 'フォーム検証');
  assert.equal(result.values.message, '検証用の相談内容');
  for (const field of [
    'role',
    'experienceYears',
    'workStyle',
    'nearestStation',
    'aiTools',
    'portfolioUrl',
  ] as const) {
    assert.ok(result.fieldErrors[field], `${field} must be required`);
  }
});

await test('both application categories include additional information in both email copies', () => {
  for (const category of ['recruit', 'partnership']) {
    const form = makeRecruitForm();
    form.set('category', category);
    form.delete('subject');
    const result = parseContactFormData(form);
    if (!result.ok) throw new Error('Expected valid application');
    assert.equal(result.submission.category, 'recruit');
    assert.equal(result.submission.categoryLabel, '採用・協業・パートナー応募');
    assert.equal(result.submission.subject, '採用・協業・パートナー応募');
    assert.equal(result.submission.isRecruit, true);
    for (const email of [
      buildAdminEmail(result.submission),
      buildAutoReplyEmail(result.submission),
    ]) {
      assert.match(email.text, /カテゴリ: 採用・協業・パートナー応募/);
      assert.match(email.text, /採用・協業・パートナー応募情報:/);
      assert.match(email.text, /職種・主な役割: Webエンジニア/);
      assert.match(email.text, /経験年数: Web開発5年/);
      assert.match(email.text, /https:\/\/example.com\/portfolio/);
    }
    assert.match(
      buildAutoReplyEmail(result.submission).text,
      /採用・協業・パートナー応募については、内容確認後にカジュアル面談可否をご連絡します。/,
    );
  }
});

await test('general inquiries still accept submissions without application fields', () => {
  const result = parseContactFormData(makeForm());
  assert.ok(result.ok && !result.submission.isRecruit);
});

await test('new application fields are preserved on errors and included in both email copies', async () => {
  const form = makeRecruitForm();
  const portfolioUrls =
    'https://example.com/portfolio\nhttps://example.com/resume?file=a&format=pdf';
  form.set('portfolioUrl', portfolioUrls);
  form.set('aiUsagePractices', '目的を明確にする\n出力を<レビュー>する');
  form.set('strengths', '要件整理 & 改善提案');
  form.set('discoverySource', ' Google検索 & SNSの<募集投稿> ');
  const dependencies = {
    shouldMock: () => Promise.resolve(false),
    verify: () => Promise.resolve({ ok: true as const }),
    send: () => Promise.resolve({ ok: false as const, message: '送信失敗' }),
  };

  form.set('experienceYears', '');
  const invalid = await submitContactForm(form, dependencies);
  form.set('experienceYears', 'Web開発5年');
  const verificationFailed = await submitContactForm(form, {
    ...dependencies,
    verify: () => Promise.resolve({ ok: false as const, message: '認証失敗' }),
  });
  const deliveryFailed = await submitContactForm(form, dependencies);
  for (const result of [invalid, verificationFailed, deliveryFailed]) {
    assert.equal(result.data.ok, false);
    assert.equal(result.data.values.nearestStation, '品川駅');
    assert.equal(result.data.values.portfolioUrl, portfolioUrls);
    assert.equal(result.data.values.aiUsagePractices, '目的を明確にする\n出力を<レビュー>する');
    assert.equal(result.data.values.strengths, '要件整理 & 改善提案');
    assert.equal(result.data.values.discoverySource, 'Google検索 & SNSの<募集投稿>');
  }

  const result = parseContactFormData(form);
  if (!result.ok) throw new Error('Expected valid application');
  for (const email of [
    buildAdminEmail(result.submission),
    buildAutoReplyEmail(result.submission),
  ]) {
    assert.match(email.text, /経験年数: Web開発5年/);
    assert.match(email.text, /週の稼働可能時間: 未入力/);
    assert.match(email.text, /最寄駅: 品川駅/);
    assert.ok(
      email.text.includes(`ポートフォリオ・経歴書などあなたがわかるもの（URL）: ${portfolioUrls}`),
    );
    assert.match(email.html, /https:\/\/example.com\/resume\?file=a&amp;format=pdf/);
    assert.match(email.text, /AI利用時に工夫していること: 目的を明確にする\n出力を<レビュー>する/);
    assert.match(email.text, /あなたの強み: 要件整理 & 改善提案/);
    assert.match(email.text, /TechGuideを知ったきっかけ: Google検索 & SNSの<募集投稿>/);
    assert.match(email.html, /TechGuideを知ったきっかけ: Google検索 &amp; SNSの&lt;募集投稿&gt;/);
    assert.match(email.html, /目的を明確にする<br>出力を&lt;レビュー&gt;する/);
    assert.match(email.html, /要件整理 &amp; 改善提案/);
  }
});

await test('preserves attribution on validation errors and successful retry', () => {
  const form = makeForm();
  form.set('email', 'invalid');
  const invalid = parseContactFormData(form);
  assert.equal(invalid.ok, false);
  if (invalid.ok) throw new Error('Expected validation failure');
  assert.equal(invalid.values.landingPage, '/chigasaki/homepage/');
  assert.equal(invalid.values.sourcePage, '/chigasaki/system-development/');
  form.set('email', 'test@example.com');
  const retry = parseContactFormData(form);
  assert.equal(retry.ok, true);
  if (!retry.ok) throw new Error('Expected success');
  assert.equal(retry.submission.landingPage, invalid.values.landingPage);
  assert.equal(retry.submission.sourcePage, invalid.values.sourcePage);
  assert.equal(retry.isBot, false);
  form.set('website', 'spam');
  const bot = parseContactFormData(form);
  assert.ok(bot.ok && bot.isBot);
});

await test('rejects unrecognized attribution from both URLs and hidden form fields', () => {
  const values = createContactFormValuesFromSearchParams(
    new URLSearchParams({
      category: 'lp',
      source_page: 'https://example.com/?email=private@example.com',
    }),
  );
  assert.equal(values.sourcePage, '');
  assert.equal(values.landingPage, '');
  const form = makeForm();
  form.set('landingPage', '/chigasaki/?name=private');
  form.set('sourcePage', '<script>alert(1)</script>');
  const result = parseContactFormData(form);
  assert.ok(result.ok);
  if (!result.ok) throw new Error('Expected valid form');
  assert.equal(result.submission.landingPage, '');
  assert.equal(result.submission.sourcePage, '');
});

await test('adds attribution only to the admin email, and emits a lead once without form text', () => {
  const result = parseContactFormData(makeForm());
  if (!result.ok) throw new Error('Expected valid form');
  const { submission } = result;
  assert.match(buildAdminEmail(submission).text, /流入ページ: \/chigasaki\/homepage\//);
  assert.doesNotMatch(buildAutoReplyEmail(submission).text, /流入ページ|相談元ページ/);
  const leadEvent = createLeadEventTracker();
  assert.equal(leadEvent(null), undefined);
  const receipt = {
    id: 'receipt-1',
    category: submission.category,
    landingPage: submission.landingPage,
    sourcePage: submission.sourcePage,
  };
  assert.deepEqual(leadEvent(receipt), {
    contact_category: 'lp',
    form_name: 'contact',
    inquiry_type: 'lp',
    landing_page: '/chigasaki/homepage/',
    source_page: '/chigasaki/system-development/',
  });
  assert.equal(leadEvent(receipt), undefined);
  assert.ok(leadEvent({ ...receipt, id: 'receipt-2' }));
});

await test('issues a lead receipt only after admin delivery and excludes all failure paths', async () => {
  let sendCalls = 0;
  const dependencies = {
    shouldMock: () => Promise.resolve(false),
    verify: () => Promise.resolve({ ok: true as const }),
    send: () => {
      sendCalls++;
      return Promise.resolve({ ok: true as const });
    },
  };
  const invalid = await submitContactForm(new FormData(), dependencies);
  const challengeFailed = await submitContactForm(makeForm(), {
    ...dependencies,
    verify: () => Promise.resolve({ ok: false as const, message: '確認失敗' }),
  });
  const botForm = makeForm();
  botForm.set('website', 'spam');
  const bot = await submitContactForm(botForm, dependencies);
  assert.equal(sendCalls, 0);
  assert.equal(invalid.status, 400);
  assert.ok('analyticsError' in invalid.data && invalid.data.analyticsError === 'validation');
  assert.equal(challengeFailed.status, 400);
  assert.ok(
    'analyticsError' in challengeFailed.data && challengeFailed.data.analyticsError === 'turnstile',
  );
  assert.ok(bot.data.ok && bot.data.receipt === null);
  const deliveryFailed = await submitContactForm(makeForm(), {
    ...dependencies,
    send: () => Promise.resolve({ ok: false as const, message: '送信失敗' }),
  });
  for (const result of [invalid, challengeFailed, deliveryFailed]) {
    assert.equal(result.data.ok, false);
    assert.ok(!('receipt' in result.data));
  }
  assert.equal(deliveryFailed.status, 500);
  assert.ok(
    'analyticsError' in deliveryFailed.data && deliveryFailed.data.analyticsError === 'server',
  );
  const accepted = await submitContactForm(makeForm(), dependencies);
  assert.equal(sendCalls, 1);
  assert.equal(accepted.status, 200);
  assert.ok(accepted.data.ok && accepted.data.receipt?.id);
  if (accepted.data.ok) {
    assert.equal(accepted.data.receipt?.landingPage, '/chigasaki/homepage/');
    assert.ok(!('email' in (accepted.data.receipt ?? {})));
  }
  const replyFailed = await submitContactForm(makeForm(), {
    ...dependencies,
    send: () => Promise.resolve({ ok: true as const, message: '受付済み・控えは未送信' }),
  });
  assert.ok(replyFailed.data.ok && replyFailed.data.receipt?.id);
});

await test('checks the contact email after Turnstile and preserves the form when the address is rejected', async () => {
  const form = makeForm();
  const calls: string[] = [];
  const dependencies = {
    shouldMock: () => Promise.resolve(false),
    verify: () => {
      calls.push('turnstile');
      return Promise.resolve({ ok: true as const });
    },
    isEmailRejected: (email: string) => {
      calls.push('email');
      assert.equal(email, 'test@example.com');
      return Promise.resolve(true);
    },
    send: () => {
      calls.push('send');
      return Promise.resolve({ ok: true as const });
    },
  };

  const result = await submitContactForm(form, dependencies);
  assert.deepEqual(calls, ['turnstile', 'email']);
  assert.equal(result.status, 400);
  if (result.data.ok) throw new Error('Expected an email field error');
  assert.ok('email' in result.data.fieldErrors && result.data.fieldErrors.email);
  assert.equal(result.data.values.message, '検証用の相談内容');
  assert.equal(result.data.analyticsError, 'validation');
  assert.ok(!('receipt' in result.data));

  calls.length = 0;
  form.set('website', 'spam');
  assert.equal((await submitContactForm(form, dependencies)).status, 200);
  assert.deepEqual(calls, ['turnstile']);

  form.delete('website');
  const retry = await submitContactForm(form, {
    ...dependencies,
    isEmailRejected: () => Promise.resolve(false),
  });
  assert.ok(retry.data.ok && retry.data.receipt?.id);
  assert.deepEqual(calls, ['turnstile', 'turnstile', 'send']);
});

await test('only a supported negative verification result blocks a contact submission', async () => {
  const key = 'a'.repeat(64);
  const email = 'test@example.com';
  const responses = [
    [Response.json({ status: 'likely_invalid', reason: 'null_mx', cached: false }), true],
    [
      Response.json({ status: 'likely_invalid', reason: 'recipient_not_found', cached: true }),
      true,
    ],
    [Response.json({ status: 'likely_invalid', reason: 'unexpected', cached: false }), false],
    [Response.json({ status: 'likely_invalid' }), false],
    [Response.json({ status: 'accepted', reason: 'rcpt_accepted', cached: false }), false],
    [Response.json({ status: 'unknown', reason: 'timeout', cached: false }), false],
    [Response.json({ error: 'rate_limited' }, { status: 429 }), false],
    [Response.json({ error: 'unavailable' }, { status: 503 }), false],
    [new Response('not json'), false],
  ] as const;

  for (const [response, rejected] of responses) {
    const fetchVerification = test.mock.fn<typeof fetch>(() => Promise.resolve(response));
    assert.equal(await isContactEmailRejected(email, key, fetchVerification), rejected);
    assert.equal(fetchVerification.mock.callCount(), 1);
    const [url, request] = fetchVerification.mock.calls[0].arguments;
    assert.equal(url, 'https://email-check.techguide.jp/api/v1/email/verify');
    assert.equal(request?.method, 'POST');
    assert.equal(new Headers(request?.headers).get('Authorization'), `Bearer ${key}`);
    assert.equal(request?.body, JSON.stringify({ email }));
    assert.equal(request?.redirect, 'error');
    assert.ok(request?.signal);
  }

  const timeout = () => Promise.reject(new DOMException('Timed out', 'TimeoutError'));
  assert.equal(await isContactEmailRejected(email, key, timeout), false);

  const fetchWithoutKey = test.mock.fn<typeof fetch>(() => Promise.resolve(Response.json({})));
  assert.equal(await isContactEmailRejected(email, undefined, fetchWithoutKey), false);
  assert.equal(fetchWithoutKey.mock.callCount(), 0);
});

await test('development mock sends no external requests and gives bots no lead receipt', async () => {
  const never = (): Promise<never> => Promise.reject(new Error('External request must not happen'));
  const dependencies = {
    shouldMock: () => Promise.resolve(true),
    verify: never,
    isEmailRejected: never,
    send: never,
  };
  const result = await submitContactForm(makeForm(), dependencies);
  assert.ok(result.data.ok && result.data.receipt?.id);
  const bot = makeForm();
  bot.set('website', 'spam');
  const ignored = await submitContactForm(bot, dependencies);
  assert.ok(ignored.data.ok && ignored.data.receipt === null);
});

await test('an omitted subject uses the selected category label', () => {
  const form = makeForm();
  form.delete('subject');
  const result = parseContactFormData(form);
  assert.ok(result.ok);
  if (result.ok) assert.equal(result.submission.subject, 'LP・Webサイト制作の相談');
});

await test('verification failures expose only a safe reason, preserve input and never send mail', async () => {
  for (const [reason, expected] of [
    ['server_expired_or_duplicate', 'server_expired_or_duplicate'],
    ['private@example.com', 'server_unknown'],
  ]) {
    const result = await submitContactForm(makeForm(), {
      shouldMock: () => Promise.resolve(false),
      verify: () => Promise.resolve({ ok: false as const, message: '再確認してください', reason }),
      send: () => {
        throw new Error('Mail must not be sent');
      },
    });
    assert.equal(result.status, 400);
    assert.ok(
      'analyticsErrorReason' in result.data && result.data.analyticsErrorReason === expected,
    );
    assert.equal(result.data.values.name, 'フォーム検証');
    assert.equal(result.data.values.message, '検証用の相談内容');
    assert.ok(!('receipt' in result.data));
  }
});

await test('Motenji accepts selected answers with no free-text message and includes the choices in both emails', async () => {
  const form = makeForm();
  form.set('category', 'recruit');
  form.delete('message');
  form.set('motenjiTopic', 'sales');
  form.set('motenjiDetail', 'outreach');

  const result = await submitContactForm(
    form,
    {
      shouldMock: () => Promise.resolve(false),
      verify: () => Promise.resolve({ ok: true as const }),
      isEmailRejected: (email) => {
        assert.equal(email, 'test@example.com');
        return Promise.resolve(false);
      },
      send: (submission) => {
        assert.equal(submission.category, 'motenji');
        assert.equal(submission.subject, '案件探し・営業・商談');
        assert.equal(submission.message, '');
        for (const email of [buildAdminEmail(submission), buildAutoReplyEmail(submission)]) {
          assert.match(email.text, /相談カテゴリ: 案件探し・営業・商談/);
          assert.match(email.text, /選んだ相談内容: 声のかけ方や紹介の頼み方を考えたい/);
        }
        return Promise.resolve({ ok: true as const });
      },
    },
    true,
  );

  assert.equal(result.status, 200);
  assert.ok(result.data.ok && result.data.receipt?.category === 'motenji');
});

await test('Motenji validates the topic and rejects answers for a different topic', () => {
  const form = makeForm();
  assert.ok(!parseContactFormData(form, true).ok);

  form.set('motenjiTopic', 'event');
  form.set('motenjiDetail', 'outreach');
  const result = parseContactFormData(form, true);
  assert.ok(!result.ok && result.fieldErrors.motenjiDetail);
  assert.equal(result.values.motenjiTopic, 'event');
  assert.equal(result.values.motenjiDetail, 'outreach');
  assert.equal(result.values.name, 'フォーム検証');

  form.set('motenjiDetail', 'unsure');
  assert.ok(parseContactFormData(form, true).ok);

  form.set('category', 'motenji');
  assert.ok(!parseContactFormData(form).ok);
});

await test('Motenji sends separate operator and applicant emails using reciprocal reply-to addresses', async () => {
  const { deliverContactEmails } = await import('./deliverContactEmails.ts');
  const form = makeForm();
  form.set('motenjiTopic', 'sales');
  form.set('motenjiDetail', 'meeting');
  const result = parseContactFormData(form, true);
  if (!result.ok) throw new Error('Expected a valid Motenji inquiry');

  const sent: { to: unknown; replyTo?: unknown; subject: string }[] = [];
  const send = await deliverContactEmails(
    result.submission,
    'TechGuide <sender@example.com>',
    'operator@example.com',
    (email) => {
      sent.push({ to: email.to, replyTo: email.replyTo, subject: email.subject ?? '' });
      return Promise.resolve(true);
    },
  );
  assert.deepEqual(send, { ok: true });
  assert.deepEqual(
    sent.map(({ to, replyTo }) => ({ to, replyTo })),
    [
      { to: ['operator@example.com'], replyTo: 'test@example.com' },
      { to: ['test@example.com'], replyTo: 'operator@example.com' },
    ],
  );
  assert.match(sent[0].subject, /モテンジ！受託相談/);
  assert.match(sent[1].subject, /ご相談を受け付けました/);

  let calls = 0;
  const receiptFailure = await deliverContactEmails(
    result.submission,
    'TechGuide <sender@example.com>',
    'operator@example.com',
    () => Promise.resolve(++calls === 1),
  );
  assert.ok(receiptFailure.ok && receiptFailure.message?.includes('内容は届いています'));
  assert.equal(calls, 2);
});
