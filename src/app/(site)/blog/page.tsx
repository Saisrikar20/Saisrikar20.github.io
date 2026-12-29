import React from 'react';
import type { Metadata } from 'next';
import { BlogShowcase, type BlogCardItem } from '@/components/blog/BlogShowcase';
import { NewsletterBox } from '@/components/blog/NewsletterBox';
import { getSettings, getSortedPosts } from '@/lib/keystatic';
import { newsletterEnabled } from '@/lib/newsletter';
import { formatDate, readingTime } from '@/lib/notes';
import { NOTE_CATEGORIES, openGraph } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Blog',
  description: 'Notes by Sai Srikar on machine learning, AI engineering, retrieval, data science and software.',
  alternates: { canonical: '/blog' },
  openGraph: openGraph({ url: '/blog', title: 'Blog' }),
};

export default async function NotesPage() {
  const [settings, posts] = await Promise.all([getSettings(), getSortedPosts()]);
  const times = await Promise.all(posts.map((p) => readingTime(p.slug)));

  const serialized: BlogCardItem[] = posts.map((p, i) => ({
    slug: p.slug,
    title: p.entry.title,
    summary: p.entry.summary,
    publishedAt: p.entry.publishedAt ?? null,
    formattedDate: p.entry.publishedAt ? formatDate(p.entry.publishedAt) : null,
    category: p.entry.category,
    categoryLabel: NOTE_CATEGORIES[p.entry.category] ?? p.entry.category,
    tags: [...(p.entry.tags ?? [])],
    minutes: times[i],
    coverImage: p.entry.coverImage ?? null,
  }));

  return (
    <div className="wrap blog-page">
      <BlogShowcase posts={serialized} githubUrl={settings.githubUrl} />
      {newsletterEnabled && <NewsletterBox />}
    </div>
  );
}
