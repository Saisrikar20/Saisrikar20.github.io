import React from 'react';
import type { Metadata, Viewport } from 'next';
import { SiteShell } from '@/components/site/SiteShell';
import { OG_IMAGE, openGraph, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} · AI engineering, machine learning and data science`, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  icons: { icon: '/favicon.svg' },
  openGraph: openGraph({}),
  twitter: { card: 'summary_large_image', creator: '@saisrikar07', images: [OG_IMAGE] },
};

export const viewport: Viewport = { themeColor: '#080B10' };

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}
