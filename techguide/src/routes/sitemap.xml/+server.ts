import { pageSeo } from '$lib/data/site';
import { getPublishedArticles } from '$lib/articles/get-article';
import { getPublishedNewsItems } from '$lib/news/get-news';
import { buildAbsoluteUrl } from '$lib/seo';
import { chigasakiSitemapEntries } from './entries';
import { renderSitemap } from './sitemap';

export const prerender = true;

const sitemapEntries = [
  { path: pageSeo.home.path, changefreq: 'weekly', priority: '1.0' },
  { path: pageSeo.services.path, changefreq: 'weekly', priority: '0.8' },
  { path: pageSeo.products.path, changefreq: 'weekly', priority: '0.8' },
  ...chigasakiSitemapEntries,
  { path: pageSeo.articles.path, changefreq: 'weekly', priority: '0.7' },
  { path: pageSeo.news.path, changefreq: 'weekly', priority: '0.7' },
  { path: pageSeo.instagram.path, changefreq: 'monthly', priority: '0.7' },
  { path: pageSeo.profile.path, changefreq: 'monthly', priority: '0.6' },
  { path: '/profile/academy-fes-2026/', changefreq: 'weekly', priority: '0.6' },
  { path: pageSeo.recruit.path, changefreq: 'weekly', priority: '0.7' },
  { path: pageSeo.macclipy.path, changefreq: 'weekly', priority: '0.8' },
  { path: pageSeo.macclipyPrivacy.path, changefreq: 'monthly', priority: '0.4' },
  { path: pageSeo.safeqr.path, changefreq: 'monthly', priority: '0.5' },
  { path: pageSeo.safeqrPrivacy.path, changefreq: 'monthly', priority: '0.4' },
  { path: pageSeo.contact.path, changefreq: 'monthly', priority: '0.7' },
] as const;

export function GET() {
  const entries = [
    ...sitemapEntries,
    ...getPublishedArticles().map((article) => ({
      path: `/articles/${article.slug}/`,
      changefreq: 'monthly',
      priority: '0.6',
    })),
    ...getPublishedNewsItems().map((item) => ({
      path: `/news/${item.slug}/`,
      changefreq: 'monthly',
      priority: '0.6',
    })),
  ];

  const body = renderSitemap(entries, buildAbsoluteUrl);

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600',
    },
  });
}
