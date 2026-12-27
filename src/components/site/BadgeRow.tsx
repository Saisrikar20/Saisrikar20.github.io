'use client';

import React, { useState } from 'react';
import Image from 'next/image';

export type Badge = { slug: string; title: string; issuer: string; image: string; url: string };

function Badges({ badges, copy }: { badges: Badge[]; copy?: boolean }) {
  return (
    <ul aria-hidden={copy}>
      {badges.map((b) => {
        const picture = <Image src={b.image} alt={copy ? '' : `${b.title}, ${b.issuer}`} width={600} height={420} />;
        return (
          <li key={b.slug}>
            {b.url ? (
              <a href={b.url} target="_blank" rel="noopener noreferrer" tabIndex={copy ? -1 : undefined}>{picture}</a>
            ) : (
              picture
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Certificates moving in an endless loop. The second list is a copy that makes the loop seamless. */
export function BadgeRow({ badges }: { badges: Badge[] }) {
  const [paused, setPaused] = useState(false);
  if (!badges.length) return null;
  return (
    <div className="badges">
      <div className="badges-view">
        <div className="badges-track" data-paused={paused} style={{ animationDuration: `${badges.length * 6}s` }}>
          <Badges badges={badges} />
          <Badges badges={badges} copy />
        </div>
      </div>
      <button type="button" className="badges-pause" onClick={() => setPaused(!paused)}>
        {paused ? 'Play' : 'Pause'}<span className="sr-only"> moving certificates</span>
      </button>
    </div>
  );
}
