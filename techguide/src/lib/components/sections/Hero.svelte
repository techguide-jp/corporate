<script lang="ts">
  import { onMount } from 'svelte';
  import { MediaQuery } from 'svelte/reactivity';
  import type { HeroContent } from '$lib/types/content';
  import { asset } from '$lib/utils/paths';
  import { heroMotion } from './heroMotion';

  let { content, pinned = $bindable(true) }: { content: HeroContent; pinned: boolean } = $props();
  let track: HTMLElement;
  let stage: HTMLDivElement;
  let distance = 0;
  let trip = 0;
  let width = $state(0);
  let height = $state(0);
  let progress = $state(0);
  let paused = $state(false);
  // 写真の選択とトリミングで同じ縦横比の判定を使う。
  const portraitQuery = '(max-aspect-ratio: 1/1)';
  const portrait = new MediaQuery(portraitQuery);
  const frame = $derived(
    width && height ? heroMotion(width, height, progress, paused, portrait.current) : null,
  );
  const arrived = $derived(frame?.slide === 1);

  function updateScroll() {
    const y = window.scrollY;
    pinned = y <= distance + 1;
    progress = distance ? Math.max(0, Math.min(1, y / distance)) : 0;
  }

  function cancelTrip() {
    if (!trip) return;
    cancelAnimationFrame(trip);
    trip = 0;
  }

  function advance() {
    cancelTrip();
    if (arrived) {
      const services = document.getElementById('services');
      services?.scrollIntoView({ behavior: paused ? 'instant' : 'smooth' });
      services?.querySelector('a')?.focus({ preventScroll: true });
      return;
    }

    // 矢印から進む間だけスクロールを補間する。手動操作があれば即座に譲る。
    const start = window.scrollY;
    const duration = paused ? 0 : 2600 * Math.sqrt(Math.max(0, 1 - progress));
    const begin = performance.now();
    function step(now: number) {
      const t = duration ? Math.max(0, Math.min(1, (now - begin) / duration)) : 1;
      window.scrollTo({ top: start + (distance - start) * t, behavior: 'instant' });
      trip = t < 1 ? requestAnimationFrame(step) : 0;
    }
    step(begin);
  }

  onMount(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    function resetMotion() {
      cancelTrip();
      paused = preference.matches;
    }
    function measure() {
      width = stage.clientWidth;
      height = stage.clientHeight;
      distance = track.offsetHeight - height;
      updateScroll();
    }
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    observer.observe(stage);
    resetMotion();
    measure();
    preference.addEventListener('change', resetMotion);
    return () => {
      cancelTrip();
      observer.disconnect();
      preference.removeEventListener('change', resetMotion);
    };
  });
</script>

<svelte:head>
  <link rel="preload" as="image" href={asset(content.people.image)} fetchpriority="high" />
</svelte:head>

<svelte:window
  onscroll={updateScroll}
  onwheel={cancelTrip}
  ontouchstart={cancelTrip}
  onpointerdown={cancelTrip}
  onkeydown={cancelTrip}
/>

<section class="home-hero" bind:this={track} aria-labelledby="hero-title">
  <div
    class="stage"
    class:ready={frame !== null}
    class:paused
    class:arrived
    class:inactive={!pinned}
    bind:this={stage}
  >
    <div class="scene seminar" style:translate={frame?.outgoing} class:hidden={arrived}>
      <div class="camera">
        <img
          src={asset(content.people.image)}
          alt={content.people.imageAlt}
          width="1576"
          height="2364"
          fetchpriority="high"
          style:transform={frame?.people}
        />
      </div>
    </div>
    <div
      class="scene terrace"
      style:translate={frame?.incoming}
      style:clip-path={frame?.mask}
      class:hidden={!frame?.slide}
    >
      <picture class="camera">
        <source
          media={portraitQuery}
          srcset={asset(content.future.portraitImage)}
          width="941"
          height="1672"
        />
        <img
          src={asset(content.future.image)}
          alt={content.future.imageAlt}
          width="1672"
          height="940"
          decoding="async"
          style:transform={frame?.future}
        />
      </picture>
    </div>

    <h1 id="hero-title" aria-label={content.people.title + content.future.title}>
      <span
        class="people"
        aria-hidden="true"
        style:opacity={1 - (frame?.fade ?? 0)}
        style:translate={`${-2.7 * (frame?.fade ?? 0)}vw 0`}>{content.people.title}</span
      >
      <span class="future" aria-hidden="true">{content.future.title}</span>
    </h1>

    <button
      type="button"
      class="next"
      aria-label={arrived ? 'お手伝いできることへスクロール' : '次の写真を表示'}
      onclick={advance}
    >
      <svg viewBox="0 0 16 34" aria-hidden="true"><path d="M8 0V32L14 25" /></svg>
    </button>
    <button
      type="button"
      class="pause"
      aria-label={paused ? 'カメラの動きを再生する' : 'カメラの動きを止める'}
      onclick={() => (paused = !paused)}
    >
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d={paused ? 'M5.5 3.5 16 10 5.5 16.5Z' : 'M6.8 3.8v12.4m6.4-12.4v12.4'} />
      </svg>
    </button>
  </div>
</section>

