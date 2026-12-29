import React from 'react';
import type { Metadata } from 'next';
import { getAbout, getBadges, getCertifications, getEducation, getExperience, getProjects, getSettings, getSkills } from '@/lib/keystatic';
import { openGraph, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site';
import { FileText } from 'lucide-react';
import {
  CredlyIcon,
  GithubIcon,
  LeetCodeIcon,
  LinkedinIcon,
  XIcon,
} from '@/components/ui/BrandIcons';
import { SkillSphere } from '@/components/site/SkillSphere';
import { BadgeRow } from '@/components/site/BadgeRow';
import { SelectedWork } from '@/components/site/SelectedWork';
import { ExperienceTree, type TimelineNode } from '@/components/site/ExperienceTree';
import { GitHubHeatmap } from '@/components/site/GitHubHeatmap';
import { CertificateShowcase, type CredentialItem } from '@/components/site/CertificateShowcase';
import StrokeText from '@/components/site/StrokeText';
import GlassIcons from '@/components/site/GlassIcons';
import { JsonLd } from '@/components/site/JsonLd';
import { ArrowRight, ArrowUpRight } from '@/components/site/icons';

export const metadata: Metadata = { alternates: { canonical: '/' }, openGraph: openGraph({ url: '/' }) };

const CERT_CAROUSEL = [
  {
    slug: 'google-cybersecurity',
    title: 'Google Cybersecurity Professional Certificate',
    issuer: 'Google / Coursera',
    image: '/certs/Screenshot 2026-04-19 152548.png',
    url: 'https://coursera.org/verify/professional-cert/0XWXRWJFNFPE',
  },
  {
    slug: 'python-ds-ai',
    title: 'Python for Data Science, AI & Development',
    issuer: 'IBM / Coursera',
    image: '/certs/Screenshot 2026-04-19 152940.png',
    url: 'https://coursera.org/verify/S802B43AZZ41',
  },
  {
    slug: 'ethical-hacking-kali',
    title: 'Ethical Hacking with Kali Linux',
    issuer: 'IBM / Coursera',
    image: '/certs/Screenshot 2026-04-19 152916.png',
    url: 'https://coursera.org/verify/KV1Y6TWUB2SL',
  },
  {
    slug: 'intro-ai-linkedin',
    title: 'Introduction to Artificial Intelligence',
    issuer: 'LinkedIn Learning',
    image: '/certs/Screenshot 2026-04-19 153417.png',
    url: '',
  },
  {
    slug: 'ml-calculus-linkedin',
    title: 'Machine Learning Foundations: Calculus',
    issuer: 'LinkedIn Learning',
    image: '/certs/Screenshot 2026-04-19 153450.png',
    url: '',
  },
  {
    slug: 'ethical-hacking-principles',
    title: 'Introduction to Ethical Hacking Principles',
    issuer: 'SkillUp / Coursera',
    image: '/certs/Screenshot 2026-04-19 152652.png',
    url: 'https://coursera.org/verify/W7RS6DT6KFSJ',
  },
];

const CERT_IMAGE_MAP: Record<string, string> = {
  'google-cybersecurity': '/certs/Screenshot 2026-04-19 152548.png',
  'ibm-python-ds-ai': '/certs/Screenshot 2026-04-19 152940.png',
  'ibm-ethical-hacking-kali': '/certs/Screenshot 2026-04-19 152916.png',
  'linkedin-intro-ai': '/certs/Screenshot 2026-04-19 153417.png',
  'ml-foundations-calculus': '/certs/Screenshot 2026-04-19 153450.png',
  'skillup-ethical-hacking': '/certs/Screenshot 2026-04-19 152652.png',
};

const BADGE_CERT_SLUGS = new Set(['google-cloud-badges', 'snowflake-data-warehousing']);

function issuerGroupFor(issuer: string): CredentialItem['issuerGroup'] {
  const s = issuer.toLowerCase();
  if (s.includes('google')) return 'Google';
  if (s.includes('ibm')) return 'IBM';
  if (s.includes('snowflake')) return 'Snowflake';
  if (s.includes('linkedin')) return 'LinkedIn';
  return 'Cisco & Other';
}

export default async function HomePage() {
  const [projects, skills, experience, education, certs, badges, about, settings] = await Promise.all([
    getProjects(),
    getSkills(),
    getExperience(),
    getEducation(),
    getCertifications(),
    getBadges(),
    getAbout(),
    getSettings(),
  ]);

  // The name in the heading carries the one accent colour.
  const [greeting, name] = settings.heroHeading.split(/(?=Sai Srikar)/);
  const visibleCerts = certs.filter(({ slug }) => !BADGE_CERT_SLUGS.has(slug));
  const certItems: CredentialItem[] = visibleCerts.map(({ slug, entry: c }) => ({
    id: `cert-${slug}`,
    kind: 'certificate',
    title: c.title,
    issuer: c.issuer,
    issuerGroup: issuerGroupFor(c.issuer),
    date: c.date,
    description: c.description || undefined,
    image: CERT_IMAGE_MAP[slug],
    url: c.credentialUrl || undefined,
  }));
  const badgeItems: CredentialItem[] = badges.map(({ slug, entry: b }) => {
    const [rawIssuer, rawDate] = b.issuer.split('·').map((s) => s.trim());
    return {
      id: `badge-${slug}`,
      kind: 'badge',
      title: b.title,
      issuer: rawIssuer || b.issuer,
      issuerGroup: issuerGroupFor(b.issuer),
      date: rawDate || '',
      image: b.image,
      url: b.url || undefined,
    };
  });
  const allCredentials: CredentialItem[] = [...certItems, ...badgeItems];
  const featuredIds = [
    'cert-google-cybersecurity',
    'cert-ibm-python-ds-ai',
    'badge-snowflake-hands-on-essentials-data-warehousing',
  ];
  const featuredCredentials = featuredIds
    .map((id) => allCredentials.find((item) => item.id === id))
    .filter((item): item is CredentialItem => Boolean(item));
  const previewThumbs = badgeItems.slice(0, 4);
  const highlightsFor = (slug: string): string[] => {
    if (slug === 'ai-ml-associate') {
      return [
        'Built the DEVs P2P peer-to-peer student learning platform (learn.devsrec.com).',
        'Mentor the club AI and Machine Learning track across campus workshops and builds.',
        'Engineered HackMentor AI prompt-injection firewall, presentation parser, and evaluation workspace.',
      ];
    }
    if (slug === 'mitsuba-internship') {
      return [
        'One-month engineering internship focused on AI and software engineering (Dec 1 – Dec 31, 2026).',
      ];
    }
    if (slug === 'btech-ai-ds') {
      return [
        'B.Tech in Artificial Intelligence and Data Science at Rajalakshmi Engineering College, Chennai.',
        'CGPA 8.98 / 10 after semester 2.',
      ];
    }
    if (slug === 'cbse-class-12') {
      return ['Velammal New Gen School, Chennai (2023 – 2025).', '472 / 500 board aggregate with full marks in Computer Science.'];
    }
    return ['Velammal New Gen School, Chennai (2017 – 2023).', '457 / 500 secondary board aggregate.'];
  };

  // Ordered oldest (left) -> newest (right) along the landscape branching trunk.
  const timelineNodes: TimelineNode[] = [
    ...experience.map(({ slug, entry: e }) => ({
      slug,
      kind: 'Experience' as const,
      isExp: true,
      period: e.period,
      title: e.role,
      place: e.organisation,
      score: '',
      description: e.description,
      highlights: highlightsFor(slug),
    })),
    ...education.map(({ slug, entry: e }) => ({
      slug,
      kind: 'Education' as const,
      isExp: false,
      period: e.period,
      title: e.degree,
      place: e.institution,
      score: e.score,
      description: e.description,
      highlights: highlightsFor(slug),
    })),
  ].reverse();
  const social = [
    { label: 'GitHub', url: settings.githubUrl, handle: '@Saisrikar20', color: '#6e7681', icon: <GithubIcon size={28} /> },
    { label: 'LinkedIn', url: settings.linkedinUrl, handle: 'Sai Srikar B', color: '#0a66c2', icon: <LinkedinIcon size={28} /> },
    { label: 'Credly', url: settings.credlyUrl, handle: `${badges.length} cloud badges`, color: '#ff6b00', icon: <CredlyIcon size={28} /> },
    { label: 'LeetCode', url: 'https://leetcode.com/u/saisrikar07/', handle: '@saisrikar07', color: '#ffa116', icon: <LeetCodeIcon size={26} /> },
    { label: 'X', url: settings.xUrl, handle: '@saisrikar07', color: '#71717a', icon: <XIcon size={24} /> },
  ].filter((item) => Boolean(item.url));

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: SITE_URL, name: SITE_NAME, description: SITE_DESCRIPTION },
            { '@type': 'Person', '@id': `${SITE_URL}/#person`, name: SITE_NAME, url: SITE_URL, sameAs: social.map((s) => s.url) },
          ],
        }}
      />

      <section id="home" className="hero">
        <div className="wrap hero-main">
          <h1>
            <StrokeText
              text={greeting.trim()}
              className="stroke-hero-line"
              strokeColor="var(--text)"
              fillColor="var(--text)"
              strokeWidth={1.35}
              drawDuration={1.1}
              fillDelay={0.08}
              stagger={0.045}
              hoverRedraw
            />
            {name && (
              <span className="accent stroke-hero-line">
                <StrokeText
                  text={name}
                  strokeColor="var(--accent)"
                  fillColor="var(--accent)"
                  strokeWidth={1.4}
                  drawDuration={1.25}
                  fillDelay={0.12}
                  initialDelay={0.18}
                  stagger={0.045}
                  shadow
                  shadowColor="var(--accent)"
                  hoverRedraw
                />
              </span>
            )}
          </h1>
          <p className="lead hero-enter" style={{ '--d': '280ms' } as React.CSSProperties}>
            {settings.heroSubtitle}
          </p>
          <div className="actions hero-enter" style={{ '--d': '380ms' } as React.CSSProperties}>
            <a href="#work" className="button">
              View my work <ArrowRight />
            </a>
            <div className="actions-secondary">
              <a href="/resume.pdf" target="_blank" className="link">
                <FileText size={18} strokeWidth={1.75} aria-hidden="true" /> Resume <ArrowUpRight />
              </a>
              <a href={settings.githubUrl} target="_blank" rel="noopener noreferrer" className="link muted">
                <GithubIcon size={18} /> GitHub <ArrowUpRight />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="work" className="wrap">
        <h2 data-reveal="">Selected work</h2>
        <SelectedWork
          projects={projects.map(({ slug, entry: p }) => ({
            slug,
            title: p.title,
            tagline: p.tagline,
            description: p.description,
            techStack: p.techStack,
            liveUrl: p.liveUrl || null,
            sourceUrl: p.sourceUrl || null,
            featured: p.featured !== false,
          }))}
        />
        <GitHubHeatmap githubUrl={settings.githubUrl} />
      </section>

      <section id="about" className="wrap">
        <div className="about-two-col">
          <div className="about-left" data-reveal="">
            <div className="about-left-top">
              <span className="about-kicker">{about.headline}</span>
              <h2 className="about-manifesto">
                I like to know what happens{' '}
                <span className="accent stroke-hero-line">
                  <StrokeText
                    text="underneath."
                    trigger="scroll"
                    strokeColor="var(--accent)"
                    fillColor="var(--accent)"
                    strokeWidth={1.45}
                    drawDuration={0.85}
                    fillDelay={0.05}
                    letterSpacing={-3.5}
                    hoverRedraw
                  />
                </span>
              </h2>
              <p className="about-lead">{about.paragraph1}</p>
              {(() => {
                const aboutNote = about.paragraph2.replace(/^I like to know what happens underneath\.?\s*/i, '').trim();
                return aboutNote ? <p className="about-note">{aboutNote}</p> : null;
              })()}
            </div>

            <div className="about-left-foot">
              <dl className="about-facts">
                <div><dt>Based in</dt><dd>Chennai, India</dd></div>
                <div><dt>Graduating</dt><dd>2029</dd></div>
                <div><dt>Degree</dt><dd>B.Tech AI &amp; DS</dd></div>
              </dl>
            </div>
          </div>

          <div className="about-right" data-reveal="" style={{ '--d': '100ms' } as React.CSSProperties}>
            <SkillSphere
              groups={skills.map((g) => ({
                slug: g.slug,
                category: g.entry.category,
                skills: g.entry.skills,
              }))}
            />
          </div>
        </div>
      </section>

      <section id="experience" className="wrap">
        <h2 data-reveal="">Experience and education</h2>
        <ExperienceTree nodes={timelineNodes} />
      </section>

      <section id="certificates" className="wrap">
        <h2 data-reveal="">Certificates &amp; badges</h2>
        <BadgeRow badges={CERT_CAROUSEL} />
        <CertificateShowcase
          featured={featuredCredentials}
          allItems={allCredentials}
          previewThumbs={previewThumbs}
        />
      </section>

      <section id="contact" className="wrap" data-reveal="">
        <div className="contact-hero">
          <h2>
            Let&apos;s build something
            <span className="accent stroke-hero-line">
              <StrokeText
                text="together."
                trigger="scroll"
                strokeColor="var(--accent)"
                fillColor="var(--accent)"
                strokeWidth={1.4}
                drawDuration={1.15}
                fillDelay={0.1}
                letterSpacing={-4}
                shadow
                shadowColor="var(--accent)"
                hoverRedraw
              />
            </span>
          </h2>
          <p className="contact-sub">
            Open to AI &amp; ML engineering collaborations, applied systems projects, and research opportunities.
          </p>
          <div className="contact-email-row">
            <a href={`mailto:${settings.email}`} className="contact-email-link">
              <span className="email">{settings.email}</span>
            </a>
            <span className="contact-divider" aria-hidden="true" />
            <a href={`mailto:${settings.email}`} className="contact-drop">
              Drop me an email <ArrowUpRight />
            </a>
          </div>
        </div>

        <div className="contact-glass-wrap">
          <GlassIcons
            items={social.map(({ label, url, handle, color, icon }) => ({
              label,
              handle,
              href: url,
              color,
              icon,
            }))}
            size={82}
            gap={66}
            roundness={0.6}
            refraction={0.8}
            bevel={0.6}
            dispersion={0}
            frost={0.2}
            shine={0.85}
            tint="#dfdfdf"
            tintOpacity={0.2}
            iconColor="#ffffff"
            plate="tilt"
            tilt={30}
            spread={0.5}
            hover="press"
            parallax={1}
            labels="hover"
            intro
            theme="auto"
          />
        </div>
      </section>
    </>
  );
}
