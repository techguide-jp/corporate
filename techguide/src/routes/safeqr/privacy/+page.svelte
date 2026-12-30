<script lang="ts">
  import { resolve } from '$lib/utils/paths';
  import Footer from '$lib/components/layout/Footer.svelte';
  import Header from '$lib/components/layout/Header.svelte';
  import SeoHead from '$lib/components/seo/SeoHead.svelte';
  import { companyProfile, navItems, pageSeo } from '$lib/data/site';
  import { buildBreadcrumbJsonLd, buildWebPageJsonLd, serializeJsonLd } from '$lib/seo';
  import '../safeqr.css';

  const supportHref = resolve('/safeqr/');
  const contactHref = resolve(
    '/contact/?category=other&subject=SafeQRのプライバシーについて&source_page=/safeqr/privacy/',
  );
  const structuredData = [
    buildWebPageJsonLd({ ...pageSeo.safeqrPrivacy, name: pageSeo.safeqrPrivacy.title }),
    buildBreadcrumbJsonLd([
      { name: 'ホーム', path: '/' },
      { name: 'SafeQR サポート', path: pageSeo.safeqr.path },
      { name: 'プライバシーポリシー', path: pageSeo.safeqrPrivacy.path },
    ]),
  ].map((item) => serializeJsonLd(item));
</script>

<SeoHead {...pageSeo.safeqrPrivacy} jsonLd={structuredData} />
<Header items={navItems} />

