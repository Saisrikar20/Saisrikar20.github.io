import type { Project } from './keystatic';
import { shortTitle } from './keystatic';
import { createIndex, type Passage } from './retrieval';

const MAX_ROWS = 8;

/** What the hero searches: the first projects on the site, in their own words. */
export function heroSearch(projects: Project[], questions: readonly string[]) {
  const passages: Passage[] = projects.slice(0, MAX_ROWS).map((p) => ({
    id: p.slug,
    title: shortTitle(p),
    kind: p.entry.kind,
    text: p.entry.searchText || p.entry.description || p.entry.problem,
    href: `/projects/${p.slug}`,
  }));
  if (!passages.length) return null;
  const index = createIndex(passages);
  const answered = questions.filter((q) => index.search(q).some((h) => h.score > 0));
  return { passages, questions: answered.length ? answered : [`What is ${passages[0].title}?`] };
}
