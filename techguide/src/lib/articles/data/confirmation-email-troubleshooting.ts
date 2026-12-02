import type { Article, ArticleTextLink } from '../types';

const emailCheckUrl = 'https://email-check.techguide.jp/';
const cover = '/images/articles/email-check-result-examples.webp';
const coverAlt = 'email-checkに表示される宛先を受付、届かない可能性、確認できずの3つの結果例';

function emailCheckLink(text: string, path: string): ArticleTextLink {
  return {
    type: 'link',
    text,
    href: new URL(path, emailCheckUrl).href,
    eventName: 'article_cta_click',
    target: 'email-check',
    isExternal: true,
  };
}

export const confirmationEmailTroubleshootingArticle: Article = {
  slug: 'confirmation-email-troubleshooting',
  title: 'フォームの確認メールが届かないときの調べ方',
  description:
    '申込や会員登録の確認メールが届かないときに、入力された宛先、配信サービスのログ、受信側の設定を順に調べる方法を、TechGuideの検証例とあわせて紹介します。',
  category: 'it-adoption',
  tags: ['メール配信', 'フォーム運用', 'イベント運営'],
  status: 'published',
  publishedAt: '2026-12-03',
  readingTimeMinutes: 4,
  thumbnail: { src: cover, alt: coverAlt, layout: 'standalone', placement: 'after-intro' },
  lead: '「申し込んだのに確認メールが来ません」と連絡を受けたら、まず申込番号や受付時刻を確認します。記録を手掛かりに、入力された宛先、配信サービスのログ、受信側の設定の順に調べると、どこから対応すればよいか分かります。',
  blocks: [
    {
      type: 'heading',
      id: 'check-address',
      text: '入力されたメールアドレスを確認する',
    },
    {
      type: 'paragraph',
      text: '申込記録を開き、「@」の前後の綴りを申込者と確認します。ドメインの受信設定を調べるDNS照会と、受信サーバーにその宛先を伝えて応答を確認するSMTP照会では、得られる情報が違います。',
    },
    {
      type: 'paragraph',
      text: [
        '2026年11月27日に、TechGuideは許可を得た試験用宛先2件を照会しました。受信可能な宛先は受け付けられ、存在しない宛先には不存在を示す応答が返りました。照会時にメール本文は送っていません。',
        emailCheckLink('このときの応答に基づく判定例を見る', '/#result-examples'),
        '。',
      ],
    },
    {
      type: 'paragraph',
      text: [
        '受信サーバーが照会を一時的に保留したり、未登録の宛先も一律で受け付けたりすることがあります。判定できないときは、綴りを確認し、必要に応じて本人と確認します。仕組みは',
        emailCheckLink('メールが届く仕組み（MX・SMTP）', '/guide/mail-servers'),
        'と',
        emailCheckLink('キャッチオールと結果の読み方', '/guide/catch-all'),
        'で解説しています。',
      ],
    },
    {
      type: 'heading',
      id: 'trace-delivery',
      text: '配信ログでどこまで進んだかを調べる',
    },
    {
      type: 'paragraph',
      text: 'TicketCraftの次回案内登録の試験では、登録完了メール1通について、アプリの送信記録と配信サービスのメッセージIDを確認しました。この記録から送信が受け付けられたことが分かり、次は同じIDで配信後の状況を調べられます。試験で確認したのは送信記録までです。',
    },
    {
      type: 'list',
      items: [
        [
          { type: 'strong', text: '配信サービスに記録がない。' },
          '申込処理のあとに送信を依頼できたか、アプリのエラーや待機中の処理を確認します。',
        ],
        [
          { type: 'strong', text: '一時的に保留された。' },
          '配信サービスの再試行状況を確認します。再送を重ねると、先に送った分も後から届く場合があります。',
        ],
        [
          { type: 'strong', text: '受信サーバーから差し戻された。' },
          '宛先の不存在、受信拒否、容量不足など、ログにある理由を読みます。MailMagaでは、配信後の通知から差し戻しを記録し、一時的な失敗を区別しています。',
        ],
      ],
    },
    {
      type: 'heading',
      id: 'check-mailbox',
      text: '受信サーバーが受け付けていたら、受信側を確認する',
    },
    {
      type: 'paragraph',
      text: '配信ログが受信サーバーへの引き渡しを示していたら、申込者に送信元と件名を伝え、迷惑メールや振り分け先も含めて探してもらいます。会社のメールなら、組織のメール管理者が確認できる隔離フォルダーもあります。',
    },
    {
      type: 'heading',
      id: 'prepare-next-time',
      text: '次の未着に備えて、申込記録と送信記録をつなぐ',
    },
    {
      type: 'paragraph',
      text: [
        '申込番号から送信時刻と配信サービスのメッセージIDをたどれるようにすると、問い合わせを受けた担当者が調べやすくなります。申込時に入力の見直しも案内したい場合は、',
        emailCheckLink('メールアドレス検証APIの仕様と導入方法', '/developers'),
        'を参照してください。',
      ],
    },
  ],
  primaryCta: {
    label: 'メールアドレスの存在を無料で確認する',
    description: '形式、受信先の設定、宛先への応答を確認できます。1件ずつの確認は登録不要です。',
    href: emailCheckUrl,
    eventName: 'article_cta_click',
    target: 'email-check',
    placement: 'bottom',
    isExternal: true,
  },
  relatedSlugs: ['designing-for-maintenance-and-improvement'],
  seo: {
    title: 'フォームの確認メールが届かないときの調べ方 | TechGuide',
    description:
      '確認メールが届かない原因を、宛先・配信ログ・受信側の設定から切り分けます。TicketCraftで確認した送信記録と、SMTP照会の判定例も紹介します。',
    ogImage: cover,
    imageAlt: coverAlt,
  },
};
