import { academyInterviewUrl } from '$lib/data/site';
import type { NewsItem } from './types';

const shuseiContactSearch = new URLSearchParams({
  category: 'shusei',
  subject: '守成クラブについての問い合わせ',
  message: '守成クラブについて、次の内容を相談したいです。\n\n',
}).toString();

const academyInterviewIntro =
  '僕がどうして今の仕事をしているのか。独立してから迷ったことや、仕事の向き合い方が変わったきっかけをお話ししました。';

export const newsItems: readonly NewsItem[] = [
  {
    slug: 'email-check-release',
    title: 'メールアドレス検証ツール「email-check」をリリースしました',
    description:
      'メールを送る前に、アドレスの入力形式やドメインの受信設定を無料で確認できます。登録・申込フォーム向けの検証APIも用意しました。',
    category: 'product',
    status: 'published',
    publishedAt: '2026-11-29',
    lead: '確認メールが届かないとき、アドレスの打ち間違いや受信設定が原因かを調べるのは手間がかかります。メールを送る前に受信先をチェックできるよう、email-checkを公開しました。',
    detailImage: {
      src: '/images/news/email-check-initial-screen.webp',
      alt: 'メールチェックの初期画面。メールアドレスの存在確認の説明と、入力前のチェックフォームが並ぶ',
      width: 1200,
      height: 646,
    },
    showDetailImageInList: true,
    sections: [
      {
        title: 'ブラウザでアドレスを確認',
        paragraphs: [
          'メールアドレスを入力すると、形式とドメインのメール受信設定を無料で確認できます。受信サーバーが照会に対応している場合は、指定した宛先を受け付けるかも確認できます。',
          '実際にメールが届くかを確かめるには、確認メールをご利用ください。',
        ],
      },
      {
        title: '登録・申込フォームに組み込める検証API',
        paragraphs: [
          'フォームに入力されたアドレスを事前に検証し、入力ミスが疑われるときに利用者へその場で見直しを促すことができます。開発者ページでは、単件・一括検証の使い方と導入の相談窓口をご案内しています。',
        ],
      },
    ],
    links: [
      {
        label: 'メールアドレスの存在を確認する',
        href: 'https://email-check.techguide.jp/',
        tone: 'warm',
      },
      {
        label: '開発者向けAPIを見る',
        href: 'https://email-check.techguide.jp/developers',
        tone: 'light',
      },
      {
        label: 'フォームの確認メールが届かないケースを減らす',
        href: '/articles/confirmation-email-troubleshooting/',
        tone: 'light',
      },
    ],
  },
  {
    slug: 'academy-meikan-interview',
    title: '「北原孝彦アカデミー名鑑」に掲載されました',
    description: academyInterviewIntro,
    category: 'company',
    status: 'published',
    publishedAt: '2026-11-25',
    lead: '2026年7月19日公開の「北原孝彦アカデミー名鑑」に、TechGuide合同会社 代表・高橋雄太のインタビューが掲載されました。',
    detailImage: {
      src: '/images/news/academy-meikan-interview.webp',
      alt: '北原孝彦アカデミー名鑑のインタビュー記事の冒頭。高橋雄太の写真と記事の見出しが並ぶ画面',
      width: 1200,
      height: 900,
    },
    showDetailImageInList: true,
    sections: [
      {
        title: '仕事で大切にしたいこと',
        paragraphs: [academyInterviewIntro],
      },
    ],
    links: [{ label: 'インタビューを読む', href: academyInterviewUrl, tone: 'warm' }],
  },
  {
    slug: 'audioscript-release',
    title: '文字起こしツール「AudioScript」をリリースしました',
    description:
      '「あの話、どこだったっけ？」と思ったときに。音声や動画を文字起こしし、聞きたい発言を探せるツールです。',
    category: 'product',
    status: 'published',
    publishedAt: '2026-11-16',
    lead: '会議や取材の録音を聞き返していると、探していたひと言がなかなか見つからないことがあります。「あの話を、もう一度聞きたい」と思ったときにすぐ戻れるように、AudioScriptを作りました。',
    image: {
      src: '/images/showcase/audioscript-hero.webp',
      alt: 'AudioScriptのサービス画面',
    },
    sections: [
      {
        title: '聞きたいひと言に、すぐ戻れる',
        paragraphs: [
          '音声や動画のファイルをアップロードすると、発言が文字になります。覚えている言葉で検索し、見つけた発言のところから音声を聞き返せます。',
          '議事録をまとめるときや、インタビューで心に残ったひと言を確かめたいときに、ぜひ使ってみてください。',
        ],
      },
    ],
    links: [{ label: 'AudioScriptを見る', href: 'https://audioscript.work/', tone: 'warm' }],
  },
  {
    slug: 'koi-tre-release',
    title: 'AI会話練習サービス「Koi-Tre（コイトレ）」をリリースしました',
    description:
      '「次はこう話してみよう」と思えるように。初対面やデートの会話をAI相手に練習し、返し方を振り返れるサービスです。',
    category: 'product',
    status: 'published',
    publishedAt: '2026-11-16',
    lead: '初対面で緊張して言葉が出てこなかったり、帰り道で「もっと聞いてみればよかった」と思ったり。そんな場面を思い出したとき、自分のペースで会話を練習できる場所を作りました。',
    image: {
      src: '/images/showcase/koi-tre-hero.webp',
      alt: 'Koi-Tre（コイトレ）のサービス画面',
    },
    sections: [
      {
        title: '次の会話で試したいひと言',
        paragraphs: [
          '初対面やデートなど、練習したい場面を選んでAIとやり取りします。最初の声のかけ方や、相手の話を広げる質問など、気になることから試してみてください。',
          '練習後は、返答のよかった点や別の言い方の例を確認できます。「次はこのひと言を添えてみよう」と思えるきっかけになれたらうれしいです。',
        ],
      },
    ],
    links: [{ label: 'コイトレを見る', href: 'https://app.koi-tre.com/', tone: 'warm' }],
  },
  {
    slug: 'shusei-shinagawa-website',
    title: '守成クラブ 品川グループ公式サイトを制作しました',
    description:
      '東京品川会場とヒルノ品川会場の情報をまとめ、例会案内、会員紹介、参加導線を整えた公式サイトを制作しました。',
    category: 'work',
    status: 'published',
    publishedAt: '2026-01-22',
    lead: '2つの会場に分かれていた情報を一つにまとめ、会員にも初めて参加する方にも使いやすい公式サイトを目指しました。',
    image: {
      src: '/images/showcase/shusei-shinagawa-hero.webp',
      alt: '守成クラブ 品川グループ公式サイトのトップページ',
    },
    sections: [
      {
        title: '2つの会場を一つのサイトへ',
        paragraphs: [
          '守成クラブ 品川グループは、東京品川会場とヒルノ品川会場の2会場で活動しています。今回の制作では、それぞれに分かれていた情報を整理し、次回例会、年間予定、会場案内、会員紹介などへ迷わず進める構成にまとめました。',
          'ゲスト、他会場の会員、自会場の会員で必要な案内が異なるため、立場に合わせて参加方法を確認できる導線も整えています。',
        ],
      },
      {
        title: '活動に近い立場から、使いやすさを考える',
        paragraphs: [
          'TechGuide代表の高橋雄太も、ヒルノ品川会場で活動しています。会員やゲストが実際に必要とする情報に触れながら、例会への参加や会員同士のつながりにつながる使いやすさを考えました。',
          'サイトを作って終わりにせず、例会や会員情報を継続して更新しやすい管理機能も含めて整備しています。',
        ],
      },
      {
        title: '守成クラブについてのご相談',
        paragraphs: [
          '守成クラブやヒルノ品川会場、品川グループ公式サイトについて聞いてみたいことがある方は、専用のお問い合わせ種別からご連絡いただけます。内容に応じて確認のうえご案内します。',
        ],
      },
    ],
    links: [
      {
        label: '守成クラブについて問い合わせる',
        href: `/contact/?${shuseiContactSearch}`,
        tone: 'warm',
      },
      {
        label: '品川グループ公式サイトを見る',
        href: 'https://www.shusei-tokyoshinagawa.com/',
        tone: 'light',
      },
    ],
  },
  {
    slug: 'macclipy-release',
    title: 'macOS用クリップボード履歴アプリ「MacClipy」をリリースしました',
    description:
      'コピーしたテキストを、メニューバーやショートカットからすぐに呼び出せる無料のmacOSアプリをリリースしました。',
    category: 'product',
    status: 'published',
    publishedAt: '2026-06-04',
    lead: '日々のコピーと貼り付けを少し軽くする、無料のmacOS用クリップボード履歴アプリです。',
    image: {
      src: '/images/macclipy/macclipy-web-hero-rich.webp',
      alt: 'MacClipyのコピー履歴パネルを表示したMacBook',
    },
    sections: [
      {
        title: 'コピー履歴を、必要なときにすぐ呼び出す',
        paragraphs: [
          'MacClipyは、過去にコピーしたテキストを保存し、メニューバーやショートカットからすぐに検索・再利用できるアプリです。よく使う文章はお気に入りとして整理できます。',
          'クリップボードの内容はMacの中に保存されます。アプリは無料でダウンロードして利用できます。',
        ],
      },
    ],
    links: [{ label: 'MacClipyを見る', href: '/macclipy/', tone: 'warm' }],
  },
  {
    slug: 'academy-fes-2026',
    title: '北原孝彦Academy Fes 2026に参加しました',
    description:
      '来場者向けアプリの開発、AIロボ体験ブースの出展、仕組み化と外注化をテーマにしたセミナー登壇を行いました。',
    category: 'event',
    status: 'published',
    publishedAt: '2026-06-04',
    lead: 'アプリ開発、ブース出展、セミナー登壇の3つの形で、Academy Fes 2026に参加しました。',
    image: {
      src: '/images/profile/academy-fes-2026/academy-group-standing.webp',
      alt: '北原孝彦アカデミーの集合記念写真',
    },
    sections: [
      {
        title: '会場での体験と運営を支える',
        paragraphs: [
          '100ブース・100セミナーが集まる会場で、参加者がブースやセミナーを探し、当日を回りやすくする来場者向けアプリを開発しました。',
          '当日はAIロボとの会話を体験できるブースを出展し、「まだ自分で回せる」が一番危ないをテーマに、小さな仕組み化と外注化についてセミナーでお話ししました。',
        ],
      },
    ],
    links: [
      {
        label: '参加内容を見る',
        href: '/profile/academy-fes-2026/',
        tone: 'warm',
      },
    ],
  },
  {
    slug: 'recruit-partner-start',
    title: 'Webエンジニアの採用・パートナー募集を開始しました',
    description:
      '設計から開発、公開後の改善まで一緒に取り組む、業務委託・副業の開発パートナーを募集しています。',
    category: 'recruit',
    status: 'published',
    publishedAt: '2026-04-27',
    lead: '事業の背景を理解し、設計から改善まで一緒に進める開発パートナーを募集しています。',
    image: {
      src: '/images/services/development-visual.webp',
      alt: 'Webサイト・システム開発のイメージ',
    },
    sections: [
      {
        title: '技術と事業の間を一緒につなぐ',
        paragraphs: [
          'TechGuideでは、Webサイトや業務システム、イベント運営プロダクトなどの設計・開発・改善に関わるWebエンジニアを募集しています。',
          '週5時間程度から、フルリモートを基本に参加できます。担当範囲や応募条件は募集ページでご確認ください。',
        ],
      },
    ],
    links: [{ label: '募集内容を見る', href: '/recruit/', tone: 'warm' }],
  },
  {
    slug: 'ready-mock-release',
    title: '試作開発サービス「Ready-mock」をリリースしました',
    description:
      '新規サービスや業務改善のアイデアを、本開発前に小さく試せる形へ落とし込む試作開発サービスを公開しました。',
    category: 'service',
    status: 'published',
    publishedAt: '2025-06-28',
    lead: 'いきなり本開発へ進む前に、アイデアや業務改善の方向性を小さな試作で確かめられるサービスです。',
    image: {
      src: '/images/showcase/ready-mock-hero.webp',
      alt: 'Ready-mockのサービス紹介ページ',
    },
    sections: [
      {
        title: '本開発の前に、小さく試す',
        paragraphs: [
          'Ready-mockは、新規サービスや業務改善のアイデアを、確認したいことが分かる小さな試作へ落とし込むサービスです。',
          '無料チェックや初回相談を通じて、既存サービスで足りるのか、試作で何を確かめるのか、本開発ではどこまで必要なのかを整理します。',
        ],
      },
    ],
    links: [
      {
        label: 'Ready-mockを見る',
        href: 'https://www.ready-mock.com/',
        tone: 'warm',
      },
    ],
  },
  {
    slug: 'company-founded',
    title: 'TechGuide合同会社を設立しました',
    description:
      'ITをもっと身近なものにし、事業と現場をつなぎながら、実行できる形まで支援する会社として設立しました。',
    category: 'company',
    status: 'published',
    publishedAt: '2021-04-12',
    lead: '技術だけでなく、その先にいる人や事業に向き合う会社として、TechGuide合同会社を設立しました。',
    image: {
      src: '/images/about/ceo.webp',
      alt: 'TechGuide合同会社 代表 高橋雄太',
      position: 'center 32%',
    },
    sections: [
      {
        title: 'ITを、もっと身近に',
        paragraphs: [
          'TechGuide合同会社は、2021年4月12日に設立しました。ITを分かる人だけのものにせず、事業や現場で無理なく使える状態まで整えることを大切にしています。',
          '課題整理から制作、導入、公開後の改善まで、相手の状況に合わせて一緒に進めていきます。',
        ],
      },
    ],
    links: [{ label: 'TechGuideについて見る', href: '/#about', tone: 'warm' }],
  },
];