<main class="safeqr-page safeqr-policy">
  <header class="safeqr-hero">
    <div class="container">
      <a class="safeqr-back" href={supportHref}>SafeQR サポート</a>
      <p class="safeqr-eyebrow">SafeQR</p>
      <h1>プライバシーポリシー</h1>
      <p class="safeqr-lead">アプリで扱う情報と、外部への通信について。</p>
      <p>最終更新日：2026年12月30日</p>
    </div>
  </header>
  <div class="container safeqr-policy__layout">
    <nav class="safeqr-toc" aria-label="このページの目次">
      <strong>目次</strong>
      <ol>
        <li><a href="#camera">カメラ</a></li>
        <li><a href="#local">履歴・設定・利用状況</a></li>
        <li><a href="#google">任意の安全性照会</a></li>
        <li><a href="#website">リンク先への通信</a></li>
        <li><a href="#support">お問い合わせ・本サイト</a></li>
        <li><a href="#operator">運営者・窓口</a></li>
      </ol>
    </nav>
    <article class="safeqr-policy__content">
      <section class="safeqr-note">
        <h2>要点</h2>
        <ul>
          <li>カメラ画像・動画をアプリから保存・アップロードする機能はありません。</li>
          <li>履歴・設定・利用状況の集計は端末内に保存します。</li>
          <li>外部の安全性チェックとサイト名の取得は初期設定でオフです。</li>
          <li>
            外部チェックやリンクの開封では、接続先への通信が発生します。完全な匿名性や安全性は保証しません。
          </li>
        </ul>
      </section>
      <section id="camera">
        <h2>1. カメラ</h2>
        <p>
          SafeQRは、QRコードに含まれるURLの読み取りにカメラを使用します。アプリはカメラ画像・動画を保存せず、開発者や安全性照会サービスへアップロードしません。カメラの使用許可は、iOS・iPadOSの設定から変更できます。
        </p>
      </section>
      <section id="local">
        <h2>2. 端末内の履歴・設定・利用状況</h2>
        <p>
          読み取ったURL、取得できたサイト名、日時、読み取り回数、開封を許可した回数、直近の判定と確認状況を、この端末に最大50件保存します。開かなかったURLも含みます。履歴の「編集」から、1件ずつ、またはまとめて削除できます。旧版の履歴がある場合、以前の回数と更新後の内訳は区別して扱います。
        </p>
        <p>
          安全確認の厳しさ、外部チェック、開く前の確認、サイト名取得の設定を保存します。読み取り後の判定、警告への回答、外部チェックの件数は、URLや画像を含めず端末内で集計します。カメラ準備時間はアプリの起動中に表示し、処理時間を端末の診断ログに記録します。
        </p>
        <p>
          「設定」→「この端末の利用状況」から集計を確認できます。「集計をリセット」を選んでも履歴と設定は残ります。履歴を削除しても集計は残ります。
        </p>
        <p>
          アプリから履歴や利用状況をTechGuideへ自動送信する機能はありません。アプリは端末の位置情報や広告識別子を取得しません。OSのバックアップや診断情報の取り扱いは端末の設定・仕様に従います。
        </p>
      </section>
      <section id="google">
        <h2>3. Googleへの任意の安全性照会</h2>
        <p>
          「設定」で「外部安全性チェック」をオンにすると、Google Safe
          Browsingを利用します。端末でURL候補を正規化してSHA-256を計算し、各ハッシュの先頭4バイトだけをGoogleへ送信します。URL全文や完全な32バイトのハッシュは送らず、応答との照合は端末内で行います。
        </p>
        <p>
          GoogleにはIPアドレスなどの通信情報と、サービス認証用の情報も届きます。<a
            href="https://developers.google.com/safe-browsing/reference"
            rel="external noreferrer">Googleの説明</a
          >によると、IPアドレスは通信とサービス妨害対策に使われます。ハッシュの一部からURL候補が推測される可能性があるため、完全な匿名性は保証しません。Googleの処理には<a
            href="https://policies.google.com/privacy"
            rel="external noreferrer">Googleのプライバシーポリシー</a
          >が適用されます。
        </p>
        <p>
          外部安全性チェックをオフにすると、以降の読み取りでGoogleへの照会を行いません。照会結果はGoogleが指定する有効期間に従ってアプリのメモリ内だけに保持します。危険なサイトの見逃しや安全なサイトへの誤警告が起こる可能性があります。
        </p>
      </section>
      <section id="website">
        <h2>4. リンク先の表示とサイト名の取得</h2>
        <p>
          リンクをブラウザーで開くと、対象サイトにURLのパス・クエリやIPアドレスなどが伝わります。初期設定では警告のないリンクは自動で開きます。履歴から開くときも改めて判定します。
        </p>
        <p>
          注意・危険・外部未確認のときや「すべてのリンクを開く前に確認する」がオンのときは、開くことを選ぶまで対象サイトへ接続しません。外部チェックの結果を待っている間も同様です。
        </p>
        <p>
          「サイト名を取得する」は初期設定でオフです。オンにすると、警告のないHTTPSのトップページを開く際、履歴にサイト名を表示するため、同じアドレスにもう一度アクセスします。ログイン情報、明示的なポート、追加パス、クエリ、フラグメントを含むURLは対象外です。この追加通信では他のURLへの転送を追いません。設定をオフにしても取得済みのサイト名は履歴に残ります。
        </p>
        <p>
          ブラウザーでの転送やCookieの利用、入力した情報の取り扱いは、各サイトの案内をご確認ください。URLの「#」以降の部分は通常のHTTP要求には含まれませんが、サイトのスクリプトが扱う場合があります。
        </p>
      </section>
      <section id="support">
        <h2>5. お問い合わせと本Webサイト</h2>
        <p>
          SafeQRのサポートページ、このポリシー、アプリの設定や各ページ本文から開くSafeQR専用のお問い合わせでは、Google
          Analyticsを読み込みません。一般のお問い合わせなど、当社サイトの他のページではアクセス解析を利用しています。アプリからQRの内容や履歴をフォームへ自動入力することはありません。
        </p>
        <p>
          ページの配信には<a href="https://aws.amazon.com/jp/privacy/" rel="external noreferrer"
            >AWS</a
          >を利用し、IPアドレス、アクセス日時、ページのアドレスなどがサーバーのログに残る場合があります。フォームでは不正送信を防ぐため、<a
            href="https://developers.cloudflare.com/turnstile/reference/turnstile-privacy-addendum/"
            rel="external noreferrer">Cloudflare Turnstile</a
          >がIPアドレスやブラウザーの情報などを処理します。
        </p>
        <p>
          フォームを送信すると、氏名、メールアドレス、会社名（任意）、件名、相談内容、問い合わせ元のページなどが当社に届きます。メールアドレスの到達性を当社の確認サービスで調べる場合があります。通知と受付メールの配信には<a
            href="https://resend.com/legal/privacy-policy"
            rel="external noreferrer">Resend</a
          >を利用します。QRやURLに含まれる個人情報など、相談に必要のない情報の送付はお控えください。
        </p>
        <p>
          当社はお問い合わせの内容を対応と連絡に必要な範囲で保管します。当社が保有する情報の確認や削除をご希望の場合は、下記の窓口でご相談ください。端末内の履歴や集計は当社から削除できないため、アプリで操作してください。
        </p>
      </section>
      <section id="operator">
        <h2>6. 運営者・お問い合わせ</h2>
        <p>運営者：{companyProfile.name}</p>
        <p>
          お問い合わせ：<a href={contactHref}>問い合わせフォーム</a>
        </p>
        <p>使い方や動作については、<a href={supportHref}>SafeQR サポート</a>をご覧ください。</p>
      </section>
    </article>
  </div>
</main>

<Footer companyName={companyProfile.name} items={navItems} />
