import type { MetadataRoute } from 'next';
import { getSortedPosts } from '@/lib/keystatic';
import { SITE_URL } from '@/lib/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getSortedPosts();
  return [
    { url: SITE_URL, priority: 1 },
    { url: `${SITE_URL}/blog`, priority: 0.6 },
    ...posts.map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: p.entry.publishedAt ?? undefined, priority: 0.6 })),
  ];
}
