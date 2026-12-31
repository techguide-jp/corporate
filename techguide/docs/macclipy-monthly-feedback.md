# MacClipy 月次のお知らせ・アンケート

## 提供する画面

- `GET /api/macclipy/monthly/`: 日本時間の当月のタイトル・本文・アンケートURL。旧版用の本文は装飾を除いたテキスト。新版は `?format=markdown` で元の本文と `messageFormat: "markdown"` を受け取る。
- `/macclipy/survey/YYYY-MM/`: 当月だけ受付。用途・要望・職種・満足度・追加質問・最後に感想。「その他」の選択時は自由記述欄を表示する（追加の選択式質問にも対応）。全項目任意、空の回答は不可。
- `/macclipy/admin/login/`: 管理者のGoogleアカウントでログイン。
- `/macclipy/admin/?month=YYYY-MM`: 月別のカスタム内容・質問を保存、プレビュー、回答一覧、用途・満足度集計。
- `/macclipy/admin/responses.csv?month=YYYY-MM`: 認証済み管理者だけが回答CSVを取得。

月ごとの公開設定を事前に保存すれば、日本時間の1日からその月の内容を返す。ジョブやメール送信は不要。設定がない月や非公開の月は既定内容となり、公開済みで本文だけ空なら既定本文になる。保存先への接続失敗は503で返し、既定内容に置き換えない。

## 本文の書式

本文はMarkdownの見出し・太字・斜体・リスト・引用・コード・Webリンクに対応する。アンケート画面と管理プレビューは同じ部品で描画し、本文の改行も維持する。通常のURLもリンクになる。「本文のリンクをコピー」からURLごとのコピーボタンを使える。コピーが許可されない場合は長押し・右クリックでのコピーを案内する。HTMLは文字として表示し、外部画像は取得しない。リンク先はhttp/httpsのみ。表など対応外の構文はテキストとして表示する。

## 本番設定

1. `infra/macclipy-monthly.yaml` で非公開S3 bucketとIAM policyを作成する。`AmplifyAppId` と `SSRComputeRoleName` は対象環境の値を指定する。bucketは公開しない。
2. policyは指定した既存のAmplify SSR Compute roleへ自動で付与される。対象bucket内の取得・保存と、月次機能の5つのSSM parameterの取得だけを許可する。ブラウザやアプリへAWS認証情報を渡さない。
3. 以下をAmplify shared SSM parametersへ設定する（既存の `/amplify/shared/<app-id>/` prefix を使用）。
   - `MACCLIPY_MONTHLY_BUCKET`: bucket名。
   - `MACCLIPY_GOOGLE_CLIENT_ID` にGoogle Identity Servicesのウェブ用クライアントIDを設定する。
   - `MACCLIPY_ADMIN_EMAIL` にログインを許可するTechGuideのGoogle Workspaceの主メールアドレスを1件だけ設定する（SecureString）。
   - `MACCLIPY_FEEDBACK_SECRET`: ランダムな32文字以上の署名用秘密情報。
   - `MACCLIPY_SURVEY_SLACK_WEBHOOK_URL`: TechGuideの`system-info`専用Incoming Webhook URL（SecureString）。
