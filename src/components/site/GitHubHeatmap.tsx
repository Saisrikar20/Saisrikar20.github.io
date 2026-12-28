'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { GithubIcon } from '@/components/ui/BrandIcons';
import { ArrowUpRight } from './icons';
import './GitHubHeatmap.css';

type Day = {
  date: string;
  level: 0 | 1 | 2 | 3 | 4;
};

type ApiResponse = {
  username: string;
  year: number;
  total: number | null;
  days: Day[];
};

const YEARS = [2026, 2025] as const;

/** Compact live GitHub contribution graph with crisp square matrix and year switcher. */
export function GitHubHeatmap({ githubUrl }: { githubUrl: string }) {
  const [year, setYear] = useState<number>(2026);
  const [cache, setCache] = useState<Record<number, ApiResponse>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (cache[year]) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetch(`/api/github-contributions?year=${year}`)
      .then((r) => r.json())
      .then((data: ApiResponse) => {
        if (!cancelled) {
          setCache((prev) => ({ ...prev, [year]: data }));
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [cache, year]);

  const current = cache[year];

  // Pad leading blank cells so Jan 1 starts on its actual day of week (Sunday = 0).
  const paddedCells = useMemo(() => {
    if (!current?.days?.length) return [];
    type GridCell = Day & { blank?: boolean };
    const firstDow = new Date(`${current.days[0].date}T00:00:00Z`).getUTCDay();
    const blanks: GridCell[] = Array.from({ length: firstDow }, (_, i) => ({
      date: `pad-${i}`,
      level: 0,
      blank: true,
    }));
    const days: GridCell[] = current.days;
    return [...blanks, ...days];
  }, [current]);

  return (
    <div className="surface-card gh-heatmap" data-reveal="">
      <div className="gh-sidebar">
        <div className="gh-meta">
          <a href={githubUrl} target="_blank" rel="noopener noreferrer" className="gh-handle">
            <GithubIcon size={15} />
            <span>@Saisrikar20</span>
            <ArrowUpRight />
          </a>

          <p className="gh-stat">
            {current?.total !== null && current?.total !== undefined ? (
              <>
                <strong>{current.total.toLocaleString()}</strong> contributions in {year}
              </>
            ) : loading ? (
              <span>Loading {year} activity...</span>
            ) : (
              <span>{year} GitHub activity</span>
            )}
          </p>
        </div>

        <div className="gh-controls">
          <div className="gh-years" role="group" aria-label="Contribution year">
            {YEARS.map((y) => (
              <button
                key={y}
                type="button"
                className="gh-year-btn"
                aria-pressed={year === y}
                onClick={() => setYear(y)}
              >
                {y}
              </button>
            ))}
          </div>

          <div className="gh-legend" aria-hidden="true">
            <span>Less</span>
            <span className="gh-cell" data-level="0" />
            <span className="gh-cell" data-level="1" />
            <span className="gh-cell" data-level="2" />
            <span className="gh-cell" data-level="3" />
            <span className="gh-cell" data-level="4" />
            <span>More</span>
          </div>
        </div>
      </div>

      {paddedCells.length > 0 ? (
        <div className="gh-grid-wrap" data-lenis-prevent="">
          <div className="gh-grid" role="img" aria-label={`${current?.total ?? ''} GitHub contributions in ${year}`}>
            {paddedCells.map((cell) => (
              <span
                key={cell.date}
                className="gh-cell"
                data-level={cell.blank ? undefined : cell.level}
                style={cell.blank ? { opacity: 0 } : undefined}
                title={cell.blank ? undefined : cell.date}
              />
            ))}
          </div>
        </div>
      ) : (
        <p className="gh-fallback">
          {loading
            ? 'Fetching contribution calendar from GitHub...'
            : 'Contribution calendar unavailable offline — view live activity on GitHub.'}
        </p>
      )}
    </div>
  );
}
