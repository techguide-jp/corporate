# TechGuide 新コーポレートサイト

このディレクトリは、TechGuide の新コーポレートサイト本体です。  
SvelteKit で実装しています。

現在の本番は、この `techguide/` を AWS Amplify Hosting で配備しているサイトです。  
公開運用の全体像は [../README.md](../README.md) にまとめています。

## ローカル開発

このディレクトリで実行します。

```bash
pnpm install
pnpm dev
pnpm check
pnpm build
```

`pnpm build` 後は、Amplify Hosting 向けのビルド成果物が `build/` に出力されます。

## ページ構成

- `/`  
  コーポレートトップ
- `/services`  
  支援内容の詳細ページ
- `/contact`  
  Resend を使った独自問い合わせフォーム
- `/macclipy`
  MacClipyの製品・ダウンロード案内
- `/macclipy/privacy`
  MacClipyのプライバシーポリシー
- `/safeqr/`
  SafeQRのサポート・使い方・メール窓口（アプリのApp Store配布は準備中）
- `/safeqr/privacy/`
  SafeQRのカメラ・履歴・任意照会・Web閲覧のプライバシーポリシー
- `/api/macclipy/analytics`
  署名済みMacClipyから匿名イベントを受け取るAPI

## 主な編集ポイント

### コンテンツ編集

主要文言、会社情報、外部リンク、サービス詳細、プロダクト、実績カードは [src/lib/data/site.ts](./src/lib/data/site.ts) に集約しています。

ここで管理している主な内容:

- ヘッダー/フッターのナビゲーション
- ヒーロー文言
- About の文言
- 支援領域カード
- `/services` の詳細データ
- プロダクト・実績カード
- 会社情報、住所、地図リンク

### お知らせのSNS共有画像

お知らせ本文とSNS共有カード（OGP・Xカード）は、`detailImage`、`image` の順に選んだ画像を使います。画像指定のない記事のSNS共有カードには、サイト共通画像を使います。

お知らせの本文に専用の画像を載せる場合は、`detailImage` に画像パス（`src`）、代替テキスト（`alt`）、画像の実寸（`width`、`height`）を設定します。 [お知らせデータ](./src/lib/news/news.ts)
公開後は、記事の `og:image` と `twitter:image` が意図した画像を指すことを確認します。

### 問い合わせフォーム

問い合わせフォームは [src/routes/contact/+page.svelte](./src/routes/contact/+page.svelte) と [src/routes/contact/+page.server.ts](./src/routes/contact/+page.server.ts) で管理しています。
送信処理は Resend を使い、管理者通知と問い合わせ者への自動返信を送ります。

採用・協業・パートナー応募は1つのカテゴリに統合しています。採用ページからの `/contact?category=recruit` と旧カテゴリの `/contact?category=partnership` は、どちらも「採用・協業・パートナー応募」を初期選択し、同じ追加情報フォームを表示します。旧カテゴリの送信も `recruit` として扱い、応募の必須項目を検証します。
このカテゴリでは、共通の必須項目に加えて、職種・主な役割、経験年数、現在の働き方、最寄駅、使用しているAIツール、「ポートフォリオ・経歴書などあなたがわかるもの（URL）」が必須です。URLは1行に1つずつ複数入力でき、1件以上の有効なHTTP(S) URLが必要です。週の稼働可能時間、AI利用時に工夫していること、あなたの強み、TechGuideを知ったきっかけは任意です。追加情報は管理者通知と自動返信の両方に含まれます。

Turnstileは送信操作後にだけ読み込み、`execution: execute` で認証を開始します。入力中にトークンを発行せず、認証成功後に新しいトークンを付けて自動的に1回だけ送信します。認証中はフォームを表示したまま編集・二重送信を止め、失敗時は入力内容を保持して「確認して再送信」から再試行できます。読み込みは15秒、送信操作後の認証待ちは全体で120秒を上限とし、サーバー検証の10秒制限は維持します。画面遷移の開始時点で認証・送信待ちを中断し、遷移先の読み込み中や古い認証コールバックから送信を再開しません。送信結果が不明な通信エラーも自動再送しません。送信開始後の中断ではサーバー側の処理完了は不明として扱い、画面に残る場合は受付メールの確認を案内します。

Turnstileの認証エラーは `turnstile_error`、利用者の送信操作に伴う入力不備・認証失敗・サーバーエラーは `form_submit_error` に分けます。送信操作は認証開始前に1件、認証に失敗した場合の送信エラーはその操作につき1件だけ計上します。通常のトークン有効期限切れだけでは診断イベントを送信しません。

