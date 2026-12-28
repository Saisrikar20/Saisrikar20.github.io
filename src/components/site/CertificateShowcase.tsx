'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { Award, ChevronRight, Eye, Search, ShieldCheck, X } from 'lucide-react';
import { siCisco, siCoursera, siGoogle, siGooglecloud, siSnowflake } from 'simple-icons';
import { LinkedinIcon } from '@/components/ui/BrandIcons';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import { AnimatedList } from '@/components/ui/AnimatedList';
import { Magnet } from '@/components/ui/Magnet';
import { ArrowRight, ArrowUpRight } from './icons';
import './CertificateShowcase.css';

export type CredentialItem = {
  id: string;
  kind: 'certificate' | 'badge';
  title: string;
  issuer: string;
  issuerGroup: 'Google' | 'IBM' | 'Snowflake' | 'LinkedIn' | 'Cisco & Security';
  date: string;
  description?: string;
  image?: string;
  url?: string;
};

function IssuerLogo({ issuer, size = 16 }: { issuer: string; size?: number }) {
  const s = issuer.toLowerCase();
  if (s.includes('snowflake')) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d={siSnowflake.path} />
      </svg>
    );
  }
  if (s.includes('google cloud')) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d={siGooglecloud.path} />
      </svg>
    );
  }
  if (s.includes('google')) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d={siGoogle.path} />
      </svg>
    );
  }
  if (s.includes('ibm')) {
    return (
      <span className="cert-ibm-mark" aria-hidden="true">
        IBM
      </span>
    );
  }
  if (s.includes('linkedin')) {
    return <LinkedinIcon size={size} />;
  }
  if (s.includes('cisco')) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d={siCisco.path} />
      </svg>
    );
  }
  if (s.includes('coursera') || s.includes('skillup')) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d={siCoursera.path} />
      </svg>
    );
  }
  return <Award size={size} strokeWidth={1.75} aria-hidden="true" />;
}

const KIND_TABS = ['All', 'Certificates', 'Badges'] as const;
type KindTab = (typeof KIND_TABS)[number];

const ISSUER_CHIPS = ['All', 'Google', 'IBM', 'Snowflake', 'LinkedIn', 'Cisco & Security'] as const;
type IssuerChip = (typeof ISSUER_CHIPS)[number];

