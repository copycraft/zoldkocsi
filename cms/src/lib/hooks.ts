import type { CollectionBeforeValidateHook } from 'payload';
import { slugify, readingMinutes } from './slug';

/** Fill the slug from the title once, then leave it alone — URLs must not churn. */
export const fillSlug: CollectionBeforeValidateHook = ({ data }) => {
  if (!data) return data;
  if (!data.slug && data.title) data.slug = slugify(data.title);
  if (data.slug) data.slug = slugify(data.slug);
  return data;
};

/** Reading time is derived, never typed by hand. */
export const fillReadingMinutes: CollectionBeforeValidateHook = ({ data }) => {
  if (!data) return data;
  if (typeof data.body === 'string') data.readingMinutes = readingMinutes(data.body);
  return data;
};