- `error_kind` には安全な理由・発生箇所・既知の数値コードを格納します。`turnstile_client_timeout_error_callback_110600` は確認処理の時間切れ、末尾 `110620` は操作待ちの時間切れ、`turnstile_client_timeout_timeout_callback` は操作待ちの時間切れコールバックです。
- `turnstile_source` は `initialization` / `execution` / `verification_timeout` / `error_callback` / `timeout_callback` / `expired_callback`（旧形式では `reset` / `remove` も使用）、`turnstile_error_code` は既知のコードだけです。`verification_timeout` は送信操作後120秒の無応答、`timeout_callback` はTurnstileの操作待ち時間切れを示します。トークン、フォーム入力、例外文、未知のコードは送信しません。認証の自動再試行・期限切れ時の自動更新は無効にし、1操作を1結果として扱います。
- 追加パラメーターのGA4カスタム定義は自動登録しません。日次監視は登録済みの `error_kind` を使って発生箇所と時間切れの種類を確認できます。
- 変更前の `form_submit_error` は送信前の認証エラーを含みます。公開前後の件数を連続した送信失敗指標として比較せず、`turnstile_error` は公開・初回受信を確認するまで未検証として扱います。計測の切り替えは本番デプロイ後に有効になり、公開確認とGA4の実受信確認は分けて行います。

### 画像アセット

画像は [static/images/](./static/images/) 配下で管理しています。

- `static/images/hero/`  
  ヒーロー画像
- `static/images/about/`  
  代表写真
- `static/images/services/`  
  支援領域の画像
- `static/images/showcase/`  
  プロダクト・実績・関連サービスのカード画像

## redirects 運用

### 現状

`https://techguide.jp/redirects?event=<keyword>` の導線は、現在 [src/routes/redirects/+server.ts](./src/routes/redirects/+server.ts) で管理しています。

実体:

- live の `eventRedirectDestinations` マップ: [src/routes/redirects/+server.ts](./src/routes/redirects/+server.ts)
- legacy の旧実装: [../events/index.html](../events/index.html)
- URL 仕様: `https://techguide.jp/redirects?event=<keyword>`
- 例: `https://techguide.jp/redirects?event=20230522_talk_seminar`

遷移先を追加・変更する場合は、`src/routes/redirects/+server.ts` の `eventRedirectDestinations` を更新してください。

### 今後の方針

`/redirects?event=...` は今後も同一ドメインで維持します。  
legacy の [../events/index.html](../events/index.html) は rollback や参照用として残していますが、live 配備先ではありません。

## 旧 URL 互換

旧サイトでは、少なくとも以下のパスが存在していました。

- `/contact/index.html`
- `/examples.html`
- `/event.html`

新サイト公開時は、ホスティング側の redirect / rewrite 設定で互換維持する前提です。  
そのため、新サイト移行時にはページ本体の差し替えだけでなく、旧 URL の転送設定も合わせて確認してください。

## デプロイ方針

### 現状

- 本番公開は AWS Amplify Hosting です
- SvelteKit 側の adapter は [vite.config.ts](./vite.config.ts) で `amplify-adapter` を使っています
- ルートの [src/routes/+layout.ts](./src/routes/+layout.ts) で `prerender = true` と `trailingSlash = 'always'` を固定し、`/contact` はフォーム action のため `prerender = false` にしています
- repo root の [../amplify.yml](../amplify.yml) と [../.npmrc](../.npmrc) を使って Amplify Hosting の monorepo build を構成しています
- GitHub Actions は [../.github/workflows/techguide-quality.yml](../.github/workflows/techguide-quality.yml) で `pnpm validate` を実行します

### 運用メモ

