import React from 'react';
import Link from 'next/link';
import { getSortedPosts } from '@/lib/keystatic';
import { formatDate, readingTime } from '@/lib/notes';
import { NOTE_CATEGORIES } from '@/lib/site';
import { ArrowUpRight } from './icons';

export async function NoteList({ limit, heading: Heading = 'h3', githubUrl }: { limit?: number; heading?: 'h2' | 'h3'; githubUrl: string }) {
  const posts = (await getSortedPosts()).slice(0, limit);

  if (posts.length === 0) {
    return (
      <div className="notes-empty">
        <p>No notes published yet. Until there are, my working is in the repositories.</p>
        <a href={githubUrl} target="_blank" rel="noopener noreferrer" className="link-strong">
          See the code on GitHub <ArrowUpRight />
        </a>
      </div>
    );
  }

  const times = await Promise.all(posts.map((p) => readingTime(p.slug)));

  return (
    <ul className="notes">
      {posts.map((p, i) => (
        <li key={p.slug}>
          <article>
            <p className="note-meta">
              {p.entry.publishedAt && <time dateTime={p.entry.publishedAt}>{formatDate(p.entry.publishedAt)}</time>}
              <span>{NOTE_CATEGORIES[p.entry.category] ?? p.entry.category}</span>
              <span>{times[i]} min read</span>
            </p>
            <div>
              <Heading>
                <Link href={`/blog/${p.slug}`}>{p.entry.title}</Link>
              </Heading>
              <p>{p.entry.summary}</p>
            </div>
          </article>
        </li>
      ))}
    </ul>
  );
}
