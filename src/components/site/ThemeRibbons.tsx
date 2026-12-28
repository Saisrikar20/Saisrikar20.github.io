'use client';

import React, { useEffect, useState } from 'react';
import Ribbons from './Ribbons';

const DARK_COLORS = ['rgba(176, 52, 44, 0.78)', 'rgba(214, 84, 75, 0.72)'];
const LIGHT_COLORS = ['rgba(29, 78, 216, 0.42)', 'rgba(96, 165, 250, 0.48)'];

/** Site-wide fixed cursor ribbon canvas synchronized to active light/dark theme colors. */
export function ThemeRibbons() {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    const sync = () => {
      setIsDark(document.documentElement.dataset.theme !== 'light');
    };
    sync();

    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
    return () => observer.disconnect();
  }, []);

  return (
    <div className="site-ribbons" aria-hidden="true">
      <Ribbons
        colors={isDark ? DARK_COLORS : LIGHT_COLORS}
        thickness={30}
        length={1.4}
        shape="lens"
        spread={18}
        stiffness={0.5}
        bounce={0.5}
        wave={0}
        softness={0}
        opacity={1}
        fade={false}
      />
    </div>
  );
}
