'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { createIndex, stem, terms, type Hit, type Passage } from '@/lib/retrieval';
import { ArrowRight } from './icons';

function Highlighted({ text, matches }: { text: string; matches: Set<string> }) {
  return (
    <>
      {text.split(/([A-Za-z0-9]+)/).map((part, i) =>
        i % 2 && matches.has(stem(part.toLowerCase())) ? <mark key={i}>{part}</mark> : part
      )}
    </>
  );
}

function Lines({ className, draw, hits, best }: { className: string; draw: (y: number) => string; hits: Hit[]; best: Hit | null }) {
  return (
    <svg className={className} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {hits.map((h, i) => {
        const strength = best ? h.score / best.score : 0;
        return (
          <path
            key={h.passage.id}
            d={draw(((i + 0.5) / hits.length) * 100)}
            data-best={h === best}
            style={{ opacity: strength ? 0.3 + strength * 0.7 : 0.22, strokeWidth: 1 + strength }}
          />
        );
      })}
    </svg>
  );
}

export function RetrievalDemo({ passages, questions }: { passages: Passage[]; questions: string[] }) {
  const [query, setQuery] = useState(questions[0]);
  const index = useMemo(() => createIndex(passages), [passages]);
  // The lines start at the underline of the field, 68px down, as a share of the drawing's height.
  const start = 147.2 / passages.length;

  const { hits, best, queryTerms } = useMemo(() => {
    const hits = index.search(query);
    const best = hits.reduce((a, b) => (b.score > a.score ? b : a));
    return { hits, best: best.score > 0 ? best : null, queryTerms: Array.from(new Set(terms(query))) };
  }, [index, query]);

  return (
    <section className="demo" aria-label="Live retrieval demo" style={{ '--n': passages.length } as React.CSSProperties}>
      <div className="demo-query">
        <label htmlFor="demo-input">Ask about my work</label>
        <input
          id="demo-input"
          type="text"
          value={query}
          maxLength={90}
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="demo-samples">
          {questions.map((q) => (
            <button key={q} type="button" aria-pressed={q === query} onClick={() => setQuery(q)}>
              {q}
            </button>
          ))}
        </div>
      </div>

      <Lines className="demo-links demo-fan" draw={(y) => `M0 ${start} C 50 ${start}, 50 ${y}, 100 ${y}`} hits={hits} best={best} />
      {/* On a phone the list sits under the question, so the lines branch down instead. */}
      <Lines className="demo-links demo-tree" draw={(y) => `M0 0 V ${y} H 100`} hits={hits} best={best} />

      <ol className="demo-passages" aria-label="Projects, with their similarity to the question">
        {hits.map((h) => (
          <li key={h.passage.id} data-best={h === best} data-zero={h.score === 0}>
            <Link href={h.passage.href}>
              <span>{h.passage.title}</span>
              <span className="demo-kind">{h.passage.kind}</span>
              <span className="demo-score">
                <span className="sr-only">similarity </span>
                {h.score.toFixed(2)}
              </span>
            </Link>
          </li>
        ))}
      </ol>

      <div className="demo-result" aria-live="polite">
        {best ? (
          <>
            <p>
              <Highlighted text={best.passage.text} matches={new Set(queryTerms)} />
            </p>
            <Link href={best.passage.href}>
              Read the {best.passage.title} case study <ArrowRight />
            </Link>
          </>
        ) : (
          <p>
            No passage shares a word with that. This method only sees matching words, which is the
            gap that embeddings close.
          </p>
        )}
      </div>

      <p className="demo-note">
        The numbers are real: TF-IDF and cosine similarity over {passages.length} short passages, computed in your browser.
      </p>
    </section>
  );
}
