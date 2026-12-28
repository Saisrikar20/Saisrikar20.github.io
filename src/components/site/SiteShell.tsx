import React from 'react';
import Link from 'next/link';
import { IBM_Plex_Mono, Outfit, Syne } from 'next/font/google';
import { AnalyticsTracker } from '@/components/analytics/AnalyticsTracker';
import {
  getCertifications,
  getEducation,
  getExperience,
  getProjects,
  getSettings,
  getSkills,
} from '@/lib/keystatic';
import { ScrollEffects } from './ScrollEffects';
import { ThemeToggle } from './ThemeToggle';
import { ThemeRibbons } from './ThemeRibbons';
import { TerminalTrigger, type TerminalData } from './TerminalModal';
import { AI_RELEVANT_SKILLS } from '@/lib/aiSkills';
import './site.css';

const sans = Outfit({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const display = Syne({ subsets: ['latin'], variable: '--font-display', display: 'swap' });
const mono = IBM_Plex_Mono({ subsets: ['latin'], weight: '400', variable: '--font-mono', display: 'swap', preload: false });

// Runs before first paint: defaults to dark mode and resets homepage reloads to #home.
const bootScript = `try{var d=document.documentElement,t=localStorage.getItem('theme');d.dataset.theme=t==='light'?'light':'dark';var nav=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];if(location.pathname==='/'&&nav&&nav.type==='reload'){if('scrollRestoration' in history)history.scrollRestoration='manual';if(location.hash)history.replaceState(null,'','/');window.scrollTo(0,0);}}catch(e){}`;

/** The whole public document: used by the site layout and by the 404 page. */
export async function SiteShell({ children }: { children: React.ReactNode }) {
  const [settings, projects, skills, certs, experience, education] = await Promise.all([
    getSettings(),
    getProjects(),
    getSkills(),
    getCertifications(),
    getExperience(),
    getEducation(),
  ]);

  const terminalData: TerminalData = {
    name: settings.name,
    subtitle: settings.heroSubtitle,
    email: settings.email,
    projects: projects.map(({ slug, entry: p }) => ({
      slug,
      title: p.title,
      tagline: p.tagline,
      featured: p.featured !== false,
      url: p.liveUrl || p.sourceUrl || undefined,
    })),
    aiSkills: skills.flatMap((g) => g.entry.skills.filter((s) => AI_RELEVANT_SKILLS.has(s))),
    allSkillGroups: skills.map((g) => ({
      category: g.entry.category,
      skills: [...g.entry.skills],
    })),
    certs: certs
      .filter(({ slug }) => slug !== 'google-cloud-badges' && slug !== 'snowflake-data-warehousing')
      .map(({ entry: c }) => ({
        title: c.title,
        issuer: c.issuer,
        date: c.date,
        url: c.credentialUrl || undefined,
      })),
    experience: [
      ...education.map(({ entry: e }) => ({
        title: e.degree,
        place: e.institution,
        period: e.period,
      })),
      ...experience
        .slice()
        .reverse()
        .map(({ entry: e }) => ({
          title: e.role,
          place: e.organisation,
          period: e.period,
        })),
    ],
  };

  return (
    <html lang="en" data-theme="dark" className={`${sans.variable} ${display.variable} ${mono.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <ThemeRibbons />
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
            <TerminalTrigger data={terminalData} />
            <ThemeToggle />
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="footer">
          <div className="wrap footer-inner">
            <span>© {new Date().getFullYear()} Sai Srikar</span>
            <span className="footer-tagline">
              Let&apos;s connect <i aria-hidden="true" /> Build <i aria-hidden="true" /> Innovate
            </span>
          </div>
        </footer>
        <AnalyticsTracker />
      </body>
    </html>
  );
}