/** Top 3 ReactBits SpotlightCard credentials + compact glass pill + centered Master-Detail ReactBits Popup. */
export function CertificateShowcase({
  featured,
  allItems,
  previewThumbs,
}: {
  featured: CredentialItem[];
  allItems: CredentialItem[];
  previewThumbs: CredentialItem[];
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [kindTab, setKindTab] = useState<KindTab>('All');
  const [issuerFilter, setIssuerFilter] = useState<IssuerChip>('All');
  const [selected, setSelected] = useState<CredentialItem>(featured[0] ?? allItems[0]);
  const searchRef = useRef<HTMLInputElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!drawerOpen) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
      }
    };

    const backdrop = backdropRef.current;
    const onBackdropWheel = (e: WheelEvent) => {
      const scroller = (e.target as Element | null)?.closest('.rb-anim-list') as HTMLElement | null;
      if (!scroller) {
        e.preventDefault();
        return;
      }
      const { scrollTop, scrollHeight, clientHeight } = scroller;
      const canScroll = scrollHeight > clientHeight + 1;
      const atTop = scrollTop <= 0 && e.deltaY < 0;
      const atBottom = scrollTop + clientHeight >= scrollHeight - 1 && e.deltaY > 0;
      if (!canScroll || atTop || atBottom) {
        e.preventDefault();
      }
    };

    window.addEventListener('keydown', onKey);
    backdrop?.addEventListener('wheel', onBackdropWheel, { passive: false });
    const id = window.setTimeout(() => searchRef.current?.focus(), 60);
    return () => {
      window.clearTimeout(id);
      backdrop?.removeEventListener('wheel', onBackdropWheel);
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [drawerOpen]);

  const certCount = useMemo(() => allItems.filter((x) => x.kind === 'certificate').length, [allItems]);
  const badgeCount = useMemo(() => allItems.filter((x) => x.kind === 'badge').length, [allItems]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allItems.filter((item) => {
      if (kindTab === 'Certificates' && item.kind !== 'certificate') return false;
      if (kindTab === 'Badges' && item.kind !== 'badge') return false;
      if (issuerFilter !== 'All' && item.issuerGroup !== issuerFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.issuer.toLowerCase().includes(q) ||
        item.issuerGroup.toLowerCase().includes(q) ||
        (item.description?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [allItems, issuerFilter, kindTab, query]);

  const grouped = useMemo(() => {
    const order: CredentialItem['issuerGroup'][] = [
      'Google',
      'IBM',
      'Snowflake',
      'LinkedIn',
      'Cisco & Security',
    ];
    return order
      .map((grp) => ({
        group: grp,
        items: filtered.filter((item) => item.issuerGroup === grp),
      }))
      .filter((g) => g.items.length > 0);
  }, [filtered]);

  // Keep right preview pane aligned when filters narrow results.
  const activeItem = useMemo(() => {
    if (filtered.length === 0) return selected;
    return filtered.find((f) => f.id === selected?.id) ?? filtered[0];
  }, [filtered, selected]);

  const openModalWith = (item?: CredentialItem) => {
    setKindTab('All');
    setIssuerFilter('All');
    setQuery('');
    setSelected(item ?? featured[0] ?? allItems[0]);
    setDrawerOpen(true);
  };

  return (
    <div className="cert-p2">
      <div className="cert-p2-grid">
        {featured.slice(0, 3).map((item, i) => (
          <SpotlightCard
            key={item.id}
            as="article"
            className="cert-p2-card"
            data-reveal=""
            style={{ '--d': `${i * 55}ms` } as React.CSSProperties}
          >
            <div className="cert-p2-top">
              <span className="cert-p2-kind">
                <span>{String(i + 1).padStart(2, '0')}</span>
                <span aria-hidden="true">/</span>
                <span>{item.kind === 'badge' ? 'Badge' : 'Certificate'}</span>
              </span>

              {item.kind === 'badge' && item.image ? (
                <span className="cert-p2-badge-thumb">
                  <Image src={item.image} alt="" width={40} height={40} />
                </span>
              ) : (
                <span className="cert-p2-issuer-icon" aria-hidden="true">
                  <IssuerLogo issuer={item.issuer} size={16} />
                </span>
              )}
            </div>

            <div className="cert-p2-body">
              <h3>{item.title}</h3>
              <p className="cert-p2-meta">
                {item.issuer}
                {item.date ? ` · ${item.date}` : ''}
              </p>
            </div>

            <div className="cert-p2-foot">
              {item.image && (
                <button
                  type="button"
                  className="cert-p2-btn"
                  onClick={() => openModalWith(item)}
                >
                  <Eye size={13} strokeWidth={1.8} aria-hidden="true" />
                  <span>Preview</span>
                </button>
              )}
              {item.url && (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cert-p2-btn cert-p2-btn-accent"
                >
                  <span>Verify</span>
                  <ArrowUpRight />
                </a>
              )}
            </div>
          </SpotlightCard>
        ))}
      </div>

      <div className="cert-archive-row" data-reveal="">
        <Magnet padding={36} magnetStrength={5}>
          <button
            type="button"
            className="cert-archive-pill"
            onClick={() => openModalWith()}
          >
            <span className="cert-archive-mini-thumbs" aria-hidden="true">
              {previewThumbs.slice(0, 3).map((b, i) =>
                b.image ? (
                  <span key={b.id} className="cert-mini-thumb" style={{ '--i': i } as React.CSSProperties}>
                    <Image src={b.image} alt="" width={48} height={48} />
                  </span>
                ) : null,
              )}
            </span>
            <span className="cert-archive-pill-label">All {allItems.length} credentials</span>
            <span className="cert-archive-pill-meta">
              {certCount} certs · {badgeCount} badges
            </span>
            <ArrowRight />
          </button>
        </Magnet>
      </div>

      {drawerOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={backdropRef}
            className="cert-drawer-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="All certificates and badges"
            data-lenis-prevent=""
            onClick={() => setDrawerOpen(false)}
          >
            <section
              className="cert-modal"
              data-lenis-prevent=""
              onClick={(e) => e.stopPropagation()}
            >
              {/* Top Header Bar */}
              <header className="cert-modal-head">
                <div className="cert-modal-title-group">
                  <span className="cert-drawer-kicker">Verified credentials archive</span>
                  <h2>{allItems.length} Certificates &amp; Badges</h2>
                </div>

                <div className="cert-modal-head-right">
                  <div className="cert-kind-tabs" role="tablist" aria-label="Credential kind">
                    {KIND_TABS.map((t) => {
                      const count = t === 'All' ? allItems.length : t === 'Certificates' ? certCount : badgeCount;
                      return (
                        <button
                          key={t}
                          type="button"
                          role="tab"
                          aria-selected={kindTab === t}
                          className="cert-kind-tab"
                          onClick={() => setKindTab(t)}
                        >
                          <span>{t}</span>
                          <span className="cert-kind-count">{count}</span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    className="cert-drawer-close"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close archive popup"
                  >
                    <X size={17} strokeWidth={1.85} />
                  </button>
                </div>
              </header>

              {/* Toolbar: Search + Issuer Chips */}
              <div className="cert-modal-toolbar">
                <label className="cert-modal-search">
                  <Search size={14} strokeWidth={1.8} aria-hidden="true" />
                  <input
                    ref={searchRef}
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Filter by title, issuer, or skill..."
                    aria-label="Search certificates and badges"
                  />
                </label>

                <div className="cert-issuer-chips" role="group" aria-label="Filter by issuer">
                  {ISSUER_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      className="cert-filter-chip"
                      aria-pressed={issuerFilter === chip}
                      onClick={() => setIssuerFilter(chip)}
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>

              {/* Master-Detail Split Body */}
              <div className="cert-modal-split">
                <div className="cert-modal-list-col">
                  <AnimatedList className="cert-modal-list-scroll">
                    {grouped.length === 0 ? [
                      <p key="empty" className="cert-drawer-empty">
                        No credentials match &ldquo;{query}&rdquo;.
                      </p>,
                    ] : (
                      grouped.map(({ group, items }) => (
                        <section key={group} className="cert-drawer-group">
                          <header className="cert-drawer-group-head">
                            <h3>{group}</h3>
                            <span>{items.length}</span>
                          </header>

                          <div className="cert-modal-rows">
                            {items.map((item) => {
                              const isSelected = activeItem?.id === item.id;
                              return (
                                <SpotlightCard
                                  key={item.id}
                                  as="div"
                                  className="cert-modal-row"
                                  data-selected={isSelected}
                                >
                                  <button
                                    type="button"
                                    className="cert-modal-row-btn"
                                    onClick={() => setSelected(item)}
                                  >
                                    <span className="cert-row-visual">
                                      {item.image && item.kind === 'badge' ? (
                                        <span className="cert-badge-circle">
                                          <Image src={item.image} alt="" width={40} height={40} />
                                        </span>
                                      ) : (
                                        <span className="cert-p2-issuer-icon">
                                          <IssuerLogo issuer={item.issuer} size={15} />
                                        </span>
                                      )}
                                    </span>

                                    <span className="cert-row-copy">
                                      <strong>{item.title}</strong>
                                      <span>
                                        {item.issuer}
                                        {item.date ? ` · ${item.date}` : ''}
                                      </span>
                                    </span>

                                    <ChevronRight size={15} className="cert-row-chevron" aria-hidden="true" />
                                  </button>
                                </SpotlightCard>
                              );
                            })}
                          </div>
                        </section>
                      ))
                    )}
                  </AnimatedList>
                </div>

                {/* Sticky Right Detail & Visual Stage */}
                {activeItem && (
                  <aside className="cert-modal-stage" aria-label="Selected credential preview">
                    <SpotlightCard className="cert-stage-card">
                      <div className="cert-stage-top">
                        <span className="cert-drawer-kicker">
                          {activeItem.kind === 'badge' ? 'Cloud & Data Badge' : 'Certificate'}
                          {activeItem.date ? ` · ${activeItem.date}` : ''}
                        </span>
                        <span className="cert-stage-issuer-pill">
                          <IssuerLogo issuer={activeItem.issuer} size={13} />
                          <span>{activeItem.issuer}</span>
                        </span>
                      </div>

                      <div
                        className="cert-stage-media"
                        data-badge={activeItem.kind === 'badge'}
                        data-empty={!activeItem.image}
                      >
                        {activeItem.image ? (
                          <Image
                            src={activeItem.image}
                            alt={activeItem.title}
                            width={900}
                            height={640}
                            className="cert-stage-img"
                          />
                        ) : (
                          <div className="cert-stage-placeholder">
                            <IssuerLogo issuer={activeItem.issuer} size={34} />
                            <span>{activeItem.issuer} Credential</span>
                          </div>
                        )}
                      </div>

                      <div className="cert-stage-info">
                        <h3>{activeItem.title}</h3>
                        {activeItem.description && (
                          <p>{activeItem.description}</p>
                        )}
                      </div>

                      <div className="cert-stage-foot">
                        {activeItem.url ? (
                          <Magnet padding={28} magnetStrength={4}>
                            <a
                              href={activeItem.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="cert-stage-cta"
                            >
                              <span>Verify credential</span>
                              <ArrowUpRight />
                            </a>
                          </Magnet>
                        ) : (
                          <span className="cert-stage-verified">
                            <ShieldCheck size={14} strokeWidth={1.85} aria-hidden="true" />
                            <span>Issued by {activeItem.issuer}</span>
                          </span>
                        )}
                      </div>
                    </SpotlightCard>
                  </aside>
                )}
              </div>
            </section>
          </div>,
          document.body,
        )}
    </div>
  );
}
