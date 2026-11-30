import type { Article } from '../types';

const eventSite = 'https://fes.kitaharatakahiko-academy.com/';
const cover = '/images/articles/academy-fes-booth-detail.jpg';
const coverAlt = 'アカデミーフェスの会場案内サイト。TechGuideのブース詳細に体験内容が並ぶ画面';

export const academyFesVenueGuideArticle: Article = {
  slug: 'academy-fes-venue-guide',
  title: '出展情報の更新と当日の案内を、ひとつのサイトに',
  description:
    '北原孝彦アカデミーフェス 2026の制作事例。出展情報の修正を運営だけに集めず、来場者がスマホで行き先を探せる会場案内サイトを、実際の画面で紹介します。',
  category: 'it-adoption',
  tags: ['制作事例', 'イベント運営', 'システム開発'],
  status: 'published',
  publishedAt: '2026-11-30',
  readingTimeMinutes: 4,
  thumbnail: {
    src: cover,
    alt: coverAlt,
    layout: 'standalone',
    placement: 'after-intro',
  },
  lead: 'たとえば、入口で受付を済ませたあと、スマホで11時のセミナーの場所を確かめる。空いた時間には、体験してみたいブースを探す。北原孝彦アカデミーフェス 2026では、こうした会場での動きをひとつのサイトでたどれるようにしました。',
  blocks: [
    {
      type: 'paragraph',
      text: '2026年6月4日、東京流通センターで開催。公式案内で「100ブース・100セミナー」を掲げたイベントで、TechGuideは、出展者向けの更新画面と来場者向けの検索・案内を担当しました。入場受付やブースでの購入記録も、同じサイトに組み込みました。',
    },
    {
      type: 'heading',
      id: 'organize-updates',
      text: '紹介文の修正を、運営だけに集めない',
    },
    {
      type: 'paragraph',
      text: '出展者から「紹介文を少し直したい」と届くたびに、運営が案内を書き換える。出展者が増えるほど、そのやり取りも増えます。一方、ブース番号や配置は、各出展者が自由に変えられると会場全体の案内がずれてしまいます。',
    },
    {
      type: 'list',
      items: [
        [
          { type: 'strong', text: '出展者：' },
          '自分のブースの概要やカテゴリを更新。運営への修正依頼を挟まず、保存した内容が公開案内に反映されます。',
        ],
        [
          { type: 'strong', text: '運営：' },
          'ブース番号やマップ上の位置など、他の出展者や会場の案内にも関わる項目を管理します。',
        ],
      ],
    },
    {
      type: 'paragraph',
      text: [
        { type: 'strong', text: '詳しい人が内容を直し、全体に影響する変更は運営が持つ。' },
        '何でも管理画面から変えられるようにするのではなく、変更の影響が及ぶ範囲で役割を分けました。',
      ],
    },
    {
      type: 'heading',
      id: 'check-the-timetable',
      text: '「11時のセミナーは、どのステージ？」',
    },
    {
      type: 'paragraph',
      text: '複数のステージで講演が並行すると、タイトルだけでは次に行く場所を決められません。タイムテーブルでは、開始と終了の時刻、ステージをタイトルと一緒に表示。会場を歩きながら、空き時間に間に合うかも確かめられます。',
    },
    {
      type: 'figure',
      src: '/images/articles/academy-fes-timetable.jpg',
      alt: 'TechGuideのセミナーが11時から11時20分まで小2ステージに表示されるタイムテーブル',
      width: 640,
      height: 440,
      caption: '実画面：TechGuideの登壇は11:00〜11:20、小2ステージと分かります。',
    },
    {
      type: 'heading',
      id: 'find-a-booth',
      text: '「空いた時間に、何を体験できる？」',
    },
    {
      type: 'paragraph',
      text: '「AIロボ体験」が気になったら、出展者名を知らなくても、商品名やカテゴリからブースを探せます。一覧で番号を見つけ、詳しい内容を見てから向かう。出展者の紹介を並べるだけでなく、来場者が行き先を選べる案内にしました。',
    },
    {
      type: 'figure',
      src: '/images/articles/academy-fes-booth-search.jpg',
      alt: 'ブース検索でTechGuideを入力すると、ブース番号51とAIロボ体験デモが表示される',
      width: 640,
      height: 640,
      caption: '実画面：「TechGuide」で検索すると、ブース番号51と体験内容が表示されます。',
    },
    {
      type: 'heading',
      id: 'check-in-and-booths',
      text: '同じQRでも、読み取る人は逆',
    },
    {
      type: 'paragraph',
      text: '入口では、来場者が掲示のQRコードを読み取ります。ブースでは逆に、出展者が来場者のQRコードを読み取ります。同じQRでも、そこで確かめたいことが違うからです。',
    },
    {
      type: 'figure',
      src: '/images/articles/academy-fes-qr-scenes.webp',
      alt: '左では来場者が入口に掲示されたQRを読み取り、右ではブースの出展者が来場者のスマホに表示されたQRを読み取る',
      width: 1774,
      height: 887,
      caption: 'イメージ図：左は入場受付、右はブースでの購入手続き。',
    },
    {
      type: 'list',
      items: [
        [
          { type: 'strong', text: '入口では、入場できるチケットか。' },
          '読み取ると受付結果が出ます。購入情報が未反映なら、運営が確認してチケット発行と受付を一度に済ませられます。',
        ],
        [
          { type: 'strong', text: 'ブースでは、誰のどの商品を記録するか。' },
          'QRを読んだだけでは確定せず、出展者が商品や予約枠を確認してから購入を記録します。スタンプは同時に付くので、来場者が別のQRを読む必要はありません。',
        ],
      ],
    },
    {
      type: 'heading',
      id: 'support-scope',
      text: '当日のサイトを、開催後にも活かす',
    },
    {
      type: 'paragraph',
      text: '開催後には、同じサイトにセミナー動画の案内を追加しました。会場を回るために使ったサイトが、後から講演を振り返る入口にもなっています。',
    },
    {
      type: 'heading',
      id: 'next-event',
      text: '残すものと、新しくつくるもの',
    },
    {
      type: 'paragraph',
      text: 'チケット販売には既存サービスを活かしました。新しくつくったのは、購入情報を引き継いで、会場での受付につなぐ部分です。講座や会員向けの案内でも、今の申込方法はそのままに、情報の更新や当日の確認だけを整えるところから始められます。',
    },
  ],
  primaryCta: {
    label: '自社の運営に合う仕組みを相談する',
    description:
      'いま使っている案内ページ・表・フォームのどれか一つがあれば、そこから話せます。今のやり方を残す部分と、新しく作ると役立つ部分を一緒に整理します。',
    href: '/contact/?category=discovery',
    eventName: 'article_cta_click',
    target: 'techguide-contact',
    placement: 'bottom',
  },
  secondaryCta: {
    label: 'アカデミーフェスの公式サイトを見る',
    href: eventSite,
    eventName: 'article_cta_click',
    target: 'external-case',
    placement: 'bottom',
    tone: 'light',
    isExternal: true,
  },
  relatedSlugs: ['why-we-start-with-planning', 'why-we-sometimes-recommend-not-building'],
  seo: {
    title: 'アカデミーフェスの会場案内サイト制作事例 | TechGuide',
    description:
      '出展情報の修正を運営だけに集めず、来場者がスマホで行き先を探せる仕組み。北原孝彦アカデミーフェス 2026の会場案内サイトを、実際の画面と設計の判断から紹介します。',
    ogImage: cover,
    imageAlt: coverAlt,
  },
};
