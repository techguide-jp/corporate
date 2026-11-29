<script lang="ts">
  import Footer from '$lib/components/layout/Footer.svelte';
  import Header from '$lib/components/layout/Header.svelte';
  import ShowcaseSection from '$lib/components/sections/ShowcaseSection.svelte';
  import SeoHead from '$lib/components/seo/SeoHead.svelte';
  import { productItems } from '$lib/data/products';
  import { companyProfile, navItems, pageSeo } from '$lib/data/site';
  import { buildBreadcrumbJsonLd, buildWebPageJsonLd, serializeJsonLd } from '$lib/seo';

  const productsStructuredData = [
    buildWebPageJsonLd({
      name: pageSeo.products.title,
      description: pageSeo.products.description,
      path: pageSeo.products.path,
      type: 'CollectionPage',
    }),
    buildBreadcrumbJsonLd([
      { name: 'ホーム', path: '/' },
      { name: 'プロダクト', path: pageSeo.products.path },
    ]),
  ].map((item) => serializeJsonLd(item));
</script>

<SeoHead {...pageSeo.products} jsonLd={productsStructuredData} />

<Header items={navItems} />

<main>
  <ShowcaseSection
    id="product-list"
    title="プロダクト"
    subtitle="TechGuideが開発するサービスとアプリです。"
    headingLevel={1}
    items={productItems}
  />
</main>

<Footer companyName={companyProfile.name} items={navItems} />
