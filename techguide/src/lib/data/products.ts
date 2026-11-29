import type { ActionLink, ShowcaseItem } from '$lib/types/content';

const macClipy: ShowcaseItem = {
  title: 'MacClipy',
  description: 'コピー履歴を検索し、ショートカットやメニューバーから呼び出せるmacOSアプリです。',
  image: '/images/macclipy/macclipy-web-hero-rich.webp',
  href: '/macclipy/',
  ctaLabel: 'MacClipyを見る',
};

const safeQr: ShowcaseItem = {
  title: 'SafeQR',
  description: 'QRコードのリンクを開く前に確認できるiPhone・iPad向けアプリです。',
  image: '/images/showcase/safeqr-hero.webp',
  href: '/safeqr/',
  ctaLabel: 'SafeQRのサポートを見る',
};

export const featuredProductItems: ShowcaseItem[] = [
  {
    title: 'TicketCraft',
    description: 'イベントの申込・決済・当日受付をまとめて管理できます。',
    image: '/images/showcase/ticketcraft-hero.webp',
    href: 'https://ticketcraft.jp/',
    ctaLabel: 'イベント運営サービスを見る',
  },
  {
    title: 'AudioScript',
    description: '音声や動画を文字起こしし、聞き返したい発言をすぐに探せます。',
    image: '/images/showcase/audioscript-hero.webp',
    href: 'https://audioscript.work/',
    ctaLabel: '文字起こしツールを見る',
  },
  {
    title: 'Koi-Tre（コイトレ）',
    description: '初対面やデートの会話をAI相手に練習し、返し方のヒントを得られます。',
    image: '/images/showcase/koi-tre-hero.webp',
    href: 'https://app.koi-tre.com/',
    ctaLabel: 'コイトレを見る',
  },
];

export const productItems: ShowcaseItem[] = [
  ...featuredProductItems,
  {
    title: 'MailMaga',
    description: 'メルマガやステップメールの配信、読者への返信を一か所で管理できます。',
    image: '/images/showcase/mailmaga-hero.webp',
    href: 'https://app.mailmaga.net/',
    ctaLabel: 'MailMagaを見る',
  },
  {
    title: 'Artisan Core',
    description: '修理やケアを扱う工房で、受付・顧客情報・納期・入金を一か所で管理できます。',
    image: '/images/showcase/artisan-core-hero.webp',
    href: 'https://artisan-core-xi.vercel.app/',
    ctaLabel: 'Artisan Coreを見る',
  },
  {
    title: 'TaskCheck',
    description: '依頼文をAIで診断し、期限や担当など、相手に伝える情報の抜けに気づけます。',
    image: '/images/showcase/taskcheck-hero.webp',
    href: 'https://taskcheck-puce.vercel.app/',
    ctaLabel: 'TaskCheckを見る',
  },
  {
    title: 'email-check',
    description:
      'メールアドレスの形式と受信設定を無料で確認できます。フォーム向けの検証APIもあります。',
    image: '/images/news/email-check-initial-screen.webp',
    imageFit: 'contain',
    href: 'https://email-check.techguide.jp/',
    ctaLabel: 'メールアドレスをチェックする',
  },
  macClipy,
  safeQr,
];

export const featuredProductLinks: Pick<ActionLink, 'label' | 'href'>[] = [
  { label: 'プロダクト一覧を見る', href: '/products/' },
  { label: macClipy.title, href: macClipy.href },
  { label: safeQr.title, href: safeQr.href },
];
