import React from 'react';
import Link from 'next/link';
import type { Project } from '@/lib/keystatic';
import { projectVisual } from './figures';
import { ProjectFilter } from './ProjectFilter';
import { ArrowRight, ArrowUpRight } from './icons';

export function ProjectLinks({ project, caseStudy = true }: { project: Project; caseStudy?: boolean }) {
  const { title, sourceUrl, liveUrl } = project.entry;
  return (
    <div className="project-links">
      {caseStudy && (
        <Link href={`/projects/${project.slug}`} className="link-strong">
          {project.entry.caseStudy.problem ? 'Case study' : 'Details'}
          <span className="sr-only">: {title}</span> <ArrowRight />
        </Link>
      )}
      {liveUrl && (
        <a href={liveUrl} target="_blank" rel="noopener noreferrer">
          Live demo<span className="sr-only"> of {title}</span> <ArrowUpRight />
        </a>
      )}
      {sourceUrl && (
        <a href={sourceUrl} target="_blank" rel="noopener noreferrer">
          GitHub<span className="sr-only"> repository for {title}</span> <ArrowUpRight />
        </a>
      )}
    </div>
  );
}

export const Stack = ({ items }: { items: readonly string[] }) => (
  <ul className="stack" aria-label="Technology">
    {items.map((t) => (
      <li key={t}>{t}</li>
    ))}
  </ul>
);

export function Projects({ projects }: { projects: Project[] }) {
  return (
    <ProjectFilter used={projects.flatMap((p) => [...p.entry.categories])}>
      {projects.map((p) => {
        const { title, tagline, status, problem, description, techStack, categories, featured, role, challenge, fix, result } = p.entry;
        const visual = featured ? projectVisual(p) : null;
        return (
          <article key={p.slug} className="project" data-slug={p.slug} data-layout={visual?.layout ?? 'row'} data-categories={categories.join(' ')}>
            <div className="project-head">
              <div>
                <h3>
                  <Link href={`/projects/${p.slug}`}>{title}</Link>
                </h3>
                <p className="project-meta">
                  {tagline && <span>{tagline}</span>}
                  {role && <span>{role}</span>}
                  {status && <span>{status}</span>}
                </p>
              </div>
              {problem && <p className="project-problem">{problem}</p>}
            </div>
            {visual?.node}
            <div className="project-foot">
              {challenge || result ? (
                <dl className="project-notes">
                  {challenge && (
                    <div>
                      <dt>Problem solved</dt>
                      <dd>
                        {challenge} <span className="project-fix">{fix}</span>
                      </dd>
                    </div>
                  )}
                  {result && (
                    <div>
                      <dt>Result</dt>
                      <dd>{result}</dd>
                    </div>
                  )}
                </dl>
              ) : (
                <p className="project-notes">{description}</p>
              )}
              <div className="project-tail">
                {techStack.length > 0 && <Stack items={techStack} />}
                <ProjectLinks project={p} />
              </div>
            </div>
          </article>
        );
      })}
    </ProjectFilter>
  );
}
