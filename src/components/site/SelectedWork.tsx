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

/** Editorial hairline project ledger + expandable repository archive. */
export function SelectedWork({ projects }: { projects: WorkItem[] }) {
  const [moreOpen, setMoreOpen] = useState(false);

  const featured = projects.filter((p) => p.featured);
  const more = projects.filter((p) => !p.featured);

  return (
    <div className="work-merged">
      <ol className="work-ledger">
        {featured.map((p, i) => (
          <li
            key={p.slug}
            className="work-row"
            data-reveal=""
            style={{ '--d': `${i * 55}ms` } as React.CSSProperties}
          >
            <span className="work-row-num">{String(i + 1).padStart(2, '0')}</span>

            <div className="work-row-title">
              <span className="work-row-icon">
                <ProjectIcon slug={p.slug} />
              </span>
              <div>
                <h3>{p.title}</h3>
                {p.tagline && <p className="work-tagline">{p.tagline}</p>}
              </div>
            </div>

            <div className="work-row-body">
              <p className="work-desc">{p.description}</p>
              <p className="work-stack-line">{p.techStack.join(' · ')}</p>
            </div>

            <div className="work-row-actions">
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
                <span className="work-row-scope">
                  {p.slug.includes('hackmentor') ? 'DEVS REC' : 'Offline local'}
                </span>
              )}
            </div>
          </li>
        ))}
      </ol>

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
