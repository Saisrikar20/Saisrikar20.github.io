'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Braces,
  ClipboardCheck,
  FileText,
  FlaskConical,
  Gauge,
  GraduationCap,
  MailCheck,
  Mic,
  Network,
  Sigma,
  TrendingUp,
} from 'lucide-react';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import { TechLogo } from '@/components/ui/TechLogos';
import { ArrowUpRight, Plus } from './icons';
import './SelectedWork.css';

export type WorkItem = {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  techStack: readonly string[];
  liveUrl: string | null;
  sourceUrl: string | null;
  featured: boolean;
};

/** Distinct domain icon for every project without repeated fallback icons. */
function ProjectIcon({ slug }: { slug: string }) {
  const s = slug.toLowerCase();
  const props = { size: 17, strokeWidth: 1.75, 'aria-hidden': true as const };
  if (s.includes('docmind')) return <FileText {...props} />;
  if (s.includes('mailshield')) return <MailCheck {...props} />;
  if (s.includes('hackmentor')) return <ClipboardCheck {...props} />;
  if (s.includes('gamelap')) return <Gauge {...props} />;
  if (s.includes('devs')) return <GraduationCap {...props} />;
  if (s.includes('risonanza')) return <Mic {...props} />;
  if (s.includes('ml-projects')) return <FlaskConical {...props} />;
  if (s.includes('portscanner')) return <Network {...props} />;
  if (s.includes('neetcode')) return <Braces {...props} />;
  if (s.includes('tensortonic')) return <Sigma {...props} />;
  if (s.includes('optimization')) return <TrendingUp {...props} />;
  return <FileText {...props} />;
}

function getScopeLabel(slug: string) {
  return slug.includes('hackmentor') ? 'DEVS REC' : 'Offline local';
}

function getPipelineSteps(p: WorkItem): string[] {
  const s = p.slug.toLowerCase();
  if (s.includes('docmind')) return ['Docling', 'ChromaDB', 'Local LLM'];
  if (s.includes('mailshield')) return ['Phi-3', 'Mistral', 'RAG'];
  if (s.includes('hackmentor')) return ['File Check', 'Guardrail', 'Schema'];
  if (s.includes('gamelap')) return ['NVML', 'Rust', 'Overlay'];
  if (s.includes('devs')) return ['5 Tracks', 'Checklists', 'Browser'];
  if (s.includes('risonanza')) return ['Librosa', '125 Feat', '8 Emotions'];
  return p.techStack.slice(0, 3) as string[];
}