4. [Google Cloudのクライアント](https://console.cloud.google.com/auth/clients) で本番用のウェブアプリに `https://techguide.jp` を承認済みのJavaScript生成元として登録する。Google Identity ServicesのポップアップでIDトークンだけを受け取る。クライアントシークレットやリダイレクトURIの登録は不要。
5. Webをデプロイし、配信API、許可アカウントでのログイン、別アカウントの拒否、内容編集、回答表示、CSVを確認する。
6. MacClipyを `MONTHLY_MESSAGES_ENABLED=1` で署名・公証して配布する。Release workflowの手動入力 `monthly_messages` またはrepository variable `MONTHLY_MESSAGES_ENABLED=1` でも有効にできる。Webが未設定の間は既定の0を維持する。

### 管理ログインと切り替え

- [GoogleのIDトークン検証手順](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token) に従い、署名、発行元、クライアントID、有効期限を確認する。サーバーが発行する10分間のログイン用CookieとIDトークンのnonceを照合し、確認済みメールが指定アドレスと一致する `techguide.jp` のGoogle Workspaceアカウントだけを許可する。IDトークンやGoogleのパスワードは保存しない。
- 管理CookieはHttpOnly・SameSite=Strict・本番Secureで8時間有効。画面、保存、回答CSV、ログアウトで認証する。ログアウトはPOSTのみ。旧パスワードと旧Cookieは使えない。管理者やクライアントIDを変更する場合は、SSMを更新してSSRを再デプロイする。以前の設定に紐づく管理Cookieは失効する。回答用の鍵を変更する必要はない。
- 切り替え時はGoogleの登録とSSMの2項目を先に準備し、旧版が稼働する間は旧パラメータの読み取り権限を残す。新しい2項目への読み取り権限を先に追加し、Webの更新とログイン確認を終えてから、以下の最終テンプレートで旧パラメータの権限を外す。問題があれば旧IAMポリシーと旧Webビルドに戻す。管理設定が不足している場合は認証を停止する。

専用bucketの `s3:ListBucket` はprefix条件を付けない。これにより存在しない月別設定を `GetObject` の404として判別し、未設定月の既定配信を維持する。オブジェクトの読み書きは `macclipy-monthly/` 以下に限定する。

S3条件つき書き込みで古い編集を拒否し、送信ticketのUUIDをキーにした回答の再送を冪等化する。質問内容が変わった場合は、旧ページで入力した回答の送信を拒否する。回答にはその時点の質問文・選択肢を保存する。CSV先頭が数式に見える回答は無害化する。

回答保存は730日、上書き前のS3 object versionは7日で自動削除する。bucketのversioning・lifecycleはtemplateの設定を維持する。bucketは削除時に残す。アクセスログの保存期間は既存ポリシーの30日以内を維持する。

ログイン5回/15分、回答10回/分のIP制限を設け、アンケートはhoneypotも使う。IP制限はSSR process単位の補助的な制限であり、複数インスタンスをまたぐ全体制限ではない。必要に応じて既存のWAFでログイン・回答POSTへの全体制限を追加する。アプリの匿名インストールID・clipboard・メールアドレスは回答と関連付けない。

## 開発

`techguide/.env` に以下を保存して `pnpm dev` を起動する。`.env` はgit管理対象外で、再起動時にも設定を読み込む。すでに起動済みのシェルで同名の環境変数を指定している場合は、その値が優先される。

- `MACCLIPY_MONTHLY_LOCAL_DIR=/private/tmp/macclipy-monthly-dev-data`
- `MACCLIPY_GOOGLE_CLIENT_ID=<開発用ウェブクライアントID>`
- `MACCLIPY_ADMIN_EMAIL=<開発時に許可する管理者のメールアドレス>`
- `MACCLIPY_FEEDBACK_SECRET=<開発用の32文字以上の値>`

Google Cloudでは開発用クライアントに `http://localhost` と使用するポート付きの生成元（例 `http://localhost:5173`）を登録する。GoogleのクライアントIDやメール、署名キーが未設定の場合は開発画面で該当変数を表示する。本番では設定の詳細を表示しない。

ローカル保存は `dev` の明示設定時だけ有効。本番で保存先未設定なら503で停止する。ローカルデータもgitへ追加しない。アンケートと管理画面はサイトのPV計測から除外する。

## 検証

`pnpm validate`。追加のテストは `monthly.test.ts` で月境界、既定への切替、質問・回答検証、ticket・cookie、古い編集、回答再送、CSVを確認する。デプロイ後に実保存を確認するまでは本番稼働を報告しない。

`node scripts/verify-monthly-auth.mjs` で、一時保存先とローカルサーバーを用いて未認証の管理画面・保存・CSV拒否、パスワード拒否、Googleの認証結果とnonceの照合、指定月の表示、保存・CSV・ログアウトを検証する。テスト専用プロセス内でGoogleの公開鍵配信を再現するため、実アカウントでの確認は別途行う。

## 本番反映コマンド

```sh
aws cloudformation deploy \
  --stack-name techguide-macclipy-monthly \
  --template-file infra/macclipy-monthly.yaml \
  --parameter-overrides AmplifyAppId=d1ei4wu36fr0u9 SSRComputeRoleName=TechGuideAmplifySsrComputeRole \
  --capabilities CAPABILITY_IAM \
  --region ap-northeast-1
```

署名キーは開発用とは別のランダム値にし、SSMの `SecureString` に保存する。ローカル保管が必要な場合はgit管理外の `.env.macclipy-production` を使用し、ファイル権限を600にする。秘密情報はPR本文、ログ、リリースノートへ記載しない。

## アンケート回答のSlack通知

回答を新規保存した後、本番サーバーからTechGuideの非公開`system-info`チャンネルへ通知する。対象月、日本時間の回答日時、該当月の管理画面へのリンクを表示し、自由記述や職種など回答内容はSlackへ送らない。同じ送信ticketでの再送や並行送信では新規保存した1回だけが通知し、入力エラー・保存失敗・開発環境では通知しない。

SlackアプリのIncoming Webhooksを有効にし、`system-info`を選んで接続する。既存の別チャンネル用Webhookでは通知先を変更できない。接続先のURLはSSMの`/amplify/shared/d1ei4wu36fr0u9/MACCLIPY_SURVEY_SLACK_WEBHOOK_URL`へSecureStringで保存する。ブラウザ、Git、ログへ公開しない。infraのIAM policy更新とSSM設定の後にSSRを再デプロイする（設定値はプロセスでキャッシュされる）。

通知は最大3秒で待機し、失敗しても回答の保存・送信完了を維持する。成功はSlackのHTTP成功応答と本文`ok`の両方で判定する。応答不明時の重複投稿を避けるため、自動再送はしない。障害中の回答は管理画面で確認できるが、Slack通知は未配信になり得る。`macclipy_survey_slack_failed`ログには月・回答ID・理由コード・必要ならHTTP statusだけを記録する。Webhook・回答内容・例外本文は記録しない。

検証では新規回答1件の管理画面への保存とSlack着信を確認し、同じticketの再送で通知が増えないことも確認する。
