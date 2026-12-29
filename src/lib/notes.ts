import { readFile } from 'fs/promises';
import path from 'path';

export type TocHeading = {
  id: string;
  text: string;
  level: number;
};

/** Converts a heading text string into a stable URL anchor ID. */
export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

type WalkableNode = {
  type?: string;
  attributes?: Record<string, unknown>;
  children?: WalkableNode[];
  walk?: () => Iterable<WalkableNode>;
};

export function nodePlainText(node: WalkableNode): string {
  if (typeof node.attributes?.content === 'string') return node.attributes.content;
  if (!Array.isArray(node.children)) return '';
  return node.children.map(nodePlainText).join('');
}

/** Extracts top-level section headings from a Markdoc AST for the article outline. */
export function extractHeadings(rawNode: unknown): TocHeading[] {
  const root = rawNode as WalkableNode | null;
  if (!root || typeof root.walk !== 'function') return [];
  const list: TocHeading[] = [];
  for (const n of root.walk()) {
    if (n.type === 'heading') {
      const text = nodePlainText(n).trim();
      const id = slugifyHeading(text);
      const level = Number(n.attributes?.level ?? 2);
      if (text && id) list.push({ id, text, level });
    }
  }
  return list;
}

/** Minutes to read a post, at 220 words a minute, counted from its source file. */
export async function readingTime(slug: string) {
  const raw = await readFile(path.join(process.cwd(), 'content/posts', `${slug}.mdoc`), 'utf-8');
  const body = raw.replace(/^---[\s\S]*?\n---/, '');
  return Math.max(1, Math.round((body.match(/\S+/g)?.length ?? 0) / 220));
}

export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
