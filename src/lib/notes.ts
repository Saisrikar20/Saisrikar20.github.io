import { readFile } from 'fs/promises';
import path from 'path';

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
