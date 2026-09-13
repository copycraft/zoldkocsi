import { getCollection, type CollectionEntry } from 'astro:content';
import { entryUrl, type CategoryKey } from './taxonomy';

export type FeedItem = {
  id: string;
  url: string;
  title: string;
  lead: string;
  category: CategoryKey;
  publishedAt: Date;
  readingMinutes: number;
  author: string;
  hero: { src: ImageMetadata; alt: string; credit?: string };
  featured: boolean;
  tags: string[];
  kind: 'test' | 'article';
};

const isPublished = ({ data }: { data: { draft: boolean; publishedAt: Date } }) =>
  !data.draft && data.publishedAt <= new Date();

const toFeedItem = (
  e: CollectionEntry<'tests'> | CollectionEntry<'articles'>,
  kind: 'test' | 'article',
): FeedItem => ({
  id: e.id,
  url: entryUrl(e.data.category as CategoryKey, e.id),
  title: e.data.title,
  lead: e.data.lead,
  category: e.data.category as CategoryKey,
  publishedAt: e.data.publishedAt,
  readingMinutes: e.data.readingMinutes,
  author: e.data.author,
  hero: e.data.hero,
  featured: e.data.featured,
  tags: e.data.tags,
  kind,
});

const byNewest = (a: FeedItem, b: FeedItem) =>
  b.publishedAt.getTime() - a.publishedAt.getTime();

/** Every published entry across both collections, newest first. */
export async function getFeed(): Promise<FeedItem[]> {
  const [tests, articles] = await Promise.all([
    getCollection('tests', isPublished),
    getCollection('articles', isPublished),
  ]);
  return [
    ...tests.map((e) => toFeedItem(e, 'test')),
    ...articles.map((e) => toFeedItem(e, 'article')),
  ].sort(byNewest);
}

export async function getPublishedTests() {
  return (await getCollection('tests', isPublished)).sort(
    (a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime(),
  );
}

export async function getPublishedArticles() {
  return (await getCollection('articles', isPublished)).sort(
    (a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime(),
  );
}

/** Feed items in one category, newest first. */
export async function getByCategory(
  feed: FeedItem[],
  category: CategoryKey,
  limit?: number,
) {
  const items = feed.filter((i) => i.category === category);
  return limit ? items.slice(0, limit) : items;
}

/**
 * The homepage's top section. Editors pick what belongs there with the
 * "Kiemelt" checkbox; if they have not picked enough (or any), the newest
 * articles fill the remaining slots, so the section is never half-empty.
 */
export function getFeatured(feed: FeedItem[], count = 5) {
  const picked = feed.filter((i) => i.featured);
  const filler = feed.filter((i) => !i.featured);
  return [...picked, ...filler].slice(0, count);
}
