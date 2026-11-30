<script lang="ts">
  import { asset, resolve } from '$app/paths';
  import { trackEvent } from '$lib/analytics';
  import SectionHeading from '$lib/components/ui/SectionHeading.svelte';
  import type { ActionLink, ShowcaseItem } from '$lib/types/content';
  import { getResolveArgs, isInternalHref } from '$lib/utils/paths';

  interface Props {
    id: string;
    title: string;
    subtitle?: string;
    headingLevel?: 1 | 2;
    items: ShowcaseItem[];
    links?: Pick<ActionLink, 'label' | 'href'>[];
    surface?: 'plain' | 'soft';
  }

  let {
    id,
    title,
    subtitle,
    headingLevel = 2,
    items,
    links = [],
    surface = 'plain',
  }: Props = $props();

  function trackOutboundLink(href: string, label: string) {
    trackEvent('outbound_link_click', {
      section: id,
      link_label: label,
      destination_host: new URL(href).hostname,
    });
  }
</script>

{#snippet textLink(href: string, label: string, trackingLabel = label)}
  {#if isInternalHref(href)}
    <a class="showcase__text-link" href={resolve(...getResolveArgs(href))}>{label}</a>
  {:else}
    <a
      class="showcase__text-link showcase__text-link--external"
      {href}
      target="_blank"
      rel="external noreferrer"
      onclick={() => trackOutboundLink(href, trackingLabel)}>{label}</a
    >
  {/if}
{/snippet}

<section class={`section showcase showcase--${surface}`} {id}>
  <div class="container">
    <SectionHeading {title} {subtitle} level={headingLevel} />

    <div class="showcase__grid">
      {#each items as item (item.href)}
        <article class="showcase-card">
          {#if isInternalHref(item.href)}
            <a
              class="showcase-card__image-link"
              href={resolve(...getResolveArgs(item.href))}
              aria-label={`${item.title} を開く`}
            >
              <img
                class:showcase-card__image--contain={item.imageFit === 'contain'}
                src={asset(item.image)}
                alt={item.title}
                loading="lazy"
              />
            </a>
          {:else}
            <a
              class="showcase-card__image-link"
              href={item.href}
              target="_blank"
              rel="external noreferrer"
              aria-label={`${item.title} を開く`}
              onclick={() => trackOutboundLink(item.href, item.title)}
            >
              <img
                class:showcase-card__image--contain={item.imageFit === 'contain'}
                src={asset(item.image)}
                alt={item.title}
                loading="lazy"
              />
            </a>
          {/if}

          <div class="showcase-card__body">
            <svelte:element this={headingLevel === 1 ? 'h2' : 'h3'} class="showcase-card__title">
              {item.title}
            </svelte:element>
            <p>{item.description}</p>
            {#if item.scope}
              <p class="showcase-card__scope"><strong>担当範囲</strong>{item.scope}</p>
            {/if}
            {#if item.secondaryLink}
              {@render textLink(item.secondaryLink.href, item.secondaryLink.label)}
            {/if}
            {@render textLink(item.href, item.ctaLabel, item.title)}
          </div>
        </article>
      {/each}
    </div>

    {#if links.length}
      <ul class="showcase__links">
        {#each links as link (link.href)}
          <li>{@render textLink(link.href, link.label)}</li>
        {/each}
      </ul>
    {/if}
  </div>
</section>

<style>
  .showcase--soft {
    background: linear-gradient(
      180deg,
      rgba(248, 241, 216, 0.7) 0%,
      rgba(255, 249, 237, 0.96) 100%
    );
  }

  .showcase__grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
    gap: clamp(18px, 2vw, 24px);
  }

  .showcase-card {
    overflow: hidden;
    border-radius: 28px;
    background: rgba(255, 255, 255, 0.94);
    border: 1px solid rgba(117, 92, 56, 0.12);
    box-shadow: var(--shadow-card);
  }

  .showcase-card__image-link {
    display: block;
    overflow: hidden;
    background: rgba(248, 242, 225, 0.8);
  }

  img {
    width: 100%;
    aspect-ratio: 16 / 10;
    object-fit: cover;
    object-position: top center;
    transition: transform 0.22s ease;
  }

  .showcase-card__image--contain {
    object-fit: contain;
    object-position: center;
  }

  .showcase-card:hover img {
    transform: scale(1.02);
  }

  .showcase-card__body {
    display: grid;
    gap: 12px;
    padding: clamp(20px, 2.6vw, 26px);
  }

  .showcase-card__title {
    font-family: var(--font-heading);
    font-size: clamp(1.35rem, 2vw, 1.75rem);
    line-height: 1.2;
    letter-spacing: -0.03em;
    font-weight: 800;
  }

  p {
    color: var(--color-ink-soft);
  }

  .showcase__links {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px 24px;
    margin: 20px 0 0;
    padding: 0;
    list-style: none;
  }

  .showcase__text-link {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin-top: 4px;
    width: fit-content;
    color: rgba(135, 99, 45, 0.95);
    font-weight: 800;
    text-decoration: underline;
    text-underline-offset: 6px;
  }

  .showcase__links .showcase__text-link {
    min-height: 44px;
    margin: 0;
  }

  .showcase-card__scope {
    padding-top: 12px;
    border-top: 1px solid rgba(117, 92, 56, 0.12);
    font-size: 0.9rem;
  }

  .showcase-card__scope strong {
    display: block;
    margin-bottom: 4px;
    color: var(--color-ink);
  }

  .showcase__text-link::after {
    content: '→';
    font-size: 0.95em;
  }

  .showcase__text-link--external::after {
    content: '↗';
    font-size: 0.95em;
  }
</style>
