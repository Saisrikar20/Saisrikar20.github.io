'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ArrowUpRight, Plus } from './icons';

export type BadgeItem = {
  slug: string;
  title: string;
  issuer: string;
  image: string;
  url: string;
};

const PREVIEW_COUNT = 4;

/** Prioritises Snowflake + top Google Cloud badges in the compact preview pill. */
function pickPreviewBadges(badges: BadgeItem[]): BadgeItem[] {
  const snowflake = badges.filter((b) => b.issuer.toLowerCase().includes('snowflake') || b.title.toLowerCase().includes('snowflake'));
  const google = badges.filter((b) => !snowflake.includes(b) && b.issuer.toLowerCase().includes('google'));
  const rest = badges.filter((b) => !snowflake.includes(b) && !google.includes(b));
  return [...snowflake, ...google, ...rest].slice(0, PREVIEW_COUNT);
}

export function BadgeShowcase({ badges }: { badges: BadgeItem[] }) {
  const [open, setOpen] = useState(false);
  const trackRef = useRef<HTMLUListElement>(null);

  if (!badges.length) return null;

  const preview = pickPreviewBadges(badges);
  const extraCount = Math.max(0, badges.length - preview.length);

  const scrollTrack = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(260, el.clientWidth * 0.65), behavior: 'smooth' });
  };

  return (
    <div className="badges-section">
      <div className="badges-bar">
        <button
          type="button"
          className="badges-trigger"
          aria-expanded={open}
          aria-controls="all-badges-panel"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="badges-preview" aria-hidden="true">
            {preview.map((b, i) => (
              <span key={b.slug} className="badges-thumb" style={{ '--i': i } as React.CSSProperties}>
                <Image src={b.image} alt="" width={72} height={72} />
              </span>
            ))}
            {extraCount > 0 && <span className="badges-more-chip">+{extraCount}</span>}
          </span>

          <span className="badges-trigger-copy">
            <strong>{open ? 'Hide badges' : 'Show badges'}</strong>
            <span className="muted">
              {open ? `Showing all ${badges.length} · Scroll horizontally` : `Snowflake, Google Cloud & ${extraCount} more`}
            </span>
          </span>

          <span className="badges-trigger-icon" data-open={open}>
            <Plus />
          </span>
        </button>

        {open && (
          <div className="badges-scroll-controls" aria-label="Scroll badges horizontally">
            <button type="button" className="badges-scroll-btn" onClick={() => scrollTrack(-1)} aria-label="Scroll badges left">
              <ChevronLeft size={18} strokeWidth={1.75} />
            </button>
            <button type="button" className="badges-scroll-btn" onClick={() => scrollTrack(1)} aria-label="Scroll badges right">
              <ChevronRight size={18} strokeWidth={1.75} />
            </button>
          </div>
        )}
      </div>

      <div id="all-badges-panel" className="badges-panel" data-open={open} aria-hidden={!open}>
        <div className="badges-panel-inner">
          <ul ref={trackRef} className="badges-scroll-track">
            {badges.map((b, i) => {
              const body = (
                <>
                  <div className="badge-card-media">
                    <Image src={b.image} alt={b.title} width={220} height={220} />
                  </div>
                  <div className="badge-card-meta">
                    <span className="badge-card-title">{b.title}</span>
                    <span className="badge-card-issuer">{b.issuer}</span>
                  </div>
                  {b.url && (
                    <span className="badge-card-ext" aria-hidden="true">
                      <ArrowUpRight />
                    </span>
                  )}
                </>
              );

              return (
                <li key={b.slug} className="badge-card" style={{ '--i': i } as React.CSSProperties}>
                  {b.url ? (
                    <a
                      href={b.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={open ? undefined : -1}
                    >
                      {body}
                    </a>
                  ) : (
                    <div className="badge-card-static">{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
