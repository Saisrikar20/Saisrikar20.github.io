'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Clock, Search, Sparkles, Tag } from 'lucide-react';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import { AnimatedList } from '@/components/ui/AnimatedList';
import { Magnet } from '@/components/ui/Magnet';
import { DecryptedText } from '@/components/ui/DecryptedText';
import { BlurText } from '@/components/ui/BlurText';
import StrokeText from '@/components/site/StrokeText';
import { ArrowUpRight } from '@/components/site/icons';
import './BlogShowcase.css';

export type BlogCardItem = {
  slug: string;
  title: string;
  summary: string;
  publishedAt: string | null;
  formattedDate: string | null;
  category: string;
  categoryLabel: string;
  tags: string[];
  minutes: number;
  coverImage: string | null;
};

/** Schematic mini comparison graphic rendered for bio-AI / engineering lead spread when no cover image is set. */
function EditorialVisual({ item }: { item: BlogCardItem }) {
  if (item.coverImage) {
    return (
      <div className="blog-lead-cover">
        {/* eslint-disable-next-line @next/next/no-img-element -- free-form CMS cover URLs */}
        <img src={item.coverImage} alt="" />
      </div>
    );
  }

  return (
    <div className="blog-schematic" aria-hidden="true">
      <div className="blog-schematic-grid" />
      <div className="blog-schematic-top">
        <span className="blog-schematic-badge">SIGNAL MAP</span>
        <span className="blog-schematic-stat">1,048,576 bp</span>
      </div>

      <div className="blog-schematic-bars">
        <div className="blog-bar-row">
          <div className="blog-bar-head">
            <span>Carbon-X</span>
            <span>14.8B · 50k bp</span>
          </div>
          <div className="blog-bar-track">
            <span className="blog-bar-fill blog-bar-fill-muted" style={{ width: '28%' }} />
          </div>
        </div>

        <div className="blog-bar-row">
          <div className="blog-bar-head">
            <span>AlphaGenome 2</span>
            <span>11-block · 1Mb window</span>
          </div>
          <div className="blog-bar-track">
            <span className="blog-bar-fill blog-bar-fill-accent" style={{ width: '92%' }} />
          </div>
        </div>
      </div>

      <div className="blog-schematic-metrics">
        <div>
          <strong>15</strong>
          <span>Modality heads</span>
        </div>
        <div>
          <strong>911</strong>
          <span>TF profiles</span>
        </div>
        <div>
          <strong>28</strong>
          <span>Immune cell types</span>
        </div>
      </div>
    </div>
  );
}

