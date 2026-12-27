import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProjects } from '@/lib/keystatic';
import { PROJECT_CATEGORIES, SITE_NAME, SITE_URL } from '@/lib/site';
import { ArchitectureDiagram } from '@/components/site/ArchitectureDiagram';
import { projectVisual } from '@/components/site/figures';
import { Picture } from '@/components/site/Picture';
import { CodeSnippet } from '@/components/site/CodeSnippet';
import { JsonLd } from '@/components/site/JsonLd';
import { ProjectLinks } from '@/components/site/Projects';
import { ArrowRight } from '@/components/site/icons';

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = (await getProjects()).find((p) => p.slug === slug);
  if (!project) return {};
  const { title, problem, tagline } = project.entry;
  const images = [{ url: `/og/${slug}.png`, width: 1200, height: 630, alt: tagline ? `${title}: ${tagline}` : title }];
  return {
    title: `${title}, case study`,
    description: [tagline ? `${title}: ${tagline}.` : `${title}.`, problem].filter(Boolean).join(' '),
    alternates: { canonical: `/projects/${slug}` },
    openGraph: { type: 'article', title, description: problem, url: `/projects/${slug}`, images },
    twitter: { card: 'summary_large_image', title, description: problem, images },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const projects = await getProjects();
  const at = projects.findIndex((p) => p.slug === slug);
  if (at < 0) notFound();

  const project = projects[at];
  const next = projects[(at + 1) % projects.length];
  const { title, tagline, status, techStack, sourceUrl, categories, role, result, caseStudy: study } = project.entry;
  const visual = projectVisual(project);
  const area = PROJECT_CATEGORIES.filter((c) => categories.includes(c.value)).map((c) => c.label).join(', ');
  const facts = [
    ['Type', tagline],
    ['Area', area],
    ['Status', status],
    ['My role', study.role || role],
    ['Result', result],
  ].filter(([, value]) => value);

  // Only the parts that are filled in get a heading and a place in the side list.
  const has = {
    problem: study.problem,
    why: study.why,
    architecture: study.architecture || study.steps.length || study.diagram.nodes.length || study.screenshot.file,
    technologies: study.technologies.length,
    challenges: study.challenges.length,
    decisions: study.decisions.length,
    results: study.results.summary || study.results.rows.length,
    limits: study.limits.length,
  };
  const sections = (
    [
      ['problem', 'Problem'],
      ['why', 'Why I built it'],
      ['architecture', 'Architecture'],
      ['technologies', 'Technologies'],
      ['challenges', 'Challenges'],
      ['decisions', 'Decisions'],
      ['results', 'Results'],
      ['limits', 'Known limits'],
    ] as const
  ).filter(([id]) => has[id]);

  return (
    <article className="case wrap">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: title,
          description: project.entry.description,
          url: `${SITE_URL}/projects/${project.slug}`,
          keywords: techStack.join(', '),
          author: { '@type': 'Person', '@id': `${SITE_URL}/#person`, name: SITE_NAME },
          ...(sourceUrl && { isBasedOn: sourceUrl }),
        }}
      />

      <header className="case-head">
        <Link href="/#projects" className="back">
          All projects
        </Link>
        <h1>{title}</h1>
        <p className="case-overview">{project.entry.description}</p>
        <ProjectLinks project={project} caseStudy={false} />
        {facts.length > 0 && <dl className="facts case-facts">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>}
      </header>

      {visual?.onPage && <div className="case-figure">{visual.node}</div>}

      {sections.length > 0 && <div className="case-body">
        <nav className="case-nav" aria-label="On this page">
          <ul>
            {sections.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`}>{label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="case-sections">
          {has.problem ? (
          <section id="problem">
            <h2>What problem does it solve?</h2>
            <p className="case-lead">{study.problem}</p>
          </section>
          ) : null}

          {has.why ? (
          <section id="why">
            <h2>Why did I build it?</h2>
            <p>{study.why}</p>
          </section>
          ) : null}

          {has.architecture ? (
          <section id="architecture">
            <h2>What architecture did I choose?</h2>
            {study.architecture && <p>{study.architecture}</p>}
            {study.diagram.nodes.length > 0 && <ArchitectureDiagram diagram={study.diagram} />}
            <ol className="flow">
              {study.steps.map((s) => (
                <li key={s.name}>
                  <strong>{s.name}</strong>
                  <p>{s.detail}</p>
                </li>
              ))}
            </ol>
            <Picture {...study.screenshot} sizes="(min-width: 1000px) 980px, 100vw" />
          </section>
          ) : null}

          {has.technologies ? (
          <section id="technologies">
            <h2>What technologies did I use?</h2>
            <dl className="details">
              {study.technologies.map((t) => (
                <div key={t.name}>
                  <dt>{t.name}</dt>
                  <dd>{t.use}</dd>
                </div>
              ))}
            </dl>
          </section>
          ) : null}

          {has.challenges ? (
          <section id="challenges">
            <h2>What was hard?</h2>
            {study.challenges.map((c) => (
              <div key={c.title} className="challenge">
                <h3>{c.title}</h3>
                <p>{c.challenge}</p>
                <p className="challenge-solution">{c.solution}</p>
                {c.snippet.code && <CodeSnippet {...c.snippet} />}
              </div>
            ))}
          </section>
          ) : null}

          {has.decisions ? (
          <section id="decisions">
            <h2>What did I decide, and at what cost?</h2>
            {study.decisions.map((d) => (
              <div key={d.title} className="decision">
                <h3>{d.title}</h3>
                <p>{d.body}</p>
                {d.cost && (
                  <p className="decision-cost">
                    <strong>Cost</strong> {d.cost}
                  </p>
                )}
                {d.snippet.code && <CodeSnippet {...d.snippet} />}
              </div>
            ))}
          </section>
          ) : null}

          {has.results ? (
          <section id="results">
            <h2>What were the results?</h2>
            <p>{study.results.summary}</p>
            <dl className="results">
              {study.results.rows.map((r) => (
                <div key={r.label} data-unmeasured={r.value.startsWith('Not ')}>
                  <dt>{r.label}</dt>
                  <dd>
                    {r.value}
                    {r.note && <span>{r.note}</span>}
                  </dd>
                </div>
              ))}
            </dl>
            {study.results.source && <p className="results-source">Source: {study.results.source}</p>}
          </section>
          ) : null}

          {has.limits ? (
          <section id="limits">
            <h2>Known limits</h2>
            <ul className="limits">
              {study.limits.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </section>
          ) : null}
        </div>
      </div>}

      {next !== project && <Link href={`/projects/${next.slug}`} className="case-next">
        <span>Next project</span>
        <strong>
          {next.entry.title} <ArrowRight />
        </strong>
        <span>{next.entry.problem}</span>
      </Link>}
    </article>
  );
}
