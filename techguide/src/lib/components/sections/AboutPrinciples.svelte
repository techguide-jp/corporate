<script lang="ts">
  import type { StoryContent } from '$lib/types/content';

  let { content }: { content: StoryContent } = $props();

  const principles = $derived([
    { id: 'vision', label: 'Vision', ...content.vision },
    { id: 'mission', label: 'Mission', ...content.mission },
    { id: 'values', label: 'Values', ...content.values },
  ]);
</script>

<div class="principles">
  {#each principles as principle (principle.id)}
    <details id="about-{principle.id}">
      <summary>
        <span class="label" lang="en">{principle.label}</span>
        <span>
          {#each principle.title.match(/[^、。]+[、。]?/g) ?? [] as phrase (phrase)}
            <span class="phrase">{phrase}</span>
          {/each}
        </span>
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M1 10h18" />
          <path d="M10 1v18" />
        </svg>
      </summary>
      <div class="explanation">
        {#if 'items' in principle}
          {#each principle.items as item (item.title)}
            <div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
          {/each}
        {:else}
          <p>{principle.description}</p>
        {/if}
      </div>
    </details>
  {/each}
</div>

<style>
  .principles {
    --label-width: clamp(136px, 16vw, 208px);
    border-top: 1px solid var(--color-line);
  }

  details {
    border-bottom: 1px solid var(--color-line);
  }

  summary {
    display: grid;
    grid-template-columns: var(--label-width) 1fr auto;
    align-items: center;
    padding-block: 24px;
    cursor: pointer;
    list-style: none;
    font-size: clamp(1rem, 1.4vw, 1.1875rem);
    font-weight: 600;
    line-height: 1.75;
    text-wrap: balance;
  }

  summary::-webkit-details-marker {
    display: none;
  }

  summary:hover {
    color: #805d2d;
  }

  .label {
    color: #805d2d;
    font:
      400 1.5rem / 1.35 Georgia,
      serif;
  }

  .phrase {
    display: inline-block;
    max-width: 100%;
  }

  svg {
    width: 20px;
    margin-left: 24px;
    stroke: currentColor;
    stroke-width: 1.25;
  }

  details[open] path:last-child {
    display: none;
  }

  .explanation {
    display: grid;
    gap: 22px;
    margin-left: var(--label-width);
    padding: 0 32px 28px 0;
    line-height: 1.9;
    color: var(--color-ink-soft);
  }

  .explanation > * {
    max-width: 40em;
  }

  h3 {
    color: var(--color-ink);
    font-size: 1rem;
    margin-bottom: 4px;
  }

  @media (max-width: 759px) {
    summary {
      grid-template-columns: 1fr auto;
      gap: 8px 12px;
      padding-block: 20px;
    }

    .label {
      font-size: 1.25rem;
    }

    svg {
      grid-column: 2;
      grid-row: 1 / 3;
      margin: 0;
    }

    .explanation {
      margin: 0;
      padding-right: 0;
    }
  }
</style>