/** Awwwards editorial blog index powered by ReactBits StrokeText, BlurText, DecryptedText, SpotlightCard, Magnet & AnimatedList. */
export function BlogShowcase({
  posts,
  githubUrl,
}: {
  posts: BlogCardItem[];
  githubUrl: string;
}) {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeTag, setActiveTag] = useState('All');
  const [cursorSlug, setCursorSlug] = useState<{ slug: string; x: number; y: number } | null>(null);

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    posts.forEach((p) => map.set(p.category, p.categoryLabel));
    return ['All', ...Array.from(map.entries()).map(([k, label]) => ({ key: k, label }))];
  }, [posts]);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    posts.forEach((p) => p.tags.forEach((t) => set.add(t)));
    return ['All', ...Array.from(set)];
  }, [posts]);

  const totalMinutes = useMemo(() => posts.reduce((acc, p) => acc + p.minutes, 0), [posts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      if (activeCategory !== 'All' && p.category !== activeCategory) return false;
      if (activeTag !== 'All' && !p.tags.includes(activeTag)) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [activeCategory, activeTag, posts, query]);

  const lead = filtered[0];
  const rest = filtered.slice(1);

  return (
    <div className="blog-shell">
      {/* Awwwards Masthead */}
      <header className="blog-hero">
        <div className="blog-hero-left">
          <div className="blog-eyebrow">
            <span className="blog-eyebrow-dot" aria-hidden="true" />
            <DecryptedText text="FIELD NOTES · JOURNAL ARCHIVE" speed={24} maxIterations={11} />
          </div>

          <h1 className="blog-masthead">
            <span>Engineering </span>
            <span className="accent blog-stroke-accent">
              <StrokeText
                text="journal."
                strokeColor="var(--accent)"
                fillColor="var(--accent)"
                strokeWidth={1.35}
                drawDuration={1.05}
                fillDelay={0.08}
                stagger={0.04}
                letterSpacing={-3.5}
                hoverRedraw
              />
            </span>
          </h1>

          <BlurText
            text="Machine learning, AI engineering, genomics, retrieval, and systems — written while I work things out."
            className="blog-subtitle"
            delay={34}
          />
        </div>

        <SpotlightCard className="blog-stats-card">
          <div className="blog-stats-head">
            <DecryptedText text="INDEX TELEMETRY" speed={26} maxIterations={10} />
            <Sparkles size={14} strokeWidth={1.8} aria-hidden="true" />
          </div>
          <dl className="blog-stats-grid">
            <div>
              <dt>Published</dt>
              <dd>{String(posts.length).padStart(2, '0')}</dd>
            </div>
            <div>
              <dt>Total Read</dt>
              <dd>{totalMinutes} min</dd>
            </div>
            <div>
              <dt>Topics</dt>
              <dd>{Math.max(allTags.length - 1, 1)}</dd>
            </div>
          </dl>
          <div className="blog-stats-links">
            <a href={githubUrl} target="_blank" rel="noopener noreferrer" className="blog-stat-link">
              <span>GitHub code</span>
              <ArrowUpRight />
            </a>
            <Link href="/llms.txt" className="blog-stat-link">
              <span>/llms.txt</span>
              <ArrowUpRight />
            </Link>
          </div>
        </SpotlightCard>
      </header>

      {/* Search & Filter Toolbar */}
      <div className="blog-toolbar">
        <label className="blog-search">
          <Search size={15} strokeWidth={1.8} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search posts by topic, model, or tag..."
            aria-label="Search blog posts"
          />
        </label>

        {categories.length > 2 && (
          <div className="blog-chips" role="group" aria-label="Filter by category">
            {categories.map((cat) => {
              const key = typeof cat === 'string' ? cat : cat.key;
              const label = typeof cat === 'string' ? cat : cat.label;
              return (
                <button
                  key={key}
                  type="button"
                  className="blog-chip"
                  aria-pressed={activeCategory === key}
                  onClick={() => setActiveCategory(key)}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}

        <div className="blog-chips" role="group" aria-label="Filter by tag">
          {allTags.map((t) => (
            <button
              key={t}
              type="button"
              className="blog-chip"
              aria-pressed={activeTag === t}
              onClick={() => setActiveTag(t)}
            >
              {t === 'All' ? 'All tags' : `#${t}`}
            </button>
          ))}
        </div>
      </div>

      {/* Posts Feed */}
      {filtered.length === 0 ? (
        <SpotlightCard className="blog-empty">
          <BookOpen size={20} strokeWidth={1.7} aria-hidden="true" />
          <div>
            <h3>No posts match &ldquo;{query || activeTag}&rdquo;</h3>
            <p>Reset filters to browse all {posts.length} published notes.</p>
          </div>
          <button
            type="button"
            className="blog-reset-btn"
            onClick={() => {
              setQuery('');
              setActiveCategory('All');
              setActiveTag('All');
            }}
          >
            Reset filters
          </button>
        </SpotlightCard>
      ) : (
        <>
          {/* Flagship Editorial Lead Spread */}
          {lead && (
            <SpotlightCard
              as="article"
              className="blog-lead-card"
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                setCursorSlug({
                  slug: lead.slug,
                  x: e.clientX - rect.left,
                  y: e.clientY - rect.top,
                });
              }}
              onMouseLeave={() => setCursorSlug(null)}
            >
              {cursorSlug?.slug === lead.slug && (
                <span
                  className="blog-cursor-pill"
                  aria-hidden="true"
                  style={{ transform: `translate3d(${cursorSlug.x + 14}px, ${cursorSlug.y - 18}px, 0)` }}
                >
                  READ POST ↗
                </span>
              )}

              <div className="blog-lead-copy">
                <div className="blog-lead-meta">
                  <span className="blog-issue-badge">ISSUE 01</span>
                  <span className="blog-meta-item">{lead.categoryLabel}</span>
                  {lead.formattedDate && (
                    <time dateTime={lead.publishedAt ?? undefined} className="blog-meta-item">
                      {lead.formattedDate}
                    </time>
                  )}
                  <span className="blog-meta-item">
                    <Clock size={12} strokeWidth={1.8} aria-hidden="true" />
                    {lead.minutes} min read
                  </span>
                </div>

                <h2>
                  <Link href={`/blog/${lead.slug}`}>{lead.title}</Link>
                </h2>

                <p className="blog-lead-summary">{lead.summary}</p>

                {lead.tags.length > 0 && (
                  <div className="blog-tag-row" aria-label="Post tags">
                    {lead.tags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        className="blog-tag-pill"
                        data-active={activeTag === tag}
                        onClick={() => setActiveTag((cur) => (cur === tag ? 'All' : tag))}
                      >
                        <Tag size={11} strokeWidth={1.75} aria-hidden="true" />
                        <span>{tag}</span>
                      </button>
                    ))}
                  </div>
                )}

                <div className="blog-lead-foot">
                  <Magnet padding={34} magnetStrength={5}>
                    <Link href={`/blog/${lead.slug}`} className="blog-read-cta">
                      <span>Read post</span>
                      <ArrowUpRight />
                    </Link>
                  </Magnet>
                </div>
              </div>

              <Link href={`/blog/${lead.slug}`} className="blog-lead-visual" aria-label={`Open ${lead.title}`}>
                <EditorialVisual item={lead} />
              </Link>
            </SpotlightCard>
          )}

          {/* Secondary / Remaining Posts Index */}
          {rest.length > 0 && (
            <AnimatedList className="blog-archive-list" showGradients={false}>
              {rest.map((post, idx) => (
                <SpotlightCard key={post.slug} as="article" className="blog-row-card">
                  <div className="blog-row-head">
                    <span className="blog-row-num">{String(idx + 2).padStart(2, '0')}</span>
                    <span className="blog-meta-item">{post.categoryLabel}</span>
                    {post.formattedDate && (
                      <time dateTime={post.publishedAt ?? undefined} className="blog-meta-item">
                        {post.formattedDate}
                      </time>
                    )}
                    <span className="blog-meta-item">{post.minutes} min read</span>
                  </div>

                  <h3>
                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                  </h3>

                  <p>{post.summary}</p>

                  <div className="blog-row-foot">
                    <div className="blog-tag-row">
                      {post.tags.slice(0, 4).map((tag) => (
                        <span key={tag} className="blog-tag-pill">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <Link href={`/blog/${post.slug}`} className="blog-row-link">
                      <span>Read</span>
                      <ArrowUpRight />
                    </Link>
                  </div>
                </SpotlightCard>
              ))}
            </AnimatedList>
          )}
        </>
      )}
    </div>
  );
}
