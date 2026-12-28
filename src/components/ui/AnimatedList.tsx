'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';

type AnimatedListProps = {
  children: React.ReactNode[];
  className?: string;
  showGradients?: boolean;
};

/** ReactBits AnimatedList pattern: staggered entrance list with scroll-reactive top and bottom edge fade gradients. */
export function AnimatedList({
  children,
  className = '',
  showGradients = true,
}: AnimatedListProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const [topOpacity, setTopOpacity] = useState(0);
  const [bottomOpacity, setBottomOpacity] = useState(0);

  const updateGradients = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    const { scrollTop, scrollHeight, clientHeight } = el;
    setTopOpacity(Math.min(scrollTop / 40, 1));
    const remaining = scrollHeight - (scrollTop + clientHeight);
    setBottomOpacity(scrollHeight <= clientHeight ? 0 : Math.min(remaining / 40, 1));
  }, []);

  useEffect(() => {
    updateGradients();
    const el = listRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const obs = new ResizeObserver(updateGradients);
    obs.observe(el);
    return () => obs.disconnect();
  }, [children.length, updateGradients]);

  return (
    <div className="rb-anim-list-wrap">
      <div
        ref={listRef}
        className={`rb-anim-list ${className}`.trim()}
        data-lenis-prevent=""
        onScroll={updateGradients}
      >
        {React.Children.map(children, (child, i) => (
          <div
            className="rb-anim-item"
            style={{ '--item-delay': `${Math.min(i, 12) * 32}ms` } as React.CSSProperties}
          >
            {child}
          </div>
        ))}
      </div>

      {showGradients && (
        <>
          <div
            className="rb-list-grad rb-list-grad-top"
            style={{ opacity: topOpacity }}
            aria-hidden="true"
          />
          <div
            className="rb-list-grad rb-list-grad-bottom"
            style={{ opacity: bottomOpacity }}
            aria-hidden="true"
          />
        </>
      )}
    </div>
  );
}
