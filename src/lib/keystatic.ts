import { createReader } from '@keystatic/core/reader';
import config from '@/keystatic.config';

export const reader = createReader(process.cwd(), config);

// Content is read at build time. A read error should fail the build, not
// silently publish old copy, so nothing here falls back to hard-coded data.
const byOrder = <T extends { entry: { order: number | null } }>(items: T[]) =>
  [...items].sort((a, b) => (a.entry.order ?? 0) - (b.entry.order ?? 0));

export const getProjects = async () =>
  byOrder((await reader.collections.projects.all()).filter((p) => !p.entry.hidden));
export const getSkills = async () => byOrder(await reader.collections.skills.all());
export const getExperience = async () => byOrder(await reader.collections.experience.all());
export const getEducation = async () => byOrder(await reader.collections.education.all());
export const getCertifications = async () => byOrder(await reader.collections.certifications.all());

export const getAbout = () => reader.singletons.about.readOrThrow();
export const getSettings = () => reader.singletons.settings.readOrThrow();
export const getExploring = () => reader.singletons.exploring.readOrThrow();

export type Project = Awaited<ReturnType<typeof getProjects>>[number];
export type CaseStudy = Project['entry']['caseStudy'];

export const shortTitle = (p: Project) => p.entry.shortTitle || p.entry.title;

export async function getSortedPosts() {
  const posts = await reader.collections.posts.all();
  return posts.sort((a, b) =>
    (b.entry.publishedAt ?? '').localeCompare(a.entry.publishedAt ?? '')
  );
}

export const getPostBySlug = (slug: string) => reader.collections.posts.read(slug);
