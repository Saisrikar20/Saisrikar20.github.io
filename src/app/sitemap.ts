import type { MetadataRoute } from 'next';
import { getProjects, getSortedPosts } from '@/lib/keystatic';
import { SITE_URL } from '@/lib/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, posts] = await Promise.all([getProjects(), getSortedPosts()]);
  return [
    { url: SITE_URL, priority: 1 },
    ...projects.map((p) => ({ url: `${SITE_URL}/projects/${p.slug}`, priority: 0.8 })),
    { url: `${SITE_URL}/blog`, priority: 0.6 },
    ...posts.map((p) => ({
      url: `${SITE_URL}/blog/${p.slug}`,
      lastModified: p.entry.publishedAt ?? undefined,
      priority: 0.6,
    })),
    { url: `${SITE_URL}/resume`, priority: 0.5 },
  ];
}
