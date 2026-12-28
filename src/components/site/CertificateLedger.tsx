'use client';

import React, { useState } from 'react';
import { ArrowUpRight, Plus } from './icons';
import './CertificateLedger.css';

export type CertEntry = {
  slug: string;
  title: string;
  issuer: string;
  date: string;
  credentialUrl: string | null;
};

const FLAGSHIP_SLUGS = new Set([
  'ibm-python-ds-ai',
  'ibm-ethical-hacking-kali',
  'ibm-metasploit',
  'google-cybersecurity',
]);

/** Editorial 2-column certificate ledger with collapsible archive matching SelectedWork. */
export function CertificateLedger({ certs }: { certs: CertEntry[] }) {
  const [moreOpen, setMoreOpen] = useState(false);

  const flagship = certs.filter((c) => FLAGSHIP_SLUGS.has(c.slug));
  const primary = flagship.length >= 4 ? flagship.slice(0, 4) : certs.slice(0, 4);
  const primarySlugs = new Set(primary.map((c) => c.slug));
  const rest = certs.filter((c) => !primarySlugs.has(c.slug));

  return (
    <div className="cert-merged">
      <ol className="cert-ledger" data-reveal="">
        {primary.map((c, i) => (
          <li key={c.slug} className="cert-ledger-row">
            <span className="cert-ledger-num">{String(i + 1).padStart(2, '0')}</span>
            <div className="cert-ledger-main">
              <h3>{c.title}</h3>
              <p className="cert-ledger-meta">
                {c.issuer} · {c.date}
              </p>
            </div>
            {c.credentialUrl && (
              <div className="cert-ledger-action">
                <a
                  href={c.credentialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cert-verify-pill"
                >
                  Verify <ArrowUpRight />
                </a>
              </div>
            )}
          </li>
        ))}
      </ol>

      {rest.length > 0 && (
        <div className="work-more" data-reveal="">
          <button
            type="button"
            className="work-more-trigger"
            aria-expanded={moreOpen}
            aria-controls="more-certificates-panel"
            onClick={() => setMoreOpen((v) => !v)}
          >
            <span>
              More certificates <span className="muted">({rest.length})</span>
            </span>
            <span className="work-more-icon" data-open={moreOpen}>
              <Plus />
            </span>
          </button>

          <div
            id="more-certificates-panel"
            className="work-more-panel"
            data-open={moreOpen}
            aria-hidden={!moreOpen}
          >
            <div className="work-more-inner">
              {rest.map((c) => (
                <div key={c.slug} className="cert-more-row">
                  <span className="cert-more-date">{c.date}</span>
                  <div className="cert-more-main">
                    <h3>{c.title}</h3>
                    <span>{c.issuer}</span>
                  </div>
                  {c.credentialUrl && (
                    <div className="cert-ledger-action">
                      <a
                        href={c.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cert-verify-pill"
                        tabIndex={moreOpen ? undefined : -1}
                      >
                        Verify <ArrowUpRight />
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
