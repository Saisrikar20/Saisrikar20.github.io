import React from 'react';
import { ImageResponse } from 'next/og';
import { getSettings } from '@/lib/keystatic';

export const dynamic = 'force-static';

/** The picture shown when the site is shared. */
export async function GET() {
  const { heroEyebrow } = await getSettings();
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 80, background: '#FFFFFF', color: '#171717' }}>
        <div style={{ display: 'flex', fontSize: 30, color: '#5C5C5C' }}>{heroEyebrow}</div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: 120, letterSpacing: '-0.04em', color: '#D6544B' }}>Sai Srikar</span>
          <span style={{ fontSize: 40, color: '#5C5C5C' }}>AI & Data Science undergraduate, Chennai</span>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
