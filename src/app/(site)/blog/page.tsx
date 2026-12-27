import React from 'react';
import type { Metadata } from 'next';
import { NoteList } from '@/components/site/NoteList';
import { NewsletterBox } from '@/components/blog/NewsletterBox';
import { getSettings } from '@/lib/keystatic';
import { newsletterEnabled } from '@/lib/newsletter';
import { openGraph } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Notes',
  description: 'Notes by Sai Srikar on machine learning, AI engineering, retrieval, data science and software.',
  alternates: { canonical: '/blog' },
  openGraph: openGraph({ url: '/blog', title: 'Notes' }),
};

export default async function NotesPage() {
  const settings = await getSettings();
  return (
    <div className="wrap page">
      <header className="page-head">
        <h1>Notes</h1>
        <p>Machine learning, AI engineering, data and systems. Written while I work things out.</p>
      </header>
      <NoteList heading="h2" githubUrl={settings.githubUrl} />
      {newsletterEnabled && <NewsletterBox />}
    </div>
  );
}
