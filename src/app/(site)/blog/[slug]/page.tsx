import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getPostBySlug, getSettings, getSortedPosts } from '@/lib/keystatic';
import { formatDate, readingTime } from '@/lib/notes';
import { newsletterEnabled } from '@/lib/newsletter';
import { NOTE_CATEGORIES, OG_IMAGE, SITE_NAME, SITE_URL } from '@/lib/site';
import { ArticleContent } from '@/components/blog/ArticleContent';
import { NewsletterBox } from '@/components/blog/NewsletterBox';
import { JsonLd } from '@/components/site/JsonLd';
import { ArrowUpRight } from '@/components/site/icons';

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getSortedPosts()).map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return {};
  const images = post.coverImage ? [post.coverImage] : [OG_IMAGE];
  return {
    title: post.title,
    description: post.summary,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.summary,
      publishedTime: post.publishedAt ?? undefined,
      authors: [SITE_NAME],
      url: `/blog/${slug}`,
      images,
    },
    twitter: { card: 'summary_large_image', title: post.title, description: post.summary, images },
  };
}

export default async function NotePage({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const [content, minutes, settings] = await Promise.all([post.content(), readingTime(slug), getSettings()]);

  return (
    <article className="wrap page note">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.summary,
          datePublished: post.publishedAt ?? undefined,
          url: `${SITE_URL}/blog/${slug}`,
          author: { '@type': 'Person', '@id': `${SITE_URL}/#person`, name: SITE_NAME, url: SITE_URL },
        }}
      />
      <header>
        <Link href="/blog" className="back">
          All notes
        </Link>
        <h1>{post.title}</h1>
        <p className="note-summary">{post.summary}</p>
        <p className="note-meta">
          {post.publishedAt && <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>}
          <span>{NOTE_CATEGORIES[post.category] ?? post.category}</span>
          <span>{minutes} min read</span>
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element -- cover URLs are free-form CMS input */}
        {post.coverImage && <img src={post.coverImage} alt="" className="note-cover" />}
      </header>

      <ArticleContent contentNode={content.node} />

      <footer className="note-foot">
        <p>
          Written by Sai Srikar, an AI &amp; Data Science undergraduate in Chennai.{' '}
          <Link href="/#contact">Get in touch</Link>
        </p>
        <a href={settings.githubUrl} target="_blank" rel="noopener noreferrer">
          GitHub <ArrowUpRight />
        </a>
        <a href={settings.linkedinUrl} target="_blank" rel="noopener noreferrer">
          LinkedIn <ArrowUpRight />
        </a>
      </footer>
      {newsletterEnabled && <NewsletterBox />}
    </article>
  );
}
