import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteShell } from '@/components/site/SiteShell';
import { ArrowRight } from '@/components/site/icons';

export const metadata: Metadata = { title: 'Page not found · Sai Srikar',
  icons: { icon: '/favicon.svg' },
  robots: { index: false } };

export default function NotFound() {
  return (
    <SiteShell>
    <div className="wrap page missing">
      <p className="missing-score">404</p>
      <h1>Nothing here matches that address.</h1>
      <p>The page may have moved, or the link may be wrong. These are the closest things I have.</p>
      <ul>
        <li><Link href="/#projects">Projects <ArrowRight /></Link></li>
        <li><Link href="/blog">Notes <ArrowRight /></Link></li>
        <li><Link href="/">Home <ArrowRight /></Link></li>
      </ul>
    </div>
    </SiteShell>
  );
}
