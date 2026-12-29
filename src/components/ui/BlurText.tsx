'use client';

import React from 'react';

type BlurTextProps = {
  text: string;
  className?: string;
  delay?: number;
  as?: 'p' | 'h1' | 'h2' | 'span';
};

/** ReactBits BlurText pattern: word-by-word soft blur reveal settling cleanly into focus. */
export function BlurText({
  text,
  className = '',
  delay = 42,
  as = 'p',
}: BlurTextProps) {
  const words = text.split(/\s+/).filter(Boolean);
  const Tag = as;

  return (
    <Tag className={`rb-blur-text ${className}`.trim()}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="rb-blur-word"
          style={{ '--rb-delay': `${Math.min(idx, 20) * delay}ms` } as React.CSSProperties}
        >
          {word}
          {idx < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </Tag>
  );
}
