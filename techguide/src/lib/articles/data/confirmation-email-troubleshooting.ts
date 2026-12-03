import type { Article, ArticleTextLink } from '../types';

const emailCheckUrl = 'https://email-check.techguide.jp/';
const cover = '/images/articles/confirmation-email-troubleshooting.webp';
const coverAlt = '確認メールが届かないときに調べる順番。宛先、送信記録、受信箱。';
const description =
  'フォームの確認メールが届かないときに、入力したアドレス、運営側の送信記録、受信箱の順に確認する方法を紹介します。';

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
  description,
  category: 'it-adoption',
  tags: ['メール配信', 'フォーム運用', 'イベント運営'],
  status: 'published',
  publishedAt: '2026-12-03',
  readingTimeMinutes: 3,
  thumbnail: { src: cover, alt: coverAlt, layout: 'standalone', placement: 'after-intro' },
  lead: '申し込みは終わったのに、確認メールが見当たらない。まず、入力したメールアドレスを見直します。間違いがなければ、受付番号や受付時刻を運営に伝えると、メールを送った記録を探してもらえます。',
  blocks: [
    {
      type: 'heading',
      id: 'check-address',
      text: '入力したメールアドレスを見直す',
    },
    {
      type: 'paragraph',
      text: '申し込み完了画面や控えにアドレスが表示されていれば、「@」の前後に文字の抜けや打ち間違いがないか確認します。間違いがあり、自分で直せない場合は、正しいアドレスを運営に伝えて送り直してもらいましょう。',
    },
    {
      type: 'paragraph',
      text: [
        '運営側では、メールを送らずに、相手のメールサービスが宛先を受け付けるか調べられます。TechGuideでは、メールを受け取れるアドレスと、存在しないアドレスを比べました。存在しない方を調べると、相手のメールサービスから「宛先がない」と返ってきました。ツールの画面では、',
        emailCheckLink('結果がどう表示されるか', '/#result-examples'),
        'を確認できます。',
      ],
    },
    {
      type: 'paragraph',
      text: [
        '相手のメールサービスによっては、結果が「確認できず」になることがあります。その場合は、申し込んだ人に綴りを見直してもらいます。詳しくは',
        emailCheckLink('メールが届く仕組み', '/guide/mail-servers'),
        'と',
        emailCheckLink('「確認できず」と表示される理由', '/guide/catch-all'),
        'を参照してください。',
      ],
    },
    {
      type: 'heading',
      id: 'trace-delivery',
      text: '運営側で、送信記録を探す',
    },
    {
      type: 'paragraph',
      text: 'アドレスが合っていれば、運営側で受付番号や受付時刻をもとに、そのメールを送った記録を探します。メールの配信サービスを使っている場合は、そこで送信結果を確認できます。',
    },
    {
      type: 'list',
      items: [
        [
          { type: 'strong', text: '配信サービスに記録がない。' },
          'フォームがメールを送る処理を始めたか、途中でエラーが出ていないか確認します。',
        ],
        [
          { type: 'strong', text: 'まだ送信中。' },
          '配信サービスが自動で送り直している場合は、その結果を待ちます。',
        ],
        [
          { type: 'strong', text: 'メールが戻ってきた。' },
          '表示された理由を確認します。「宛先がない」なら綴りを見直し、「容量がいっぱい」なら申し込んだ人に伝えます。',
        ],
      ],
    },
    {
      type: 'paragraph',
      text: 'TechGuideの「TicketCraft」は、イベントの申し込みと当日の受付を管理するサービスです。登録完了メールを送ると、配信サービスがそのメールに付けた番号を記録します。問い合わせが来たら、その番号で該当するメールの送信結果を探せます。',
    },
    {
      type: 'paragraph',
      text: 'TechGuideのメルマガ配信サービス「MailMaga」では、戻ってきたメールのうち、一時的に送れなかったものを区別して記録しています。',
    },
    {
      type: 'heading',
      id: 'check-mailbox',
      text: '送信元や件名で受信箱を探す',
    },
    {
      type: 'paragraph',
      text: '相手のメールサービスが受け付けたことを確認できたら、運営から送信元と件名を伝えます。申し込んだ人は、その情報でメールを検索し、迷惑メールや別のフォルダーも探します。会社のメールなら、社内の迷惑メール対策で保留になっていないか担当者に確認できます。',
    },
    {
      type: 'heading',
      id: 'prepare-next-time',
      text: '申し込み完了画面に、受付番号と問い合わせ先を載せる',
    },
    {
      type: 'paragraph',
      text: [
        '受付番号と問い合わせ先が画面にあれば、確認メールが届かなくても申し込んだ人は運営に連絡できます。運営側も、受付番号から送信記録を探せます。入力ミスが疑われるときに、その場で見直しを促したい場合は、',
        emailCheckLink('フォーム向けメールアドレス検証API', '/developers'),
        'を使えます。',
      ],
    },
  ],
  primaryCta: {
    label: 'メールアドレスの存在を無料で確認する',
    description:
      'メールを送らずに、アドレスの綴りや、相手のメールサービスからの応答を確認できます。1件ずつ登録せずに確認できます。',
    href: emailCheckUrl,
    eventName: 'article_cta_click',
    target: 'email-check',
    placement: 'bottom',
    isExternal: true,
  },
  relatedSlugs: ['designing-for-maintenance-and-improvement'],
  seo: {
    title: 'フォームの確認メールが届かないときの調べ方 | TechGuide',
    description,
    ogImage: cover,
    imageAlt: coverAlt,
  },
};