- `/redirects` は同一ドメインで維持する
- 旧 URL の redirect / rewrite は Amplify コンソール側で維持する
- 日常運用では `techguide/` を更新すれば本番と `redirects` に反映される
- GA4 は `PUBLIC_GA_MEASUREMENT_ID` を設定し、`techguide.jp` / `www.techguide.jp` の本番ホストでのみ有効化する
- MacClipyの匿名イベント転送には、サーバー専用の `MACCLIPY_GA_API_SECRET` が必要。構築・確認・障害対応は [docs/macclipy-analytics.md](./docs/macclipy-analytics.md) に従う
- Resend を使う問い合わせフォームには `RESEND_API_KEY`、`RESEND_FROM_NAME`、`RESEND_FROM_EMAIL`、`CONTACT_TO_EMAIL`、`PUBLIC_TURNSTILE_SITE_KEY`、`TURNSTILE_SECRET_KEY` が必要
- `PUBLIC_*` は SvelteKit の build 時に公開bundleへ埋め込むため、Amplifyで値を変えたら再デプロイが必要
- `RESEND_FROM_NAME`、`RESEND_FROM_EMAIL`、`CONTACT_TO_EMAIL` はAmplifyの「環境設定」に置き、サーバーbundleへbuild時に埋め込んでSSR actionから参照する。変更時は再デプロイが必要
- `MACCLIPY_GA_API_SECRET`、`RESEND_API_KEY`、`TURNSTILE_SECRET_KEY` は公開bundleへ入れず、AmplifyのシークレットまたはSSR runtime環境変数からサーバー側だけで読む
- `/contact/` のメール検証には、専用の `EMAIL_VERIFIER_API_KEY` を Amplify のシークレットまたは SSR runtime 環境変数に設定する。Turnstile 認証後、検証APIが宛先なしまたは Null MX と判定した場合は入力の修正を案内する。判定保留・API障害・キー未設定時は受付を続ける
- `/partner-intake/` は面談事前フォーム。Apps Scriptへの連携には、サーバー専用の `PARTNER_INTAKE_BRIDGE_SECRET` と、SSR Compute roleによる同名のSSMパラメータの読み取り権限が必要。確認リンクのトークンはURLのフラグメントで受け取り、本人確認操作の際に送る
- Amplifyの「シークレット」に置く場合は、SSR Compute role にSSM Parameter Storeの `ssm:GetParameter` 権限を付ける。現在の共有シークレットは `/amplify/shared/d1ei4wu36fr0u9/MACCLIPY_GA_API_SECRET`、`/amplify/shared/d1ei4wu36fr0u9/RESEND_API_KEY`、`/amplify/shared/d1ei4wu36fr0u9/TURNSTILE_SECRET_KEY` を読む想定
- `pnpm dev` では `CONTACT_DEV_MOCK_SUBMISSION` が未設定または `true` の場合、送信完了UIを確認しやすいようにTurnstile/Resendを呼ばず成功扱いにする。ローカルで実連携を検証する場合は `CONTACT_DEV_MOCK_SUBMISSION=false` にする
- AWS は SvelteKit 用 adapter を自社保守していないため、Amplify のSSR対応はコミュニティ adapter の `amplify-adapter` に依存しています
- `design/TechGuide/` と `events/` は legacy / rollback 参照用として残している

### SSR Compute role

問い合わせフォームのserver actionとMacClipyの匿名計測APIは、秘密値をサーバー側で参照します。Amplify Console の「シークレット」に置いた値は、SvelteKit SSR compute の `process.env` にはそのまま出ないため、SSR Compute role 経由でSSM Parameter Storeから読みます。

SSR Compute role に付ける最小権限の例:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "ssm:GetParameter",
      "Resource": [
        "arn:aws:ssm:ap-northeast-1:953573378652:parameter/amplify/shared/d1ei4wu36fr0u9/MACCLIPY_GA_API_SECRET",
        "arn:aws:ssm:ap-northeast-1:953573378652:parameter/amplify/shared/d1ei4wu36fr0u9/RESEND_API_KEY",
        "arn:aws:ssm:ap-northeast-1:953573378652:parameter/amplify/shared/d1ei4wu36fr0u9/TURNSTILE_SECRET_KEY",
        "arn:aws:ssm:ap-northeast-1:953573378652:parameter/amplify/shared/d1ei4wu36fr0u9/EMAIL_VERIFIER_API_KEY"
      ]
    }
  ]
}
```

role の信頼ポリシー:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "Statement1",
      "Effect": "Allow",
      "Principal": {
        "Service": ["amplify.amazonaws.com"]
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
```

作成したroleは、Amplify Console の `アプリケーションの設定 > IAM ロール > コンピューティングロール`、または `aws amplify update-app --app-id d1ei4wu36fr0u9 --compute-role-arn <role-arn>` で設定します。

### Amplify ログ確認

AWS CLI の認証済み環境で、Amplify Hosting compute logs の CloudWatch Logs を確認できます。

```bash
pnpm logs:groups
pnpm logs:tail -- /aws/amplify/<app-id>
LOG_STREAM_PREFIX=main pnpm logs:tail -- /aws/amplify/<app-id>
```

`.env` に `AMPLIFY_LOG_GROUP_NAME` を設定している場合は、ロググループ名の指定を省略できます。

```bash
pnpm logs:tail
```

