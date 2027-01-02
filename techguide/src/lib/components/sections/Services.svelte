<script lang="ts">
  import { lpBoostHref } from '$lib/data/lpboost';
  import { asset, resolve } from '$lib/utils/paths';
  import { trackEvent } from '$lib/analytics';
  import type { ServiceItem } from '$lib/types/content';
  import SectionHeading from '$lib/components/ui/SectionHeading.svelte';

  interface Props {
    items: ServiceItem[];
  }

  let { items }: Props = $props();
</script>

<section class="section section--tight services" id="services">
  <div class="container">
    <SectionHeading
      title="お手伝いできること"
      subtitle="日々の業務の困りごとから、Webサイトやシステムづくり、人材育成までご相談いただけます。"
    />

    <div class="services__grid">
      {#each items as item (item.href)}
        {@const titleParts = item.title.split('・')}
        <a
          class="service"
          href={resolve(item.href)}
          onclick={() =>
            trackEvent('service_cta_click', { service_id: item.kind, placement: 'home_services' })}
          aria-label={`${item.title} の詳細を見る`}
        >
          <div class="service__image">
            <img src={asset(item.image)} alt={item.imageAlt} loading="lazy" />
          </div>

          <h3>
            {#each titleParts as part, index (index)}
              <span class="service__title-part">
                {part}{index < titleParts.length - 1 ? '・' : ''}
              </span>
            {/each}
          </h3>
          <p>{item.description}</p>
        </a>
      {/each}
    </div>
    <a
      class="lp-boost"
      href={lpBoostHref('home_development')}
      rel="external noreferrer"
      target="_blank"
      onclick={() => trackEvent('lpboost_click', { placement: 'home_development' })}
    >
      <div>
        <h3>LP制作をお考えの方へ</h3>
        <p>LP Boostなら、フォーム・LINE連携・計測設定まで含めて<span>66,000円（税込）</span>。</p>
      </div>
      <span class="lp-link">料金と制作実例を見る <span aria-hidden="true">↗</span></span>
    </a>
  </div>
</section>

<style>
  .lp-boost {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    margin-top: 1.6rem;
    border-block: 1px solid var(--color-line);
    padding: 1.45rem 0.25rem;
    color: var(--color-ink);
    text-decoration: none;
  }
  .lp-boost h3 {
    padding: 0;
    margin: 0 0 0.35rem;
    font: 700 1.17rem/1.6 var(--font-heading);
  }
  .lp-boost p {
    padding: 0;
    margin: 0;
    font-size: 0.96rem;
    line-height: 1.85;
    color: var(--color-ink-soft);
  }
  .lp-boost p span {
    white-space: nowrap;
    font-weight: 700;
  }
  .lp-link {
    flex-shrink: 0;
    display: inline-flex;
    gap: 0.5rem;
    align-items: center;
    font-weight: 700;
    border-bottom: 2px solid var(--color-primary);
    padding-block: 0.4rem;
  }
  .lp-boost:hover .lp-link {
    border-color: currentColor;
  }
  @media (max-width: 760px) {
    .lp-boost {
      display: grid;
      justify-items: start;
      gap: 0.4rem;
    }
  }

  .services {
    /* 共通のスクロール余白を相殺し、ヘッダー直下に写真の端を残さない。 */
    scroll-margin-top: -18px;
    padding-top: clamp(44px, 6vw, 68px);
  }

  .services__grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: clamp(18px, 2vw, 24px);
  }

  .service {
    display: grid;
    align-content: start;
    gap: 16px;
    overflow: hidden;
    border-radius: 26px;
    background: rgba(255, 255, 255, 0.9);
    border: 1px solid rgba(117, 92, 56, 0.12);
    box-shadow: var(--shadow-soft);
    transition:
      transform 0.22s ease,
      box-shadow 0.22s ease,
      border-color 0.22s ease;
  }

  .service:hover {
    transform: translateY(-4px);
    box-shadow: var(--shadow-card);
    border-color: rgba(214, 151, 76, 0.28);
  }

  .service__image {
    overflow: hidden;
    background: rgba(248, 242, 225, 0.86);
  }

  img {
    width: 100%;
    aspect-ratio: 16 / 10;
    object-fit: cover;
    object-position: center;
    transition: transform 0.28s ease;
  }

  .service:hover img {
    transform: scale(1.02);
  }

  h3,
  p {
    padding-inline: clamp(18px, 2.8vw, 26px);
  }

  h3 {
    font-family: var(--font-heading);
    font-size: clamp(1.22rem, 1.75vw, 1.52rem);
    line-height: 1.35;
    letter-spacing: -0.03em;
    font-weight: 800;
    padding-top: 4px;
  }

  .service__title-part {
    display: inline-block;
  }

  p {
    color: var(--color-ink-soft);
    font-size: 0.98rem;
    line-height: 1.75;
    padding-bottom: clamp(20px, 2.6vw, 26px);
  }

  @media (max-width: 880px) {
    .services__grid {
      grid-template-columns: 1fr;
    }
  }
</style>
