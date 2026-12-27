import React from 'react';
import Link from 'next/link';
import { IBM_Plex_Mono, Outfit, Syne } from 'next/font/google';
import { AnalyticsTracker } from '@/components/analytics/AnalyticsTracker';
import { ScrollEffects } from './ScrollEffects';
import { ThemeToggle } from './ThemeToggle';
import './site.css';

const sans = Outfit({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const display = Syne({ subsets: ['latin'], variable: '--font-display', display: 'swap' });
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: '400', variable: '--font-mono', display: 'swap', preload: false });

// Runs before first paint, so the chosen theme never flashes.
const themeScript = `try{var t=localStorage.getItem('theme');document.documentElement.dataset.theme=t==='dark'||t==='light'?t:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}catch(e){}`;

/** The whole public document: used by the site layout and by the 404 page. */
export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" className={`${sans.variable} ${display.variable} ${mono.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <ScrollEffects />
        <a className="skip-link" href="#main">Skip to content</a>
        <header className="header">
          <div className="wrap header-inner">
            <Link href="/" className="name">Sai Srikar</Link>
            <nav aria-label="Main">
              <Link href="/#work">Work</Link>
              <Link href="/#about" className="wide-only">About</Link>
              <Link href="/#experience" className="wide-only">Experience</Link>
              <Link href="/blog">Blog</Link>
              <Link href="/#contact">Contact</Link>
            </nav>
            <ThemeToggle />
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="footer wrap">
          <span>© {new Date().getFullYear()} Sai Srikar</span>
          <span className="footer-tagline">
            Let&apos;s connect <i aria-hidden="true" /> Build <i aria-hidden="true" /> Innovate
          </span>
        </footer>
        <AnalyticsTracker />
      </body>
    </html>
  );
}
