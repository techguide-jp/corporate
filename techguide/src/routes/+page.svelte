<script lang="ts">
  import { trackEvent } from '$lib/analytics';
  import SeoHead from '$lib/components/seo/SeoHead.svelte';
  import Footer from '$lib/components/layout/Footer.svelte';
  import Header from '$lib/components/layout/Header.svelte';
  import About from '$lib/components/sections/About.svelte';
  import Company from '$lib/components/sections/Company.svelte';
  import ContactCta from '$lib/components/sections/ContactCta.svelte';
  import Hero from '$lib/components/sections/Hero.svelte';
  import NewsSection from '$lib/components/sections/NewsSection.svelte';
  import Services from '$lib/components/sections/Services.svelte';
  import ShowcaseSection from '$lib/components/sections/ShowcaseSection.svelte';
  import { featuredProductItems, featuredProductLinks } from '$lib/data/products';
  import {
    buildOrganizationJsonLd,
    buildProfessionalServiceJsonLd,
    buildWebPageJsonLd,
    buildWebSiteJsonLd,
    serializeJsonLd,
  } from '$lib/seo';
  import {
    accessInfo,
    companyProfile,
    contactInfo,
    hero,
    navItems,
    pageSeo,
    services,
    story,
    workItems,
    workLinks,
  } from '$lib/data/site';
  import { getPublishedNewsItems } from '$lib/news/get-news';

  const latestNewsItems = getPublishedNewsItems().slice(0, 3);
  let heroPinned = $state(true);

  const homeStructuredData = [
    buildWebSiteJsonLd(),
    buildOrganizationJsonLd(),
    buildProfessionalServiceJsonLd(),
    buildWebPageJsonLd({
      name: pageSeo.home.title,
      description: pageSeo.home.description,
      path: pageSeo.home.path,
    }),
  ].map((item) => serializeJsonLd(item));
</script>

<SeoHead
  title={pageSeo.home.title}
  description={pageSeo.home.description}
  path={pageSeo.home.path}
  jsonLd={homeStructuredData}
/>

<Header
  items={navItems}
  overHero={heroPinned}
  onContactClick={heroPinned
    ? () => trackEvent('contact_cta_click', { placement: 'hero' })
    : undefined}
/>

<main>
  <Hero content={hero} bind:pinned={heroPinned} />
  <Services items={services} />
  <NewsSection items={latestNewsItems} />
  <About content={story} representative={companyProfile.representative} />
  <ShowcaseSection
    id="products"
    title="プロダクト"
    subtitle="TechGuideが開発・運営するサービスとアプリです。"
    items={featuredProductItems}
    links={featuredProductLinks}
  />
  <ShowcaseSection
    id="works"
    title="実績"
    subtitle="実際の公開サイトで、構成や導線整理まで含めた制作実績をご覧いただけます。"
    items={workItems}
    links={workLinks}
    surface="soft"
  />
  <Company profile={companyProfile} access={accessInfo} contact={contactInfo} />
  <ContactCta contact={contactInfo} />
</main>

<Footer companyName={companyProfile.name} items={navItems} />

<style>
  @media not (scripting: none) {
    main {
      margin-top: calc(-1 * var(--header-height));
    }
  }

  @media (prefers-reduced-motion: reduce) {
    :global(html:has(.home-hero)) {
      scroll-behavior: auto;
    }
  }
</style>
