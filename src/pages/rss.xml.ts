import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getFeed } from '../lib/content';
import { CATEGORIES } from '../lib/taxonomy';

export const GET: APIRoute = async (context) => {
  const feed = await getFeed();
  return rss({
    title: 'Zöldkocsi',
    description:
      'Független magyar elektromosautó-magazin. Valós fogyasztás, töltési idő, hatótáv.',
    site: context.site!,
    customData: '<language>hu-hu</language>',
    items: feed.map((item) => ({
      title: item.title,
      description: item.lead,
      pubDate: item.publishedAt,
      link: item.url,
      author: item.author,
      categories: [CATEGORIES[item.category].label, ...item.tags],
    })),
  });
};
