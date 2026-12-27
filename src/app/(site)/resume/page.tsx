import React from 'react';
import type { Metadata } from 'next';
import { openGraph } from '@/lib/site';
import { Download, ArrowUpRight } from '@/components/site/icons';

export const metadata: Metadata = {
  title: 'Resume',
  description: 'View or download the resume of Sai Srikar, AI & Data Science undergraduate.',
  alternates: { canonical: '/resume' },
  openGraph: openGraph({ url: '/resume', title: 'Resume' }),
};

export default function ResumePage() {
  return (
    <div className="wrap page">
      <header className="page-head resume-head">
        <div>
          <h1>Resume</h1>
          <p>One page, as a PDF.</p>
        </div>
        <div className="hero-actions">
          <a href="/resume.pdf" download="Sai_Srikar_B_Resume.pdf" className="button">
            Download <Download />
          </a>
          <a href="/resume.pdf" target="_blank" rel="noopener" className="button button-quiet">
            Open in a new tab <ArrowUpRight />
          </a>
        </div>
      </header>
      {/* Phones do not show PDFs inline, so the preview is for larger screens only. */}
      <object data="/resume.pdf#view=FitH" type="application/pdf" className="resume-preview" aria-label="Resume preview">
        <p>This browser does not show PDFs in the page. Use the buttons above.</p>
      </object>
    </div>
  );
}
