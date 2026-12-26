<script lang="ts">
  import { asset, resolve } from '$lib/utils/paths';
  import AboutPrinciples from '$lib/components/sections/AboutPrinciples.svelte';
  import type { StoryContent } from '$lib/types/content';

  let { content, representative }: { content: StoryContent; representative: string } = $props();
</script>

<section class="section about" id="about" aria-labelledby="about-title">
  <div class="container about__inner">
    <div class="about__intro">
      <div class="about__message">
        <h2 id="about-title">{content.title}</h2>
        <p class="about__lead">{content.lead}</p>
        {#each content.paragraphs as paragraph (paragraph)}
          <p class="about__copy">{paragraph}</p>
        {/each}
      </div>

      <img
        src={asset(content.image)}
        alt={content.imageAlt}
        width="2808"
        height="3255"
        loading="lazy"
        decoding="async"
      />
      <div class="about__signature">
        <p>TechGuide合同会社 代表 <span>{representative}</span></p>
        <a href={resolve('/profile/')}>
          プロフィールを見る
          <svg viewBox="0 0 24 12" aria-hidden="true"><path d="M0 6h22l-5-5m5 5-5 5" /></svg>
        </a>
      </div>
    </div>

    <AboutPrinciples {content} />
  </div>
</section>

<style>
  .about {
    background: #f8f3e9;
  }

  .about__inner {
    max-width: 1040px;
    padding-inline: clamp(8px, 1vw, 12px);
  }

  .about__intro {
    display: grid;
    grid-template-columns: 35% 1fr;
    grid-template-areas: 'photo message' 'photo signature';
    grid-template-rows: 1fr auto;
    align-items: center;
    column-gap: clamp(36px, 7vw, 100px);
    row-gap: 24px;
    margin-bottom: clamp(44px, 6vw, 80px);
  }

  .about__message {
    grid-area: message;
    align-self: end;
  }

  h2 {
    display: flex;
    align-items: center;
    gap: 14px;
    color: #805d2d;
    font-size: 0.9rem;
    letter-spacing: 0.12em;
    font-weight: 600;
  }

  h2::before {
    content: '';
    width: 32px;
    height: 1px;
    background: currentColor;
  }

  .about__lead {
    margin: 18px 0 24px;
    font: 500 clamp(1.875rem, 3vw, 2.625rem) / 1.5 var(--font-mincho);
    letter-spacing: 0.045em;
    white-space: pre-line;
  }

  .about__copy {
    max-width: 33em;
    line-height: 1.95;
    color: var(--color-ink-soft);
    text-wrap: pretty;
  }

  .about__copy + .about__copy {
    margin-top: 0.9em;
  }

  img {
    grid-area: photo;
    width: 100%;
    height: auto;
    aspect-ratio: 4 / 5;
    object-fit: cover;
    border-radius: 16px;
  }

  .about__signature {
    grid-area: signature;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0 2rem;
    font-size: 0.875rem;
    color: var(--color-ink-soft);
  }

  .about__signature span {
    display: inline-block;
    margin-left: 0.6em;
    color: var(--color-ink);
    font-weight: 600;
    font-size: 1.125rem;
    letter-spacing: 0.08em;
  }

  .about__signature a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    gap: 0.8em;
    color: #805d2d;
  }

  .about__signature a:hover {
    text-decoration: underline;
    text-underline-offset: 0.35em;
  }

  svg {
    width: 22px;
    stroke: currentColor;
    fill: none;
  }

  @media (max-width: 759px) {
    .about__inner {
      max-width: 560px;
    }

    .about__intro {
      grid-template-areas: 'message message' 'photo signature';
      grid-template-columns: clamp(76px, 23vw, 104px) 1fr;
      column-gap: 20px;
    }

    .about__lead {
      font-size: clamp(1.52rem, 7.2vw, 2.125rem);
    }

    img {
      aspect-ratio: 1;
      object-position: center 22%;
      border-radius: 50%;
    }

    .about__signature {
      display: block;
    }

    .about__signature span {
      display: block;
      margin: 2px 0 0;
    }
  }
</style>
