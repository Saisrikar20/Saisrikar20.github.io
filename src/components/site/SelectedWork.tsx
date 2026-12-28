'use client';

import React, { useState } from 'react';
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
  const props = { size: 18, strokeWidth: 1.75, 'aria-hidden': true as const };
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

/** Editorial bento-ledger hybrid + expandable repository archive. */
export function SelectedWork({ projects }: { projects: WorkItem[] }) {
  const [moreOpen, setMoreOpen] = useState(false);

  const featured = projects.filter((p) => p.featured);
  const tier1 = featured.slice(0, 2);
  const tier2 = featured.slice(2);
  const more = projects.filter((p) => !p.featured);

  return (
    <div className="work-merged">
      {tier1.length > 0 && (
        <div className="work-bento">
          {tier1.map((p, i) => {
            const visibleTech = p.techStack.slice(0, 4);
            const extraCount = p.techStack.length - visibleTech.length;

            return (
              <article
                key={p.slug}
                className="surface-card work-bento-card"
                data-reveal=""
                style={{ '--d': `${i * 65}ms` } as React.CSSProperties}
              >
                <div className="work-bento-head">
                  <div className="work-bento-identity">
                    <span className="work-bento-icon">
                      <ProjectIcon slug={p.slug} />
                    </span>
                    <div className="work-bento-titles">
                      <h3>{p.title}</h3>
                      {p.tagline && <p className="work-bento-tagline">{p.tagline}</p>}
                    </div>
                  </div>
                  <span className="work-bento-num">{String(i + 1).padStart(2, '0')}</span>
                </div>

                <p className="work-bento-desc">{p.description}</p>

                <div className="work-bento-foot">
                  <div className="work-pills">
                    {visibleTech.map((tech) => (
                      <span key={tech} className="work-pill">
                        {tech}
                      </span>
                    ))}
                    {extraCount > 0 && (
                      <span className="work-pill work-pill-more">+{extraCount}</span>
                    )}
                  </div>

                  <div className="work-bento-actions">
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

      {tier2.length > 0 && (
        <ol className="work-tier2" start={tier1.length + 1}>
          {tier2.map((p, i) => {
            const index = tier1.length + i + 1;
            const visibleTech = p.techStack.slice(0, 4);
            const extraCount = p.techStack.length - visibleTech.length;

            return (
              <li
                key={p.slug}
                className="work-tier2-row"
                data-reveal=""
                style={{ '--d': `${(index - 1) * 55}ms` } as React.CSSProperties}
              >
                <span className="work-tier2-num">{String(index).padStart(2, '0')}</span>

                <div className="work-tier2-main">
                  <div className="work-tier2-head">
                    <div className="work-tier2-title-wrap">
                      <span className="work-tier2-icon">
                        <ProjectIcon slug={p.slug} />
                      </span>
                      <div className="work-tier2-titles">
                        <h3>{p.title}</h3>
                        {p.tagline && <p className="work-tier2-tagline">{p.tagline}</p>}
                      </div>
                    </div>

                    <div className="work-row-actions work-tier2-actions">
                      {p.liveUrl && (
                        <a href={p.liveUrl} target="_blank" rel="noopener noreferrer">
                          Live <ArrowUpRight />
                        </a>
                      )}
                      {p.sourceUrl && (
                        <a href={p.sourceUrl} target="_blank" rel="noopener noreferrer">
                          Source <ArrowUpRight />
                        </a>
                      )}
                      {!p.liveUrl && !p.sourceUrl && (
                        <span className="work-row-scope">{getScopeLabel(p.slug)}</span>
                      )}
                    </div>
                  </div>

                  <p className="work-tier2-desc">{p.description}</p>
                  <p className="work-stack-line">
                    {visibleTech.join(' · ')}
                    {extraCount > 0 ? ` · +${extraCount}` : ''}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {more.length > 0 && (
        <div className="work-more" data-reveal="">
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
                <article key={p.slug} className="work-more-row">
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
    </div>
  );
}