必要に応じて `LOG_SINCE=30m`、`LOG_FILTER_PATTERN=ERROR`、`AMPLIFY_AWS_REGION=ap-northeast-1` を指定してください。通常のAccess logsではなく、SSR/API実行ログの確認用途です。

Amplify Console の `Monitoring > Hosting compute logs` に `log-group:/aws/amplify/<app-id>:logStreamNameFilter:main` のように表示される場合、ロググループ名は `/aws/amplify/<app-id>`、ログストリームの絞り込みが `main` です。この文字列はそのまま `pnpm logs:tail -- 'log-group:/aws/amplify/<app-id>:logStreamNameFilter:main'` に渡すこともできます。

`pnpm logs:groups` でロググループが見つからない場合は、Amplify Console の `Monitoring > Hosting compute logs` に表示されるロググループ名とリージョンを確認してください。SSR app の初回デプロイ前、該当ブランチでSSRページへのアクセスがない場合、またはカスタムService roleにCloudWatch Logs権限がない場合もロググループが見つからないことがあります。

## GA4 管理スクリプト

GA4 の管理作業は、公式クライアント `@google-analytics/admin` を使う [scripts/ga-admin.mjs](./scripts/ga-admin.mjs) に寄せています。

用途:

- 問い合わせ送信成功時の `generate_lead` の Key event 化
- 旧 `contact_page_view` Key event 設定の削除（閲覧イベント自体は継続計測）
- `form_name`, `inquiry_type`, `placement`, `section`, `link_label`, `destination_host` の custom dimension 作成・更新
- `landing_page`, `source_page`, `destination_page`, `contact_category` の custom dimension 作成・更新
- MacClipy用の `app_version`, `build_number`, `macos_major_version`, `architecture`, `feature`, `usage_date` の custom dimension 作成・更新
- MacClipy用の `usage_count` custom metric 作成・更新

事前準備:

- Google Analytics Admin API を有効化する
- 対象プロパティに対して、サービスアカウントへ Editor 以上の権限を付ける
- [`.env.example`](./.env.example) をコピーして `.env` を作成する
- `.env` に `GOOGLE_APPLICATION_CREDENTIALS` と `GA4_PROPERTY_ID` を設定する

例:

```bash
cp .env.example .env
```

`.env` の例:

```dotenv
PUBLIC_GA_MEASUREMENT_ID=G-MS3VSF32XF
MACCLIPY_GA_API_SECRET=xxxxxxxxxxxxxxxxxxxxxxxx
GA4_PROPERTY_ID=123456789
GOOGLE_APPLICATION_CREDENTIALS=/absolute/path/to/service-account.json
RESEND_API_KEY=re_xxxxxxxxx
RESEND_FROM_NAME=TechGuide合同会社
RESEND_FROM_EMAIL=noreply@techguide.jp
CONTACT_TO_EMAIL=y.takahashi@techguide.jp
PUBLIC_TURNSTILE_SITE_KEY=0x4AAAAAAAxxxxxxxxxxxxxx
TURNSTILE_SECRET_KEY=0x4AAAAAAAxxxxxxxxxxxxxx
AMPLIFY_AWS_REGION=ap-northeast-1
AMPLIFY_LOG_GROUP_NAME=/aws/amplify/your-app-id
LOG_STREAM_PREFIX=main
```

利用コマンド:

```bash
pnpm ga:list
pnpm ga:sync
pnpm ga:sync:dry
```

`ga:sync` は冪等に動く前提です。問い合わせでは、メール送信成功後だけ `generate_lead` を送信し、検証失敗・送信失敗・bot判定は成果として計上しません。

Realtime / DebugView の確認、Internal traffic / Developer traffic filter、Unwanted referrals などの UI 確認までは自動化していません。

受託相談の集計には `generate_lead` を使用します。`contact_page_view` やクリック数を問い合わせ件数に合算しません。地域SEOの計測定義・公開後チェックは [docs/local-seo.md](./docs/local-seo.md) を参照してください。

MacClipyのRunning DAU、Engaged DAU、機能別日次利用は既存のGA・Qiita日次monitoringでも確認します。新指標の定義、旧 `macclipy_daily_active` との切り替え、合成イベント検証、開始日の記録方法は [docs/macclipy-analytics.md](./docs/macclipy-analytics.md) に従ってください。取得失敗は実績0として扱いません。

## 補足

旧実装の参照や rollback の検討が必要な場合は、`design/TechGuide/` と `events/` を確認してください。通常の公開運用では `techguide/` を正とします。
