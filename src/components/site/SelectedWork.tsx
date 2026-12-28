'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Brain,
  Code2,
  FileText,
  Gauge,
  GraduationCap,
  Mic,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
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

function ProjectIcon({ slug }: { slug: string }) {
  const s = slug.toLowerCase();
  const props = { size: 17, strokeWidth: 1.75, 'aria-hidden': true as const };
  if (s.includes('docmind') || s.includes('rag')) return <FileText {...props} />;
  if (s.includes('mailshield') || s.includes('shield') || s.includes('port')) return <ShieldCheck {...props} />;
  if (s.includes('hackmentor')) return <ShieldAlert {...props} />;
  if (s.includes('gamelap')) return <Gauge {...props} />;
  if (s.includes('devs') || s.includes('p2p')) return <GraduationCap {...props} />;
  if (s.includes('risonanza') || s.includes('voice')) return <Mic {...props} />;
  if (s.includes('ml')) return <Brain {...props} />;
  return <Code2 {...props} />;
}

function getScopeLabel(slug: string) {
  return slug.includes('hackmentor') ? 'DEVS REC' : 'Offline local';
}

function getPipelineSteps(p: WorkItem): string[] {
  const s = p.slug.toLowerCase();
  if (s.includes('docmind')) return ['Docling', 'ChromaDB', 'Local LLM'];
  if (s.includes('mailshield')) return ['Phi-3', 'Mistral', 'RAG'];
  if (s.includes('hackmentor')) return ['File Check', 'Scan', 'Schema'];
  if (s.includes('gamelap')) return ['NVML', 'Rust', 'Overlay'];
  if (s.includes('devs')) return ['5 Tracks', 'Checklists', 'Browser'];
  if (s.includes('risonanza')) return ['Librosa', '125 Feat', '8 Emotions'];
  return p.techStack.slice(0, 3) as string[];
}

/** Unified 3x2 blur-glossy Selected Work grid with cursor spotlight, pipeline nodes, and collapsible archive. */
export function SelectedWork({ projects }: { projects: WorkItem[] }) {
  const [moreOpen, setMoreOpen] = useState(false);
  const [cursorCard, setCursorCard] = useState<{ slug: string; x: number; y: number } | null>(null);
  const [hoveredRow, setHoveredRow] = useState<{ item: WorkItem; x: number; y: number } | null>(null);
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setCanHover(fine && !reduced);
  }, []);

  const featured = projects.filter((p) => p.featured);
  const more = projects.filter((p) => !p.featured);

  const clampPreviewPos = (cx: number, cy: number) => {
    if (typeof window === 'undefined') return { left: cx + 22, top: cy - 32 };
    return {
      left: Math.min(Math.max(16, cx + 24), window.innerWidth - 376),
      top: Math.min(Math.max(16, cy - 48), window.innerHeight - 256),
    };
  };

  return (
    <div className="work-merged">
      {featured.length > 0 && (
        <div className="work-grid">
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
                  if (!canHover) return;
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
      )}

      {more.length > 0 && (
        <div className="work-more work-glossy-bar" data-reveal="">
          <button
            type="button"
            className="work-more-trigger"
            aria-expanded={moreOpen}
            aria-controls="more-projects-panel"
            onClick={() => setMoreOpen((v) => !v)}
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
              {more.map((p) => (
                <article
                  key={p.slug}
                  className="work-more-row"
                  onPointerEnter={(e) => {
                    if (!canHover) return;
                    setHoveredRow({ item: p, x: e.clientX, y: e.clientY });
                  }}
                  onPointerMove={(e) => {
                    if (!canHover) return;
                    setHoveredRow({ item: p, x: e.clientX, y: e.clientY });
                  }}
                  onPointerLeave={() =>
                    setHoveredRow((cur) => (cur?.item.slug === p.slug ? null : cur))
                  }
                >
                  <div className="work-more-head">
                    <span className="work-row-icon">
                      <ProjectIcon slug={p.slug} />
                    </span>
                    <div>
                      <h3>{p.title}</h3>
                      {p.tagline && <p className="muted">{p.tagline}</p>}
                    </div>
                  </div>
                  <div className="work-more-body">
                    <p>{p.description}</p>
                    <p className="work-stack-line">{p.techStack.join(' · ')}</p>
                  </div>
                  <div className="work-row-actions">
                    {p.liveUrl && (
                      <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" tabIndex={moreOpen ? undefined : -1}>
                        Live <ArrowUpRight />
                      </a>
                    )}
                    {p.sourceUrl && (
                      <a href={p.sourceUrl} target="_blank" rel="noopener noreferrer" tabIndex={moreOpen ? undefined : -1}>
                        Source <ArrowUpRight />
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      )}

      {canHover &&
        hoveredRow &&
        typeof document !== 'undefined' &&
        createPortal(
          <aside
            className="work-hover-preview"
            aria-hidden="true"
            style={clampPreviewPos(hoveredRow.x, hoveredRow.y)}
          >
            <div className="work-hover-preview-head">
              <span className="work-tile-icon">
                <ProjectIcon slug={hoveredRow.item.slug} />
              </span>
              <div>
                <strong>{hoveredRow.item.title}</strong>
                {hoveredRow.item.tagline && <span>{hoveredRow.item.tagline}</span>}
              </div>
            </div>
            <p className="work-hover-preview-desc">{hoveredRow.item.description}</p>
            <div className="work-pills">
              {hoveredRow.item.techStack.map((tech) => (
                <span key={tech} className="work-pill">
                  {tech}
                </span>
              ))}
            </div>
          </aside>,
          document.body,
        )}
    </div>
  );
}
