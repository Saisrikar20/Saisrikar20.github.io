import React from 'react';
import { Inter, JetBrains_Mono, Sora } from 'next/font/google';
import { AnalyticsTracker } from '@/components/analytics/AnalyticsTracker';
import { Header } from './Header';
import { Footer } from './Footer';
import { getProjects, getSettings } from '@/lib/keystatic';
import './site.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const sora = Sora({ subsets: ['latin'], variable: '--font-sora', display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap', preload: false });

// Runs before first paint so a saved light theme never flashes dark.
const themeScript = `try{if(localStorage.getItem('site-theme')==='light'){document.documentElement.dataset.theme='light';document.querySelector('meta[name="theme-color"]')?.setAttribute('content','#F7F8FA')}}catch(e){}`;

/** The whole public document: used by the site layout and by the 404 page. */
export async function SiteShell({ children }: { children: React.ReactNode }) {
  const [settings, projects] = await Promise.all([getSettings(), getProjects()]);

  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${inter.variable} ${sora.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Header
          githubUrl={settings.githubUrl}
          linkedinUrl={settings.linkedinUrl}
          projects={projects.map((p) => ({ title: p.entry.title, href: `/projects/${p.slug}` }))}
        />
        <main id="main">{children}</main>
        <Footer settings={settings} />
        <AnalyticsTracker />
      </body>
    </html>
  );
}
