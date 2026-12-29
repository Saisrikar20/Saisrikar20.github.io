'use client';

import React, { useRef } from 'react';

type SpotlightCardProps = React.HTMLAttributes<HTMLElement> & {
  as?: 'article' | 'div' | 'section' | 'li' | 'footer';
  spotlightColor?: string;
};

/** ReactBits SpotlightCard pattern: cursor-tracked radial glow inside a frosted glass container. */
export function SpotlightCard({
  as = 'div',
  className = '',
  spotlightColor = 'rgba(var(--accent-rgb), 0.16)',
  onMouseMove,
  children,
  style,
  ...rest
}: SpotlightCardProps) {
  const ref = useRef<HTMLElement>(null);

  const handleMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = ref.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
      el.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
    }
    onMouseMove?.(e);
  };

  const Tag = as;

  return (
    <Tag
      ref={ref as React.Ref<never>}
      className={`rb-spotlight-card ${className}`.trim()}
      onMouseMove={handleMove}
      style={{ '--spotlight-color': spotlightColor, ...style } as React.CSSProperties}
      {...rest}
    >
      {children}
    </Tag>
  );
}
