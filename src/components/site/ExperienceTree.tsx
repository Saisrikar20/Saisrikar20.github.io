'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Plus, X } from 'lucide-react';
import './ExperienceTree.css';

export type TimelineNode = {
  slug: string;
  kind: 'Experience' | 'Education';
  isExp: boolean;
  period: string;
  title: string;
  place: string;
  score: string;
  description: string;
  highlights: string[];
};

/** Interactive 5-branch chronological landscape tree with click-to-expand detail drawer. */
export function ExperienceTree({ nodes }: { nodes: TimelineNode[] }) {
  const [selected, setSelected] = useState<TimelineNode | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  return (
    <>
      <div
        className="branch-tree"
        style={{ '--cols': nodes.length } as React.CSSProperties}
        data-reveal=""
      >
        <div className="branch-trunk" aria-hidden="true" />

        {nodes.map((node, i) => {
          const isTop = i % 2 === 0;
          return (
            <button
              key={node.slug}
              type="button"
              onClick={() => setSelected(node)}
              className={`surface-card branch-node branch-node-btn ${
                isTop ? 'branch-node-top' : 'branch-node-bottom'
              } ${node.isExp ? 'branch-node-active' : ''}`}
              style={{ '--col': i + 1, '--d': `${80 + i * 75}ms` } as React.CSSProperties}
            >
              <div className="branch-meta">
                <span className={`branch-kind ${node.isExp ? 'branch-kind-exp' : ''}`}>
                  {node.isExp && <i className="branch-live-dot" aria-hidden="true" />}
                  {node.kind}
                </span>
                <span className="timeline-period">{node.period}</span>
              </div>
              <h3>{node.title}</h3>
              <p className="timeline-place">{node.place}</p>
              {(node.score || node.description) && (
                <p className="timeline-copy">
                  {node.score && <strong className="timeline-score">{node.score}</strong>}
                  {node.score && node.description ? ' — ' : ''}
                  {node.description}
                </p>
              )}
              <span className="branch-expand-hint">
                <Plus size={12} strokeWidth={2} aria-hidden="true" />
                Details
              </span>
            </button>
          );
        })}
      </div>

      {selected &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="exp-modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            data-lenis-prevent=""
            onClick={() => setSelected(null)}
          >
            <div className="exp-modal" onClick={(e) => e.stopPropagation()}>
              <div className="exp-modal-head">
                <div>
                  <div className="branch-meta" style={{ marginBottom: '0.4rem' }}>
                    <span className={`branch-kind ${selected.isExp ? 'branch-kind-exp' : ''}`}>
                      {selected.isExp && <i className="branch-live-dot" aria-hidden="true" />}
                      {selected.kind}
                    </span>
                    <span className="timeline-period">{selected.period}</span>
                  </div>
                  <h3>{selected.title}</h3>
                </div>
                <button
                  type="button"
                  className="terminal-close"
                  onClick={() => setSelected(null)}
                  aria-label="Close details"
                >
                  <X size={18} strokeWidth={1.75} />
                </button>
              </div>

              <p className="exp-modal-place">{selected.place}</p>
              {selected.score && <p className="exp-modal-score">{selected.score}</p>}
              {selected.description && <p className="timeline-copy">{selected.description}</p>}

              {selected.highlights.length > 0 && (
                <ul className="exp-modal-bullets">
                  {selected.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
