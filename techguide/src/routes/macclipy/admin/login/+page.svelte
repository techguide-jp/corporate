<script lang="ts">
  import { onMount } from 'svelte';
  import type { PageProps } from './$types';

  type GoogleIdentity = {
    initialize(options: {
      client_id: string;
      nonce: string;
      callback: (response: { credential?: string }) => void;
    }): void;
    renderButton(container: HTMLElement, options: Record<string, string | number>): void;
  };

  let { data, form }: PageProps = $props();
  let container = $state<HTMLDivElement>();
  let login = $state<HTMLFormElement>();
  let token = $state<HTMLInputElement>();
  let loading = $state(true);
  let pending = $state(false);
  let clientError = $state('');

  onMount(() => {
    const { clientId, nonce } = data;
    if (!clientId || !nonce) return;
    let active = true;
    function googleIdentity() {
      return (window as Window & { google?: { accounts?: { id?: GoogleIdentity } } }).google
        ?.accounts?.id;
    }
    function unavailable() {
      if (!active) return;
      loading = false;
      clientError = 'Googleのログインボタンを読み込めませんでした。通信環境を確認してください。';
    }
    function submit({ credential }: { credential?: string }) {
      if (!active || pending) return;
      if (!credential || !token || !login) {
        clientError = 'Googleの認証を完了できませんでした。もう一度お試しください。';
        return;
      }
      pending = true;
      token.value = credential;
      login.requestSubmit();
    }
    const timer = window.setTimeout(unavailable, 15000);
    function showButton() {
      window.clearTimeout(timer);
      if (!active) return;
      const identity = googleIdentity();
      if (!identity || !clientId || !nonce || !container) return unavailable();
      try {
        identity.initialize({ client_id: clientId, nonce, callback: submit });
        identity.renderButton(container, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: 'signin_with',
          locale: 'ja',
        });
        loading = false;
        clientError = '';
      } catch {
        unavailable();
      }
    }
    const script = document.createElement('script');
    if (googleIdentity()) showButton();
    else {
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.onload = showButton;
      script.onerror = unavailable;
      document.head.appendChild(script);
    }
    return () => {
      active = false;
      window.clearTimeout(timer);
      script.remove();
    };
  });
</script>

<svelte:head>
  <title>MacClipy月次配信 管理ログイン</title>
  <meta name="robots" content="noindex,nofollow" />
</svelte:head>

<div class="login-page">
  <main>
    <p class="product">TechGuide / MacClipy</p>
    <h1>月次配信の管理</h1>
    {#if data.configurationError}
      <p role="alert">{data.configurationError}</p>
    {:else}
      <p class="hint">管理者のGoogleアカウントでログインしてください。</p>
      <form
        method="POST"
        autocomplete="off"
        data-sveltekit-reload
        bind:this={login}
        aria-busy={pending}
      >
        <input type="hidden" name="credential" bind:this={token} />
        <div class="google" bind:this={container} hidden={pending || !!clientError}></div>
        {#if pending}
          <p role="status">ログイン中…</p>
        {:else if loading}
          <p role="status">ログインボタンを読み込んでいます…</p>
        {/if}
      </form>
      {#if !pending && (clientError || form?.message)}
        <p role="alert">{clientError || form?.message}</p>
      {/if}
      {#if clientError}
        <button type="button" onclick={() => window.location.reload()}>再読み込み</button>
      {/if}
      <noscript>ログインにはJavaScriptを有効にしてください。</noscript>
    {/if}
  </main>
</div>

<style>
  .login-page {
    display: flow-root;
    min-height: 100svh;
  }
  .hint {
    text-wrap: balance;
  }
  main {
    max-width: 440px;
    width: calc(100% - 32px);
    margin: clamp(40px, 10vh, 100px) auto;
    padding: clamp(20px, 5vw, 32px);
    border: 1px solid #dce5e8;
    border-radius: 16px;
    background: white;
    box-shadow: var(--shadow-soft);
  }
  p,
  h1 {
    margin: 0;
  }
  .product {
    font-size: 14px;
    font-weight: 600;
    color: #166c77;
  }
  h1 {
    margin: 8px 0 12px;
    font-size: clamp(22px, 5vw, 26px);
  }
  .hint,
  [role='status'] {
    color: var(--color-ink-soft);
    font-size: 15px;
  }
  form {
    margin-top: 24px;
    min-height: 44px;
    display: grid;
    align-items: center;
  }
  .google:not([hidden]) {
    display: flex;
    justify-content: center;
    max-width: 100%;
    min-width: 0;
  }
  [role='alert'] {
    color: #a42227;
    margin-top: 16px;
    overflow-wrap: anywhere;
  }
  button {
    margin-top: 12px;
    min-height: 44px;
    padding: 8px 18px;
    background: #166c77;
    color: white;
    font: inherit;
    border: 0;
    border-radius: 8px;
    cursor: pointer;
  }
  button:focus-visible {
    outline: 3px solid #166c77;
    outline-offset: 3px;
  }
</style>
