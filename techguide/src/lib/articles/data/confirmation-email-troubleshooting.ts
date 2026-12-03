import type { Article, ArticleTextLink } from '../types';

const emailCheckUrl = 'https://email-check.techguide.jp/';
const title = 'フォームの確認メールが届かないケースを減らす';
const cover = '/images/articles/confirmation-email-prevention.webp';
const coverAlt = 'フォーム運営者ができる3つの対策。入力チェック、不達対応、完了画面。';
const description =
  '申し込みや予約の確認メールが届かないケースを減らす方法を、フォーム運営者向けに解説します。アドレスの入力チェック、配信設定と不達対応、完了画面の工夫を紹介します。';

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
  title,
  description,
  category: 'it-adoption',
  tags: ['メール配信', 'フォーム運用', 'イベント運営'],
  status: 'published',
  publishedAt: '2026-12-03',
  readingTimeMinutes: 3,
  thumbnail: { src: cover, alt: coverAlt, layout: 'standalone', placement: 'after-intro' },
  lead: '確認メールが届かないと、申し込みが済んだことや当日の案内が伝わりません。フォーム運営者ができる対策は、入力ミスを減らすこと、送信エラーに早く気づくこと、完了画面にも必要な情報を載せることです。',
  blocks: [
    {
      type: 'heading',
      id: 'check-address',
      text: 'フォームでアドレスの入力ミスを減らす',
    },
    {
      type: 'paragraph',
      text: '「@」の抜けなど、明らかな入力ミスはフォームを送る前に知らせます。メールアドレス欄の近くに間違いの内容を表示し、よくあるドメイン名の打ち間違いには修正候補を出します。入力内容の確認画面がある場合は、アドレスも表示して受付前に見直せるようにします。',
    },
    {
      type: 'paragraph',
      text: [
        'メールを送る前に、相手のメールサービスがその宛先を受け付けるかを調べる方法もあります。TechGuideでは、受信できるアドレスと存在しないアドレスで判定を確かめました。存在しない方には「宛先がない」という応答が返りました。結果の表示は、',
        emailCheckLink('無料ツールの判定例で確認できます', '/#result-examples'),
        '。',
      ],
    },
    {
      type: 'paragraph',
      text: [
        '相手のメールサービスによっては、宛先が存在するか判定できないこともあります。その場合は綴りの見直しを案内し、フォームの受付は続けます。（',
        emailCheckLink('メールが届く仕組み', '/guide/mail-servers'),
        '、',
        emailCheckLink('「確認できず」と表示される理由', '/guide/catch-all'),
        '）',
      ],
    },
    {
      type: 'heading',
      id: 'trace-delivery',
      text: '送信元を認証し、届かなかったメールに早く対応する',
    },
    {
      type: 'paragraph',
      text: [
        '自社ドメインを送信元に使う場合は、配信サービスの手順に沿って送信元を認証します。受信側が正規の送信元か確認できるようになり、認証の不足による受信拒否や迷惑メールへの振り分けを減らせます。（',
        {
          type: 'link',
          text: 'Gmailのメール送信者ガイドライン',
          href: 'https://support.google.com/mail/answer/81126?hl=ja',
          eventName: 'article_cta_click',
          target: 'external-case',
          isExternal: true,
        },
        '）',
      ],
    },
    {
      type: 'paragraph',
      text: '受付番号と、配信サービスがメールごとに付けるIDをひも付けます。送れなかったときに運営に通知が届くようにしておくと、問い合わせの前に対応できます。一時的な失敗は配信サービスの再試行結果を確認します。「宛先がない」場合は、別の連絡手段で申し込んだ人に正しいアドレスを確認できれば、宛先を直してから再送します。',
    },
    {
      type: 'paragraph',
      text: 'TechGuideの「TicketCraft」は、イベントの申し込みと当日の受付を管理するサービスです。登録完了メールの送信記録に、配信サービスがメールに付けたIDを残しています。TechGuideのメルマガ配信サービス「MailMaga」では、メールが届かなかったときに、一時的な失敗かどうかを分けて記録しています。',
    },
    {
      type: 'heading',
      id: 'prepare-next-time',
      text: '完了画面に受付番号と次の案内を載せる',
    },
    {
      type: 'paragraph',
      text: '申し込み完了画面に、受付番号、次に必要な手続き、問い合わせ先を表示します。イベントであれば、開催日時や当日の案内を確認できるリンクも載せます。メールが届く前でも、申し込んだ人が受付を確認して次に進めるようになります。',
    },
    {
      type: 'heading',
      id: 'measure-results',
      text: '宛先の誤りによる不達と再送依頼が減ったかを見る',
    },
    {
      type: 'paragraph',
      text: '対策の前後で同じ日数を取り、「宛先がない」と返った初回送信の割合と、申し込みに対して再送依頼があった割合を比べます。フォームの入力チェックを変えたら前者を、完了画面の案内を変えたら後者を追うと、どの対策に効果があったか把握しやすくなります。',
    },
  ],
  primaryCta: {
    label: 'フォーム向けメールアドレス検証APIを見る',
    description:
      'フォームの受付前に、メールアドレスの形式やドメインの受信設定を確かめ、入力ミスの見直しを案内できます。',
    href: new URL('/developers', emailCheckUrl).href,
    eventName: 'article_cta_click',
    target: 'email-check',
    placement: 'bottom',
    isExternal: true,
  },
  relatedSlugs: ['designing-for-maintenance-and-improvement'],
  seo: {
    title: `${title} | TechGuide`,
    description,
    ogImage: cover,
    imageAlt: coverAlt,
  },
};
