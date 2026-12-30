<script lang="ts">
  import { afterNavigate, beforeNavigate } from '$app/navigation';
  import { trackPageView } from '$lib/analytics';
  import { getBrowserAttribution } from '$lib/analytics/visit';
  import { isSafeQrPage, sanitizeAnalyticsUrl } from '$lib/analytics/privacy';
  import type { Snippet } from 'svelte';
  import '../app.css';

  let { children }: { children: Snippet } = $props();
  let previousUrl = '';
  // 読み込み済みのGAタグと自動計測をSafeQRのページに持ち込まない。戻る操作も文書単位にする。
  beforeNavigate(({ from, to, willUnload, cancel }) => {
    if (willUnload || !from || !to || from.url.origin !== to.url.origin) return;
    if (isSafeQrPage(from.url) === isSafeQrPage(to.url)) return;
    cancel();
    window.location.assign(to.url.href);
  });

  // Navigation is the trigger; updating the referrer must not trigger another PV.
  afterNavigate(() => {
    if (isSafeQrPage(new URL(window.location.href))) return;
    // 回答画面・管理画面の内容をサイトの計測へ送らない。
    if (/^\/macclipy\/(survey|admin)(\/|$)/.test(window.location.pathname)) return;
    getBrowserAttribution();
    const location = sanitizeAnalyticsUrl(window.location.href);
    if (location === previousUrl) return;
    trackPageView({
      pageTitle: document.title,
      pageLocation: location,
      pagePath: window.location.pathname,
      pageReferrer: previousUrl || document.referrer || undefined,
    });
    previousUrl = location;
  });
</script>

{@render children()}
