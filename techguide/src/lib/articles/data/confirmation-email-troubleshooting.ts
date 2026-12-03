import type { Article, ArticleTextLink } from '../types';

const emailCheckUrl = 'https://email-check.techguide.jp/';
const title = 'フォームの確認メールが届かないケースを減らす';
const cover = '/images/articles/confirmation-email-prevention.webp';
const coverAlt = 'フォーム運営者ができる3つの対策。入力チェック、不達対応、完了画面。';
const description =
  '確認メールが届かないケースを減らしたいフォーム運営者へ。イベント申し込みを例に、アドレスの入力ミスを減らす工夫、メールの配信設定、完了画面での案内を紹介します。';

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
  lead: 'イベント前日、運営に「申し込んだのに確認メールが来ません」という連絡が入ったとします。何件も続けば、当日の準備の合間に受付記録を探し、メールを送り直すことになります。こうした対応を減らすために、フォームの入力欄、配信設定、完了画面を見直します。',
  blocks: [
    {
      type: 'heading',
      id: 'check-address',
      text: '受付を確定する前に、アドレスの間違いを知らせる',
    },
    {
      type: 'paragraph',
      text: [
        {
          type: 'strong',
          text: '入力ミスを見つけたら、メールアドレス欄の近くに直し方を出します。',
        },
        'たとえば「@」が抜けていたら、その場で「@が入っていません」と表示します。「@」の後ろによくある打ち間違いがあれば、正しい綴りの候補を示します。確認画面にも入力したアドレスを表示しておくと、申し込みを確定する前に見直せます。',
      ],
    },
    {
      type: 'paragraph',
      text: [
        'メールを送る前に、相手のメールサービスがその宛先を受け付けるか確かめる方法もあります。TechGuideでは、受信できるアドレスと存在しないアドレスで判定を試しました。存在しない方には「宛先がない」と返りました。結果の表示は、',
        emailCheckLink('無料ツールの判定例で確認できます', '/#result-examples'),
        '。',
      ],
    },
    {
      type: 'paragraph',
      text: [
        '相手のメールサービスの設定によっては、宛先が存在するか判定できないこともあります。このときは、綴りを見直せるようにしたうえで、申し込みを受け付けます。（',
        emailCheckLink('メールが届く仕組み', '/guide/mail-servers'),
        '、',
        emailCheckLink('「確認できず」と表示される理由', '/guide/catch-all'),
        '）',
      ],
    },
    {
      type: 'heading',
      id: 'trace-delivery',
      text: '送信元を認証し、送れなかったメールを運営に知らせる',
    },
    {
      type: 'paragraph',
      text: [
        '自社ドメインのアドレスを差出人に使うなら、配信サービスの手順に沿って送信元を認証します。これは、受け取る側がアドレスの「@」より後ろのドメイン名をもとに、正規の送信元か確かめられるようにする設定です。Gmailでは、認証を設定すると、メールが拒否されたり迷惑メールに振り分けられたりする可能性を下げられます。（',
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
      text: [
        {
          type: 'strong',
          text: 'メールを送れなかったときは、運営の担当者に通知が届くようにします。',
        },
        '受付番号とメールごとの配信記録を結び付けておくと、通知を受けた時点で、対応が必要な申し込みが分かります。配信サービスが自動で送り直している間は、結果が出るのを待ちます。「宛先がない」と返り、別の連絡手段で本人に正しいアドレスを確かめられたら、宛先を直して再送します。',
      ],
    },
    {
      type: 'paragraph',
      text: 'TechGuideの「TicketCraft」は、イベントの申し込みと当日の受付を管理するサービスです。登録完了メールを送ると、配信サービスがメールごとに付けた番号を送信記録に残します。TechGuideのメルマガ配信サービス「MailMaga」では、配信に失敗したとき、一時的な失敗かどうかも記録します。',
    },
    {
      type: 'heading',
      id: 'prepare-next-time',
      text: '完了画面に受付番号と次の案内を載せる',
    },
    {
      type: 'paragraph',
      text: '当日の受付に番号が必要なら、申し込み完了画面にもその番号を表示します。開催日時や会場への行き方が分かる案内ページへのリンクも載せます。メールを待つ間にも参加者は当日の準備を進められ、問い合わせが来たときは運営も受付番号をもとに申し込みを探せます。',
    },
    {
      type: 'heading',
      id: 'measure-results',
      text: '次の募集前に、フォームから1件試す',
    },
    {
      type: 'paragraph',
      text: [
        {
          type: 'strong',
          text: 'まず、運営が受信できるアドレスで、フォームから1件テスト送信します。',
        },
        '申し込みの流れに沿って、入力した宛先を見直せるか、受付番号と当日の案内が完了画面に出るか、確認メールが届くかを確かめます。次の募集を始める前なら、気づいた箇所を直す時間も取れます。',
      ],
    },
    {
      type: 'paragraph',
      text: '対策後は、最初の送信で「宛先がない」と返ったメールの割合と、再送依頼があった申し込みの割合を見ます。前の開催と比べるときは、開催前の同じ日数を集計すると、申し込みの件数が違っても比べやすくなります。',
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
