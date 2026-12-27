import React from 'react';

const line = {
  width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
  strokeWidth: 1.75, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
} as const;

export const ArrowRight = () => <svg {...line}><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
export const ArrowUpRight = () => <svg {...line}><path d="M7 17 17 7M8 7h9v9" /></svg>;
export const Plus = () => <svg {...line} width={20} height={20} className="plus"><path d="M5 12h14" /><path d="M12 5v14" /></svg>;
export const ThemeIcon = () => (
  <svg {...line} width={18} height={18}><circle cx="12" cy="12" r="8.5" /><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17Z" fill="currentColor" /></svg>
);
