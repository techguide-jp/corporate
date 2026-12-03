import type { Article, ArticleTextLink } from '../types';

const emailCheckUrl = 'https://email-check.techguide.jp/';
const title = 'フォームで「確認メールが届かない」を減らす';
const cover = '/images/articles/confirmation-email-steps.webp';
const coverAlt = '申し込みフォームでできる3つの工夫。入力ミスを防ぐ、送れたか見る、画面で案内。';
const description =
  '確認メールが届かないことを減らすために、申し込みを受け付ける人ができる工夫を紹介します。アドレスのまちがいを知らせ、送れなかったメールに気づき、画面でも当日のことを案内します。';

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
  lead: 'イベントの前の日に「申し込んだのに、メールが来ません」と連絡が来たとします。確認メールは、申し込みができたことを知らせるメールです。送り直しが何件もあると、イベントの準備に使える時間が減ります。申し込みの画面（フォーム）とメールの送り方を見直して、こうした連絡を減らします。',
  blocks: [
    {
      type: 'heading',
      id: 'check-address',
      text: 'アドレスのまちがいを、その場で知らせる',
    },
    {
      type: 'paragraph',
      text: [
        {
          type: 'strong',
          text: 'メールアドレスを書く欄のすぐ下に、どこを直せばいいか出します。',
        },
        'たとえば「@」がなければ、「@が入っていません」と出します。申し込みを送る前に、書いたアドレスをもう一度見られるようにしておくと、その場で直せます。',
      ],
    },
    {
      type: 'paragraph',
      text: [
        'メールを送る前に、相手のメールサービスがそのアドレスを受け付けるか調べる方法もあります。TechGuideで試したとき、作られていないアドレスには「宛先がない」と返りました。これは、そのアドレスが見つからないという意味です。（',
        emailCheckLink('画面に出る結果の例を見る', '/#result-examples'),
        '）',
      ],
    },
    {
      type: 'paragraph',
      text: [
        '相手のメールサービスからはっきりした答えが返らないこともあります。そのときは、アドレスにまちがいがないか見直すように案内し、申し込みを受け付けます。（',
        emailCheckLink('メールが届くしくみ', '/guide/mail-servers'),
        '、',
        emailCheckLink('アドレスを確かめられないことがある理由', '/guide/catch-all'),
        '）',
      ],
    },
    {
      type: 'heading',
      id: 'trace-delivery',
      text: 'メールが送れなかったら、すぐに分かるようにする',
    },
    {
      type: 'paragraph',
      text: [
        {
          type: 'strong',
          text: 'メールが送れなかったとき、イベントを開く人にお知らせが来るようにします。',
        },
        '申し込みの番号と、メールを送った記録をつないでおくと、どの人のメールが送れなかったか分かります。',
      ],
    },
    {
      type: 'paragraph',
      text: 'メールを送るサービスが自動でもう一度送ろうとしているときは、結果を待ちます。「宛先がない」と返ったときは、ほかの方法で本人に連絡できれば、正しいアドレスを聞いて送り直します。',
    },
    {
      type: 'paragraph',
      text: 'TechGuideの「TicketCraft」は、イベントの申し込みや当日の受け付けに使うサービスです。確認メールを送ったときに、1通ずつにつく番号を記録しています。',
    },
    {
      type: 'paragraph',
      text: 'TechGuideの「MailMaga」は、お知らせメールをまとめて送るサービスです。一時的に送れなかったメールを分けて記録します。',
    },
    {
      type: 'paragraph',
      text: [
        '自分の会社のメールアドレスで送るときは、本当にその会社から送ったメールだと分かるように設定します。メールを送るサービスの説明で「送信元の認証」を探します。Gmailでは、この設定で受け取りを断られたり、迷惑メールに入ったりすることを減らせます。（',
        {
          type: 'link',
          text: 'Gmailの公式ガイド',
          href: 'https://support.google.com/mail/answer/81126?hl=ja',
          eventName: 'article_cta_click',
          target: 'external-case',
          isExternal: true,
        },
        '）',
      ],
    },
    {
      type: 'heading',
      id: 'prepare-next-time',
      text: '申し込みが終わった画面でも、当日のことを知らせる',
    },
    {
      type: 'paragraph',
      text: '申し込みが終わった画面に、イベントの日にち、時間、場所を出します。当日に「受付番号」が必要なら、その番号も出します。受付番号は、どの申し込みかを探すときに使う番号です。これなら、メールを待たなくても、いつどこへ行くかが伝わります。',
    },
    {
      type: 'heading',
      id: 'measure-results',
      text: '申し込みを受け付ける前に、自分で1回試す',
    },
    {
      type: 'paragraph',
      text: 'イベントを開く人が、自分のメールアドレスで1回申し込んでみます。次の3つを見ます。',
    },
    {
      type: 'list',
      items: [
        '書いたアドレスを、申し込みを送る前に見直せるか。',
        '最後の画面で、当日の案内や必要な番号が見られるか。',
        '自分のところに、確認メールが届くか。',
      ],
    },
    {
      type: 'paragraph',
      text: '次のイベントでは、アドレスが見つからず送れなかったメールと、「送り直してください」と連絡があった申し込みを数えます。前のイベントと比べるときは、どちらも申し込み100件あたりで何件だったかを見ます。',
    },
  ],
  primaryCta: {
    label: 'フォームにアドレスのチェックを入れる方法を見る',
    description:
      'アドレスを受け付けられるか調べるしくみです。フォームを作る人向けに、使い方を紹介しています。',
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
