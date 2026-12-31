<script lang="ts">
  import { messageNodes, messageLinks, type MessageNode } from '$lib/macclipy/messageMarkdown';
  let { message }: { message: string } = $props();
  const nodes = $derived(messageNodes(message));
  const links = $derived(messageLinks(nodes));
  let notice = $state('');
  let copyingURL = $state<string | null>(null);
  async function copyLink(url: string): Promise<void> {
    if (copyingURL) return;
    copyingURL = url;
    notice = '';
    try {
      await navigator.clipboard.writeText(url);
      notice = 'リンクをコピーしました。';
    } catch {
      notice = 'コピーできませんでした。リンクを長押し、または右クリックしてコピーしてください。';
    } finally {
      copyingURL = null;
    }
  }
</script>

{#snippet renderNodes(items: MessageNode[])}
  {#each items as node, index (index)}
    {#if node.type === 'heading'}
      <svelte:element this={'h' + node.depth}
        >{@render renderNodes(node.children ?? [])}</svelte:element
      >
    {:else if node.type === 'paragraph'}<p>{@render renderNodes(node.children ?? [])}</p>
    {:else if node.type === 'strong'}<strong>{@render renderNodes(node.children ?? [])}</strong>
    {:else if node.type === 'em'}<em>{@render renderNodes(node.children ?? [])}</em>
    {:else if node.type === 'code'}<code>{node.text}</code>
    {:else if node.type === 'codeblock'}<pre><code>{node.text}</code></pre>
    {:else if node.type === 'quote'}<blockquote>
        {@render renderNodes(node.children ?? [])}
      </blockquote>
    {:else if node.type === 'list'}
      {#if node.start !== undefined}<ol start={node.start}>
          {@render renderNodes(node.children ?? [])}
        </ol>
      {:else}<ul>{@render renderNodes(node.children ?? [])}</ul>{/if}
    {:else if node.type === 'item'}<li>{@render renderNodes(node.children ?? [])}</li>
    {:else if node.type === 'link' && node.href}<a
        href={node.href}
        target="_blank"
        rel="noopener noreferrer">{@render renderNodes(node.children ?? [])}</a
      >
    {:else if node.type === 'break'}<br />
    {:else if node.type === 'rule'}<hr />
    {:else if node.children}{@render renderNodes(node.children)}
    {:else}{node.text ?? ''}{/if}
  {/each}
{/snippet}

<div class="message-body">
  <div class="markdown">{@render renderNodes(nodes)}</div>
  {#if links.length}
    <details class="copy-links">
      <summary>本文のリンクをコピー</summary>
      <ul>
        {#each links as link (link)}<li>
            <span>{link}</span><button
              type="button"
              onclick={() => copyLink(link)}
              disabled={copyingURL !== null}
              aria-busy={copyingURL === link}
              aria-label={link + ' をコピー'}>{copyingURL === link ? 'コピー中…' : 'コピー'}</button
            >
          </li>{/each}
      </ul>
      <p role="status">{notice}</p>
    </details>
  {/if}
</div>

<style>
  .message-body {
    margin: 24px 0 32px;
    line-height: 1.9;
    overflow-wrap: anywhere;
  }
  .markdown {
    white-space: pre-wrap;
  }
  .markdown :global(p) {
    margin: 0 0 1em;
  }
  .markdown :global(h2),
  .markdown :global(h3),
  .markdown :global(h4),
  .markdown :global(h5),
  .markdown :global(h6) {
    font-weight: 700;
    line-height: 1.5;
    margin: 1.5em 0 0.65em;
  }
  .markdown :global(h2) {
    font-size: 1.35em;
  }
  .markdown :global(h3) {
    font-size: 1.2em;
  }
  .markdown :global(h4),
  .markdown :global(h5),
  .markdown :global(h6) {
    font-size: 1.05em;
  }
  .markdown :global(a) {
    color: #126574;
    text-decoration: underline;
    text-underline-offset: 0.2em;
  }
  .markdown :global(strong) {
    font-weight: 700;
  }
  .markdown :global(em) {
    font-style: italic;
  }
  .markdown :global(ul),
  .markdown :global(ol) {
    padding-left: 1.5em;
    margin: 0.5em 0 1em;
  }
  .markdown :global(ul) {
    list-style: disc;
  }
  .markdown :global(ol) {
    list-style: decimal;
  }
  .markdown :global(blockquote) {
    border-left: 3px solid #8daeb5;
    padding-left: 16px;
    margin: 1em 0;
    color: #455d65;
  }
  .markdown :global(code) {
    font-family: ui-monospace, monospace;
    background: #edf2f3;
    border-radius: 4px;
    padding: 0.1em 0.25em;
  }
  .markdown :global(pre) {
    white-space: pre-wrap;
    background: #edf2f3;
    padding: 16px;
    border-radius: 8px;
  }
  .markdown :global(pre code) {
    padding: 0;
  }
  .copy-links {
    font-size: 13px;
    color: #455d65;
  }
  summary {
    cursor: pointer;
    padding: 6px 0;
  }
  .copy-links ul {
    list-style: none;
    padding: 0;
  }
  .copy-links li {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 8px 0;
  }
  .copy-links span {
    flex: 1;
    min-width: 0;
  }
  button {
    min-width: 94px;
    flex-shrink: 0;
    border: 1px solid #9db8be;
    border-radius: 6px;
    padding: 8px 12px;
    background: white;
    color: #126574;
    cursor: pointer;
    font: inherit;
  }
  button:disabled {
    opacity: 0.65;
    cursor: wait;
  }
  button:focus-visible,
  summary:focus-visible,
  .markdown :global(a:focus-visible) {
    outline: 2px solid #166c77;
    outline-offset: 3px;
  }
</style>
