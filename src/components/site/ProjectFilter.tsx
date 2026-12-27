'use client';

import React, { useRef, useState } from 'react';
import { PROJECT_CATEGORIES } from '@/lib/site';
import { crossfade } from './transition';

/** Filters server-rendered projects by their data-categories attribute. */
export function ProjectFilter({ used, children }: { used: string[]; children: React.ReactNode }) {
  const [active, setActive] = useState('all');
  const [count, setCount] = useState<number | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  const apply = (value: string) => {
    crossfade(() => {
      let shown = 0;
      ref.current?.querySelectorAll<HTMLElement>('[data-categories]').forEach((el) => {
        const match = value === 'all' || el.dataset.categories!.split(' ').includes(value);
        el.hidden = !match;
        if (match) shown += 1;
      });
      if (ref.current) ref.current.dataset.filtered = String(value !== 'all');
      setActive(value);
      setCount(shown);
    });
  };

  return (
    <>
      <div className="filters" role="group" aria-label="Filter projects">
        {[{ value: 'all', label: 'All' }, ...PROJECT_CATEGORIES.filter((c) => used.includes(c.value))].map((c) => (
          <button key={c.value} type="button" aria-pressed={active === c.value} onClick={() => apply(c.value)}>
            {c.label}
          </button>
        ))}
        <span className="sr-only" role="status">
          {count === null ? '' : `${count} projects shown`}
        </span>
      </div>
      <div ref={ref} className="projects" data-filtered="false">
        {children}
      </div>
    </>
  );
}
