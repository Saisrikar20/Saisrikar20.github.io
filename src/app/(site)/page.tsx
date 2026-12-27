import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  getAbout,
  getCertifications,
  getEducation,
  getExperience,
  getExploring,
  getProjects,
  getSettings,
  getSkills,
  shortTitle,
} from '@/lib/keystatic';
import { heroSearch } from '@/lib/hero';
import { formatDate } from '@/lib/notes';
import { openGraph, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site';
import { GOOGLE_CLOUD_BADGES } from '@/content/badges';
import { CopyEmail } from '@/components/site/CopyEmail';
import { JsonLd } from '@/components/site/JsonLd';
import { NoteList } from '@/components/site/NoteList';
import { Projects } from '@/components/site/Projects';
import { RetrievalDemo } from '@/components/site/RetrievalDemo';
import { ArrowRight, ArrowUpRight, Download, GithubIcon, LinkedinIcon, Mail, TechIcon } from '@/components/site/icons';

export const metadata: Metadata = { alternates: { canonical: '/' }, openGraph: openGraph({ url: '/' }) };

function SectionHead({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="section-head">
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </div>
  );
}

export default async function HomePage() {
  const [projects, skills, experience, education, certs, about, exploring, settings] = await Promise.all([
    getProjects(),
    getSkills(),
    getExperience(),
    getEducation(),
    getCertifications(),
    getAbout(),
    getExploring(),
    getSettings(),
  ]);

  const [headline, ...rest] = settings.heroHeading.split(/(?<=\.)\s+/);

  const search = heroSearch(projects, settings.sampleQuestions);

  // A link to a project that was hidden or removed is dropped.
  const isLive = (url: string) =>
    !url.startsWith('/projects/') || projects.some((p) => url === `/projects/${p.slug}`);

  // A technology counts as used only where my own code uses it.
  const usedIn = (skill: string) =>
    projects
      .filter((p) => !p.entry.notMyCode.some((t) => t.toLowerCase() === skill.toLowerCase()))
      .filter((p) => p.entry.techStack.some((t) => t.toLowerCase() === skill.toLowerCase()))
      .map(shortTitle);
  const used = skills
    .map((g) => ({
      category: g.entry.category,
      items: g.entry.skills.map((name) => ({ name, where: usedIn(name) })).filter((s) => s.where.length > 0),
    }))
    .filter((g) => g.items.length > 0);
  const studied = skills.flatMap((g) => g.entry.skills).filter((s) => usedIn(s).length === 0);

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Person',
              '@id': `${SITE_URL}/#person`,
              name: SITE_NAME,
              alternateName: settings.name,
              url: SITE_URL,
              email: `mailto:${settings.email}`,
              jobTitle: 'AI/ML Associate',
              description: SITE_DESCRIPTION,
              address: { '@type': 'PostalAddress', addressLocality: 'Chennai', addressCountry: 'IN' },
              affiliation: [
                { '@type': 'CollegeOrUniversity', name: 'Rajalakshmi Engineering College' },
                { '@type': 'Organization', name: 'DEVS REC' },
              ],
              knowsAbout: ['Machine learning', 'Retrieval-augmented generation', 'Large language models', 'Data science'],
              sameAs: [settings.githubUrl, settings.linkedinUrl, settings.credlyUrl, settings.xUrl],
            },
            {
              '@type': 'WebSite',
              '@id': `${SITE_URL}/#website`,
              url: SITE_URL,
              name: SITE_NAME,
              description: SITE_DESCRIPTION,
              inLanguage: 'en',
              publisher: { '@id': `${SITE_URL}/#person` },
            },
          ],
        }}
      />

      <section id="home" className="hero wrap">
        <p className="hero-status">
          <span>{settings.heroEyebrow}</span>
          <span>Chennai, India</span>
        </p>
        <h1>
          {headline} <span>{rest.join(' ')}</span>
        </h1>
        <div className="hero-intro">
          <div className="hero-text">
            <p>{settings.heroSubtitle}</p>
            {settings.heroGoal && <p className="hero-goal">{settings.heroGoal}</p>}
          </div>
          <div>
            <div className="hero-actions">
              <Link href="/#projects" className="button">
                Explore My Work <ArrowRight />
              </Link>
              <a href="/resume.pdf" download="Sai_Srikar_B_Resume.pdf" className="button button-quiet">
                Download Resume <Download />
              </a>
            </div>
            <div className="hero-social">
              <a href={settings.githubUrl} target="_blank" rel="noopener noreferrer">
                <GithubIcon size={17} /> GitHub
              </a>
              <a href={settings.linkedinUrl} target="_blank" rel="noopener noreferrer">
                <LinkedinIcon size={17} /> LinkedIn
              </a>
              <a href={`mailto:${settings.email}`}>
                <Mail size={17} /> Email
              </a>
            </div>
          </div>
        </div>
        {search && <RetrievalDemo {...search} />}
      </section>

      <section id="about" className="section wrap about">
        <h2>{about.headline}</h2>
        <div className="about-text">
          {about.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <blockquote>
            <p>{about.statement}</p>
          </blockquote>
        </div>
        <dl className="facts">
          {about.facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="projects" className="section wrap">
        <SectionHead title="Selected Engineering Work">
          Experiments, systems and solutions built through engineering.
        </SectionHead>
        <Projects projects={projects} />
      </section>

      <section id="skills" className="section wrap side">
        <SectionHead title="Technologies I work with.">Each one is listed with the project where I used it.</SectionHead>
        <div className="skills">
          {used.map((group) => (
            <div key={group.category} className="skill-row">
              <h3>{group.category}</h3>
              <ul>
                {group.items.map((s) => (
                  <li key={s.name}>
                    <TechIcon name={s.name} />
                    <span>
                      <strong>{s.name}</strong>{' '}
                      <span>{s.where.length > 2 ? `${s.where.length} projects` : s.where.join(', ')}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="skill-row">
            <h3>Studied</h3>
            <p>{studied.join(', ')}. I have studied these or used them outside the projects on this page.</p>
          </div>
        </div>
      </section>

      <section id="experience" className="section wrap side">
        <SectionHead title="Experience and education" />
        <div>
        <ol className="timeline">
          {experience.map((x) => (
            <li key={x.slug}>
              <p className="timeline-date">{x.entry.period}</p>
              <div>
                <h3>{x.entry.role}</h3>
                <p className="timeline-place">
                  {x.entry.organisation}, {x.entry.location}
                </p>
                <p>{x.entry.summary}</p>
                <ul>
                  {x.entry.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
          {education.map((e, i) => (
            <li key={e.slug} data-minor={i > 0 || undefined}>
              <p className="timeline-date">{e.entry.period}</p>
              <div>
                <h3>{e.entry.degree}</h3>
                <p className="timeline-place">{e.entry.institution}</p>
                <p>
                  {[`${e.entry.score.replace(' / ', '\u00a0/\u00a0')}.`, e.entry.description].filter(Boolean).join(' ')}
                </p>
              </div>
            </li>
          ))}
        </ol>
        <p className="timeline-more">
          <Link href="/resume" className="link-strong">
            View the full resume <ArrowRight />
          </Link>
        </p>
        </div>
      </section>

      <section id="credentials" className="section wrap side">
        <SectionHead title="Learning, building and validating.">
          Certificates and badges, linked to the issuer wherever a public record exists.
        </SectionHead>
        <div>
          <ul className="certs">
            {certs.map((c) => (
              <li key={c.slug}>
                <span className="cert-title">
                  {c.entry.credentialUrl ? (
                    <a href={c.entry.credentialUrl} target="_blank" rel="noopener noreferrer">
                      {c.entry.title}
                      {'\u00a0'}
                      <ArrowUpRight />
                      <span className="sr-only">(verify)</span>
                    </a>
                  ) : (
                    c.entry.title
                  )}
                </span>
                <span className="cert-issuer">{c.entry.issuer}</span>
                <span className="cert-date">{c.entry.date}</span>
              </li>
            ))}
          </ul>
          <div className="badge-list">
            <h3>{GOOGLE_CLOUD_BADGES.length} Google Cloud skill badges</h3>
            <ul>
              {GOOGLE_CLOUD_BADGES.map((b) => (
                <li key={b.url}>
                  <a href={b.url} target="_blank" rel="noopener noreferrer">
                    {b.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="exploring" className="section wrap side">
        <SectionHead title="What I'm exploring now.">
          {exploring.updated ? `Updated ${formatDate(exploring.updated)}.` : undefined}
        </SectionHead>
        <ul className="exploring">
          {exploring.topics.map((t) => (
            <li key={t.title}>
              <h3>{t.title}</h3>
              <p>{t.detail}</p>
              {t.evidenceUrl && isLive(t.evidenceUrl) &&
                (t.evidenceUrl.startsWith('/') ? (
                  <Link href={t.evidenceUrl}>
                    {t.evidenceLabel} <ArrowRight />
                  </Link>
                ) : (
                  <a href={t.evidenceUrl} target="_blank" rel="noopener noreferrer">
                    {t.evidenceLabel} <ArrowUpRight />
                  </a>
                ))}
            </li>
          ))}
        </ul>
      </section>

      <section id="notes" className="section wrap side">
        <SectionHead title="Notes">Working things out in writing.</SectionHead>
        <NoteList limit={3} githubUrl={settings.githubUrl} />
      </section>

      <section id="contact" className="section wrap contact">
        <h2>Have an interesting problem to solve?</h2>
        <p>
          {settings.heroGoal ? `${settings.heroGoal} ` : ''}I&apos;m also open to technical discussions, collaborations, research opportunities and projects involving AI,
          machine learning and software engineering.
        </p>
        <div className="contact-email">
          <a href={`mailto:${settings.email}`}>{settings.email}</a>
          <CopyEmail email={settings.email} />
        </div>
        <ul className="contact-links">
          {[
            ['GitHub', settings.githubUrl],
            ['LinkedIn', settings.linkedinUrl],
            ['Credly', settings.credlyUrl],
            ['X', settings.xUrl],
            ['Instagram', settings.instagramUrl],
          ].map(([label, url]) => (
            <li key={label}>
              <a href={url} target="_blank" rel="noopener noreferrer">
                {label} <ArrowUpRight />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
