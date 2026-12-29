'use client';

import React, { useEffect, useRef, useState } from 'react';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_·+-';

type DecryptedTextProps = {
  text: string;
  className?: string;
  speed?: number;
  maxIterations?: number;
  animateOn?: 'mount' | 'hover';
};

/** ReactBits DecryptedText pattern: sequential glyph scramble settling cleanly into legible monospace copy. */
export function DecryptedText({
  text,
  className = '',
  speed = 28,
  maxIterations = 10,
  animateOn = 'mount',
}: DecryptedTextProps) {
  const [display, setDisplay] = useState(text);
  const timerRef = useRef<number | null>(null);

  const runScramble = () => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(text);
      return;
    }
    if (timerRef.current) window.clearInterval(timerRef.current);

    let tick = 0;
    timerRef.current = window.setInterval(() => {
      tick += 1;
      const revealed = Math.floor((tick / maxIterations) * text.length);
      const next = text
        .split('')
        .map((ch, idx) => {
          if (ch === ' ' || ch === '·' || idx < revealed) return ch;
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        })
        .join('');
      setDisplay(next);

      if (tick >= maxIterations) {
        if (timerRef.current) window.clearInterval(timerRef.current);
        timerRef.current = null;
        setDisplay(text);
      }
    }, speed);
  };

  useEffect(() => {
    if (animateOn === 'mount') runScramble();
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, animateOn]);

  return (
    <span
      className={className}
      onMouseEnter={animateOn === 'hover' ? runScramble : undefined}
    >
      {display}
    </span>
  );
}
