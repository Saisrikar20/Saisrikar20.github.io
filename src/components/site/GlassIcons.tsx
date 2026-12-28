'use client';

import React, { useEffect, useRef, useState } from 'react';
import './GlassIcons.css';

export interface GlassIconItem {
  icon: React.ReactNode;
  color?: string;
  label: string;
  handle?: string;
  href?: string;
  onClick?: () => void;
}

export interface GlassIconsProps {
  items: GlassIconItem[];
  size?: number;
  gap?: number;
  columns?: number;
  roundness?: number;
  refraction?: number;
  bevel?: number;
  dispersion?: number;
  frost?: number;
  shine?: number;
  tint?: string;
  tintOpacity?: number;
  iconColor?: string;
  plate?: 'tilt' | 'offset' | 'circle' | 'none';
  tilt?: number;
  spread?: number;
  hover?: 'press' | 'lift' | 'none';
  parallax?: number;
  labels?: 'hover' | 'always' | 'none';
  intro?: boolean;
  theme?: 'dark' | 'light' | 'auto';
  className?: string;
}

const PLATE_COLOR_MAP: Record<string, string> = {
  blue: '#1d4ed8',
  purple: '#7c3aed',
  red: '#d6544b',
  indigo: '#4f46e5',
  orange: '#d6544b',
  green: '#10b981',
  accent: 'var(--accent)',
  neutral: 'var(--accent)',
};

/** Tilted liquid-glass interactive icon grid/dock matching theme tokens. */
export default function GlassIcons({
  items,
  size = 82,
  gap = 66,
  columns,
  roundness = 0.6,
  refraction = 0.8,
  bevel = 0.6,
  dispersion = 0,
  frost = 0.2,
  shine = 0.85,
  tint = '#dfdfdf',
  tintOpacity = 0.2,
  iconColor = '#ffffff',
  plate = 'tilt',
  tilt = 30,
  spread = 0.5,
  hover = 'press',
  parallax = 1,
  labels = 'hover',
  intro = false,
  theme = 'auto',
  className = '',
}: GlassIconsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(!intro);

  useEffect(() => {
    if (!intro || visible) return;
    const node = containerRef.current;
    if (!node) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [intro, visible]);

  const radiusPx = Math.round(roundness * size * 0.42);
  const blurPx = Math.round((2 + frost * 20) * 10) / 10;

  const containerStyle = {
    '--gi-size': `${size}px`,
    '--gi-gap': `${gap}px`,
    '--gi-cols': columns ? String(columns) : undefined,
    '--gi-radius': `${radiusPx}px`,
    '--gi-refract': String(refraction),
    '--gi-bevel': String(bevel),
    '--gi-dispersion': String(dispersion),
    '--gi-blur': `${blurPx}px`,
    '--gi-shine': String(shine),
    '--gi-tint': tint,
    '--gi-tint-alpha': `${Math.round(tintOpacity * 100)}%`,
    '--gi-icon': iconColor,
    '--gi-tilt': `${tilt}deg`,
    '--gi-spread': String(spread),
  } as React.CSSProperties;

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!parallax) return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    el.style.setProperty('--gi-px', (nx * parallax).toFixed(3));
    el.style.setProperty('--gi-py', (ny * parallax).toFixed(3));
    el.style.setProperty('--gx', ((nx + 1) * 50).toFixed(1));
    el.style.setProperty('--gy', ((ny + 1) * 50).toFixed(1));
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    el.style.removeProperty('--gi-px');
    el.style.removeProperty('--gi-py');
    el.style.removeProperty('--gx');
    el.style.removeProperty('--gy');
  };

  return (
    <div
      ref={containerRef}
      className={`glass-icons ${columns ? 'glass-icons--grid' : ''} ${className}`.trim()}
      data-intro={intro ? 'true' : 'false'}
      data-visible={visible ? 'true' : 'false'}
      data-labels={labels}
      data-theme-mode={theme}
      style={containerStyle}
    >
      {items.map((item, i) => {
        const plateAccent = item.color ? (PLATE_COLOR_MAP[item.color] ?? item.color) : 'var(--accent)';
        const isExternal = Boolean(item.href && /^https?:\/\//i.test(item.href));
        const plateClass =
          plate === 'offset'
            ? 'glass-icon__plate glass-icon__plate--offset'
            : plate === 'circle'
              ? 'glass-icon__plate glass-icon__plate--circle'
              : plate === 'none'
                ? 'glass-icon__plate glass-icon__plate--none'
                : 'glass-icon__plate';

        const sharedProps = {
          className: 'glass-icon-item',
          'data-hover': hover,
          'aria-label': item.handle ? `${item.label} (${item.handle})` : item.label,
          style: {
            '--gi-delay': `${i * 55}ms`,
            '--gi-plate-accent': plateAccent,
          } as React.CSSProperties,
          onPointerMove: handlePointerMove,
          onPointerLeave: handlePointerLeave,
        };

        const inner = (
          <>
            <span className={plateClass} aria-hidden="true" />
            <span className="glass-icon__lens" aria-hidden="true">
              <span className="glass-icon__bevel" />
              <span className="glass-icon__shine" />
              <span className="glass-icon__glyph">{item.icon}</span>
            </span>
            <span className="glass-icon__label" aria-hidden="true">
              <span>{item.label}</span>
              {item.handle && <span className="glass-icon__handle">{item.handle}</span>}
            </span>
          </>
        );

        if (item.href) {
          return (
            <a
              key={item.label}
              href={item.href}
              target={isExternal ? '_blank' : undefined}
              rel={isExternal ? 'noopener noreferrer' : undefined}
              {...sharedProps}
            >
              {inner}
            </a>
          );
        }

        return (
          <button key={item.label} type="button" onClick={item.onClick} {...sharedProps}>
            {inner}
          </button>
        );
      })}
    </div>
  );
}