/** Unified 3x2 blur-glossy Selected Work grid + expandable 3-column SpotlightCard archive with scroll sync. */
export function SelectedWork({ projects }: { projects: WorkItem[] }) {
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileAllFeatured, setMobileAllFeatured] = useState(false);
  const [cursorCard, setCursorCard] = useState<{ slug: string; x: number; y: number } | null>(null);
  const [canHover, setCanHover] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 761px) and (prefers-reduced-motion: no-preference)');
    const sync = () => {
      setCanHover(mq.matches);
      if (!mq.matches) setCursorCard(null);
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const toggleMore = () => {
    const next = !moreOpen;
    setMoreOpen(next);
    window.dispatchEvent(
      new CustomEvent('work-more-toggle', {
        detail: { expanded: next, el: moreRef.current },
      }),
    );
  };

  const featured = projects.filter((p) => p.featured);
  const more = projects.filter((p) => !p.featured);

  return (
    <div className="work-merged">
      {featured.length > 0 && (
        <>
          <div className="work-grid" data-mobile-expanded={mobileAllFeatured}>
            {featured.map((p, i) => {
            const visibleTech = p.techStack.slice(0, 5);
            const extraCount = p.techStack.length - visibleTech.length;
            const activeCursor = canHover && cursorCard?.slug === p.slug;
            const steps = getPipelineSteps(p);

            return (
              <article
                key={p.slug}
                className="surface-card work-tile"
                data-reveal=""
                style={{ '--d': `${i * 55}ms` } as React.CSSProperties}
                onPointerMove={(e) => {
                  if (!canHover || e.pointerType !== 'mouse' || window.innerWidth <= 760) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  setCursorCard({
                    slug: p.slug,
                    x: e.clientX - rect.left,
                    y: e.clientY - rect.top,
                  });
                }}
                onPointerLeave={() => setCursorCard((cur) => (cur?.slug === p.slug ? null : cur))}
              >
                {activeCursor && cursorCard && (
                  <span
                    className="work-cursor-pill"
                    aria-hidden="true"
                    style={{
                      transform: `translate3d(${cursorCard.x + 14}px, ${cursorCard.y - 18}px, 0)`,
                    }}
                  >
                    {p.sourceUrl || p.liveUrl ? 'VIEW ↗' : getScopeLabel(p.slug).toUpperCase()}
                  </span>
                )}

                <div className="work-tile-top">
                  <div className="work-tile-kicker">
                    <span className="work-tile-num">{String(i + 1).padStart(2, '0')}</span>
                    <span className="work-tile-slash" aria-hidden="true">/</span>
                    <span className="work-tile-cat">{p.tagline || 'Featured build'}</span>
                  </div>
                  <span className="work-tile-icon">
                    <ProjectIcon slug={p.slug} />
                  </span>
                </div>

                <div className="work-tile-main">
                  <h3>{p.title}</h3>
                  <p className="work-tile-desc">{p.description}</p>
                </div>

                <div className="work-pipeline" aria-label="Architecture flow">
                  {steps.map((node, idx) => (
                    <React.Fragment key={node}>
                      {idx > 0 && <span className="work-pipeline-arrow" aria-hidden="true">-&gt;</span>}
                      <span className="work-pipeline-node" data-last={idx === steps.length - 1 ? 'true' : undefined}>
                        {node}
                      </span>
                    </React.Fragment>
                  ))}
                </div>

                <div className="work-tile-foot">
                  <div className="work-pills" aria-label="Tech stack">
                    {visibleTech.map((tech) => (
                      <span
                        key={tech}
                        className="work-logo-pill"
                        data-tip={tech}
                        title={tech}
                        aria-label={tech}
                      >
                        <TechLogo name={tech} size={15} />
                      </span>
                    ))}
                    {extraCount > 0 && (
                      <span className="work-pill work-pill-more" title={`${extraCount} more technologies`}>
                        +{extraCount}
                      </span>
                    )}
                  </div>

                  <div className="work-tile-actions">
                    {p.liveUrl && (
                      <a
                        href={p.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="work-action-pill"
                      >
                        Live <ArrowUpRight />
                      </a>
                    )}
                    {p.sourceUrl && (
                      <a
                        href={p.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="work-action-pill"
                      >
                        Source <ArrowUpRight />
                      </a>
                    )}
                    {!p.liveUrl && !p.sourceUrl && (
                      <span className="work-row-scope">{getScopeLabel(p.slug)}</span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
          </div>
          {featured.length > 2 && (
            <button
              type="button"
              className="work-mobile-expand"
              aria-expanded={mobileAllFeatured}
              onClick={() => setMobileAllFeatured((v) => !v)}
            >
              <span className="work-mobile-label-desktop">
                {mobileAllFeatured
                  ? 'Show top projects'
                  : `Show all ${featured.length} featured (+${featured.length - 2})`}
              </span>
            </button>
          )}
        </>
      )}

      {more.length > 0 && (
        <div ref={moreRef} className="work-more work-glossy-bar" data-reveal="">
          <button
            type="button"
            className="work-more-trigger"
            aria-expanded={moreOpen}
            aria-controls="more-projects-panel"
            onClick={toggleMore}
          >
            <span>
              More projects &amp; repositories <span className="muted">({more.length})</span>
            </span>
            <span className="work-more-icon" data-open={moreOpen}>
              <Plus />
            </span>
          </button>

          <div id="more-projects-panel" className="work-more-panel" data-open={moreOpen} aria-hidden={!moreOpen}>
            <div className="work-more-inner">
              <div className="work-more-grid">
                {more.map((p, idx) => (
                  <SpotlightCard key={p.slug} as="article" className="work-more-card">
                    <div className="work-tile-top">
                      <div className="work-tile-kicker">
                        <span className="work-tile-num">{String(featured.length + idx + 1).padStart(2, '0')}</span>
                        <span className="work-tile-slash" aria-hidden="true">/</span>
                        <span className="work-tile-cat">{p.tagline || 'Repository'}</span>
                      </div>
                      <span className="work-tile-icon">
                        <ProjectIcon slug={p.slug} />
                      </span>
                    </div>

                    <div className="work-tile-main">
                      <h3>{p.title}</h3>
                      <p className="work-more-desc">{p.description}</p>
                    </div>

                    <div className="work-tile-foot">
                      <div className="work-pills" aria-label="Tech stack">
                        {p.techStack.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="work-logo-pill"
                            data-tip={tech}
                            title={tech}
                            aria-label={tech}
                          >
                            <TechLogo name={tech} size={14} />
                          </span>
                        ))}
                      </div>

                      <div className="work-tile-actions">
                        {p.liveUrl && (
                          <a
                            href={p.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="work-action-pill"
                            tabIndex={moreOpen ? undefined : -1}
                          >
                            Live <ArrowUpRight />
                          </a>
                        )}
                        {p.sourceUrl && (
                          <a
                            href={p.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="work-action-pill"
                            tabIndex={moreOpen ? undefined : -1}
                          >
                            Source <ArrowUpRight />
                          </a>
                        )}
                      </div>
                    </div>
                  </SpotlightCard>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
