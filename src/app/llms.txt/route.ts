import { NextResponse } from 'next/server';
import {
  getAbout,
  getBadges,
  getCertifications,
  getEducation,
  getExperience,
  getProjects,
  getSettings,
  getSkills,
  getSortedPosts,
} from '@/lib/keystatic';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site';

export const revalidate = 3600;

export async function GET() {
  const [settings, about, projects, skills, experience, education, certs, badges, posts] =
    await Promise.all([
      getSettings(),
      getAbout(),
      getProjects(),
      getSkills(),
      getExperience(),
      getEducation(),
      getCertifications(),
      getBadges(),
      getSortedPosts(),
    ]);

  const lines: string[] = [
    `# ${settings.name || SITE_NAME}`,
    '',
    `> ${settings.heroSubtitle || SITE_DESCRIPTION}`,
    '',
    `- Website: ${SITE_URL}`,
    `- Email: ${settings.email}`,
    settings.githubUrl ? `- GitHub: ${settings.githubUrl}` : '',
    settings.linkedinUrl ? `- LinkedIn: ${settings.linkedinUrl}` : '',
    settings.credlyUrl ? `- Credly: ${settings.credlyUrl}` : '',
    settings.xUrl ? `- X: ${settings.xUrl}` : '',
    `- Resume: ${SITE_URL}/resume.pdf`,
    '',
    '## About',
    '',
    about.paragraph1,
    about.paragraph2 ? `\n${about.paragraph2}` : '',
    about.learning ? `\nCurrently exploring: ${about.learning}` : '',
    '',
    '## Selected Projects',
    '',
    ...projects.map(({ entry: p }) => {
      const links = [p.liveUrl ? `Live: ${p.liveUrl}` : '', p.sourceUrl ? `Source: ${p.sourceUrl}` : '']
        .filter(Boolean)
        .join(' | ');
      return `- **${p.title}** (${p.tagline}): ${p.description} Stack: ${p.techStack.join(', ')}${links ? ` (${links})` : ''}`;
    }),
    '',
    '## Experience & Education',
    '',
    ...experience.map(
      ({ entry: e }) => `- **${e.role}** at ${e.organisation} (${e.period}): ${e.description}`,
    ),
    ...education.map(
      ({ entry: e }) =>
        `- **${e.degree}** — ${e.institution} (${e.period})${e.score ? ` · ${e.score}` : ''}`,
    ),
    '',
    '## Technical Skills',
    '',
    ...skills.map(({ entry: s }) => `- **${s.category}:** ${s.skills.join(', ')}`),
    '',
    '## Certifications & Badges',
    '',
    ...certs.map(
      ({ entry: c }) =>
        `- **${c.title}** — ${c.issuer} (${c.date})${c.credentialUrl ? ` · ${c.credentialUrl}` : ''}`,
    ),
    `- **Cloud Skill Badges (${badges.length}):** ${badges.map(({ entry: b }) => b.title).join(', ')}`,
    '',
    '## Blog Notes',
    '',
    ...posts.map(
      ({ slug, entry: p }) =>
        `- [${p.title}](${SITE_URL}/blog/${slug})${p.summary ? `: ${p.summary}` : ''}`,
    ),
    '',
  ].filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''));

  return new NextResponse(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
