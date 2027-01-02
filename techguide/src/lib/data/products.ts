import { lpBoostHref } from './lpboost';
import type { ActionLink, ShowcaseItem } from '$lib/types/content';

const ticketCraft: ShowcaseItem = {
  title: 'TicketCraft',
  description: 'イベントの申込・決済・当日受付をまとめて管理できます。',
  image: '/images/showcase/ticketcraft-hero.webp',
  href: 'https://ticketcraft.jp/',
  ctaLabel: 'イベント運営サービスを見る',
};

const audioScript: ShowcaseItem = {
  title: 'AudioScript',
  description: '音声や動画を文字起こしし、聞き返したい発言をすぐに探せます。',
  image: '/images/showcase/audioscript-hero.webp',
  href: 'https://audioscript.work/',
  ctaLabel: '文字起こしツールを見る',
};

const artisanCore: ShowcaseItem = {
  title: 'Artisan Core',
  description: '修理やケアを扱う工房で、受付・顧客情報・納期・入金を一か所で管理できます。',
  image: '/images/showcase/artisan-core-hero.webp',
  href: 'https://artisan-core-xi.vercel.app/',
  ctaLabel: 'Artisan Coreを見る',
};

export const featuredProductItems = [ticketCraft, audioScript, artisanCore];

export const productItems: ShowcaseItem[] = [
  ticketCraft,
  {
    title: 'LP Boost',
    description:
      'サービスの紹介から申し込みまでを1ページに。フォーム、LINE連携、アクセス計測の設定を含め、税込66,000円で制作します。',
    image: '/images/showcase/lp-boost.jpg',
    imageFit: 'contain',
    href: lpBoostHref('products'),
    ctaLabel: '料金と制作実例を見る',
  },
  audioScript,
  {
    title: 'Koi-Tre（コイトレ）',
    description: '初対面やデートの会話をAI相手に練習し、返し方のヒントを得られます。',
    image: '/images/showcase/koi-tre-hero.webp',
    href: 'https://app.koi-tre.com/',
    ctaLabel: 'コイトレを見る',
  },
  {
    title: 'MailMaga',
    description: 'メルマガやステップメールの配信、読者への返信を一か所で管理できます。',
    image: '/images/showcase/mailmaga-hero.webp',
    href: 'https://app.mailmaga.net/',
    ctaLabel: 'MailMagaを見る',
  },
  artisanCore,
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
    ctaLabel: 'メールアドレスの存在を確認する',
  },
  {
    title: 'MacClipy',
    description: 'コピー履歴を検索し、ショートカットやメニューバーから呼び出せるmacOSアプリです。',
    image: '/images/macclipy/macclipy-web-hero-rich.webp',
    href: '/macclipy/',
    ctaLabel: 'MacClipyを見る',
  },
  {
    title: 'SafeQR',
    description: 'QRコードのリンクを開く前に確認できるiPhone・iPad向けアプリです。',
    image: '/images/showcase/safeqr-hero.webp',
    href: '/safeqr/',
    ctaLabel: 'SafeQRのサポートを見る',
  },
];

export const featuredProductLinks: Pick<ActionLink, 'label' | 'href'>[] = [
  { label: 'プロダクト一覧を見る', href: '/products/' },
];
