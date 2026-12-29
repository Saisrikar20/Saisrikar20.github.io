import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Clock, Tag } from 'lucide-react';
import { getPostBySlug, getSettings, getSortedPosts } from '@/lib/keystatic';
import { extractHeadings, formatDate, readingTime } from '@/lib/notes';
import { newsletterEnabled } from '@/lib/newsletter';
import { NOTE_CATEGORIES, OG_IMAGE, SITE_NAME, SITE_URL } from '@/lib/site';
import { ArticleContent } from '@/components/blog/ArticleContent';
import { NewsletterBox } from '@/components/blog/NewsletterBox';
import { BlurText } from '@/components/ui/BlurText';
import { DecryptedText } from '@/components/ui/DecryptedText';
import { Magnet } from '@/components/ui/Magnet';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import { JsonLd } from '@/components/site/JsonLd';
import { ArrowUpRight } from '@/components/site/icons';
import '@/components/blog/BlogShowcase.css';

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
  const headings = extractHeadings(content.node);
  const tags = [...(post.tags ?? [])];
  const categoryLabel = NOTE_CATEGORIES[post.category] ?? post.category;

  return (
    <article className="wrap article-wrap">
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

      <div className="article-layout" data-has-toc={headings.length > 0}>
        <div className="article-main">
          <Magnet padding={28} magnetStrength={5}>
            <Link href="/blog" className="article-back">
              <ArrowLeft size={14} strokeWidth={1.8} aria-hidden="true" />
              <span>All posts</span>
            </Link>
          </Magnet>

          <header className="article-header">
            <div className="blog-lead-meta">
              <span className="blog-issue-badge">
                <DecryptedText text={categoryLabel.toUpperCase()} speed={26} maxIterations={9} />
              </span>
              {post.publishedAt && (
                <time dateTime={post.publishedAt} className="blog-meta-item">
                  {formatDate(post.publishedAt)}
                </time>
              )}
              <span className="blog-meta-item">
                <Clock size={12} strokeWidth={1.8} aria-hidden="true" />
                {minutes} min read
              </span>
            </div>

            <BlurText text={post.title} as="h1" className="article-title" delay={36} />
            <p className="article-summary">{post.summary}</p>

            {tags.length > 0 && (
              <div className="blog-tag-row" aria-label="Article tags">
                {tags.map((t) => (
                  <span key={t} className="blog-tag-pill">
                    <Tag size={11} strokeWidth={1.75} aria-hidden="true" />
                    <span>{t}</span>
                  </span>
                ))}
              </div>
            )}

            {/* eslint-disable-next-line @next/next/no-img-element -- cover URLs are free-form CMS input */}
            {post.coverImage && <img src={post.coverImage} alt="" className="note-cover" />}
          </header>

          <ArticleContent contentNode={content.node} />

          <SpotlightCard as="footer" className="article-author-card">
            <p>
              Written by <strong style={{ color: 'var(--text)' }}>Sai Srikar</strong> — AI &amp; Data Science undergraduate in Chennai.{' '}
              <Link href="/#contact" style={{ color: 'var(--accent-text)', textDecoration: 'underline', textUnderlineOffset: '0.2em' }}>
                Get in touch
              </Link>
            </p>
            <div className="article-author-links">
              <a href={settings.githubUrl} target="_blank" rel="noopener noreferrer" className="blog-tag-pill">
                <span>GitHub</span>
                <ArrowUpRight />
              </a>
              <a href={settings.linkedinUrl} target="_blank" rel="noopener noreferrer" className="blog-tag-pill">
                <span>LinkedIn</span>
                <ArrowUpRight />
              </a>
            </div>
          </SpotlightCard>

          {newsletterEnabled && <NewsletterBox />}
        </div>

        {headings.length > 0 && (
          <aside className="article-toc" aria-label="Post outline">
            <span className="article-toc-title">On this page</span>
            <ul>
              {headings.map((h) => (
                <li key={h.id}>
                  <a href={`#${h.id}`}>{h.text}</a>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>
    </article>
  );
}