<style>
  .home-hero {
    --gutter: 3.3vw;
    --people-y: 51%;
    --future-y: max(32%, calc(var(--header-height) + 44px));
    --foot: clamp(50px, 5.7vw, 94px);
    --photo-height: 100dvh;
    --travel: 118svh;
    /* ブラウザのツールバーが開閉しても、横移動に必要なスクロール量は保つ。 */
    height: calc(var(--photo-height) + var(--travel));
    background: #191d1e;
    color: #fffcf5;
  }

  .stage {
    position: sticky;
    top: 0;
    height: var(--photo-height);
    overflow: clip;
    isolation: isolate;
  }

  .scene,
  .camera,
  .scene::after {
    display: block;
    position: absolute;
    inset: 0;
  }

  .scene {
    overflow: hidden;
    pointer-events: none;
    background: #191d1e;
  }

  .hidden {
    visibility: hidden;
  }

  .camera {
    overflow: clip;
    animation: drift 12.8s ease-in-out infinite alternate;
  }

  .terrace .camera {
    animation-direction: alternate-reverse;
  }

  .stage:not(.ready) .camera,
  .paused .camera,
  .inactive .camera,
  .hidden .camera {
    animation-play-state: paused;
  }

  @keyframes drift {
    to {
      transform: translateX(-0.6%) scale(1.018);
    }
  }

  img {
    width: 100%;
    height: auto;
    transform-origin: 0 0;
  }

  /* サーバーから届いた最初のフレームにも登壇者と客席を収める。 */
  .stage:not(.ready) .seminar img {
    height: 100%;
    object-fit: cover;
    object-position: 67.1% 41.4%;
    transform-origin: 67.1% 41.4%;
    transform: translate(3.2%, -0.6%) scale(1.247);
  }

  .scene::after {
    content: '';
    background: var(--shade);
  }

  @media not (scripting: none) {
    /* 写真と一緒に陰影も上へ抜けるよう、両方の場面の上端に重ねる。 */
    .scene::after {
      background:
        linear-gradient(
          to bottom,
          rgb(11 17 22 / 66%),
          rgb(11 17 22 / 59%) 54px,
          rgb(11 17 22 / 18%) 104px,
          transparent 156px
        ),
        var(--shade);
    }
  }

  .seminar {
    --shade:
      linear-gradient(91deg, rgb(12 18 22 / 69%), rgb(12 18 22 / 54%) 29%, transparent 64%),
      linear-gradient(to top, rgb(6 9 12 / 50%), transparent 24%);
  }

  .terrace {
    --shade: linear-gradient(to top, rgb(22 18 13 / 50%), transparent 20%);
  }

  h1 {
    font-family: var(--font-mincho);
    font-size: clamp(1.625rem, 4vw, 5.5rem);
    line-height: 1.5;
    font-weight: 400;
    letter-spacing: 0.13em;
    white-space: nowrap;
  }

  h1 span {
    position: absolute;
    left: 10.1%;
    top: var(--people-y);
    transform: translateY(-50%);
  }

  .future {
    top: var(--future-y);
    color: #142c3d;
    opacity: 0;
    translate: 0 0.24em;
  }

  .arrived .future {
    opacity: 1;
    translate: 0;
  }

  .arrived:not(.paused) .future {
    transition:
      opacity 520ms ease-in-out,
      translate 520ms ease-out;
  }

  button {
    position: absolute;
    bottom: max(env(safe-area-inset-bottom), calc(var(--foot) / 2 - 22px));
    width: 44px;
    height: 44px;
    padding: 0;
    display: grid;
    place-items: center;
    color: inherit;
  }

  button:focus-visible {
    outline: 2px solid currentColor;
  }

  svg {
    width: 16px;
    fill: none;
    stroke: currentColor;
  }

  .next {
    left: calc(50% - 22px);
  }

  .next svg {
    height: clamp(24px, 2.3vw, 34px);
  }

  .next:hover svg {
    transform: translateY(2px);
  }

  .pause {
    right: calc(var(--gutter) - 13px);
  }

  .pause svg {
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-width: 1.5;
  }

  .pause:hover {
    opacity: 0.7;
  }

  @media (max-aspect-ratio: 1/1) {
    .home-hero {
      --people-y: 81.5%;
      --future-y: 28%;
      --travel: 112svh;
    }

    .seminar {
      --shade: linear-gradient(to top, rgb(8 11 16 / 76%), rgb(8 11 16 / 52%) 20%, transparent 48%);
    }

    .stage:not(.ready) .seminar img {
      transform: translate(1.7%, -2.4%) scale(1.05);
    }

    h1 {
      font-size: min(8.45vw, 3.5rem);
      letter-spacing: 0.11em;
    }

    .people {
      left: 8.4%;
    }

    .future {
      left: 0;
      width: 100%;
      text-align: center;
      text-indent: 0.66em;
    }
  }

  @media (max-width: 599px) {
    .home-hero {
      --gutter: 6.1vw;
      --foot: 54px;
    }
  }

  @media (scripting: none) {
    .home-hero,
    .stage {
      height: calc(2 * (100svh - var(--header-height)));
    }

    .scene {
      height: 50%;
    }

    .terrace {
      visibility: visible;
      top: 50%;
    }

    .terrace img {
      height: 100%;
      object-fit: cover;
      object-position: 70% 49%;
    }

    .people {
      top: calc(var(--people-y) / 2);
    }

    .future {
      top: calc(50% + var(--future-y) / 2);
      translate: none;
      opacity: 1;
    }

    button {
      display: none;
    }
  }
</style>
