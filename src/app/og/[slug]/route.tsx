import React from 'react';
import { readFile } from 'fs/promises';
import path from 'path';
import { ImageResponse } from 'next/og';
import { getProjects, getSettings } from '@/lib/keystatic';

// Social share images, drawn at build time from the same content as the pages.
export const dynamic = 'force-static';
export const dynamicParams = false;

export async function generateStaticParams() {
  return [{ slug: 'home.png' }, ...(await getProjects()).map((p) => ({ slug: `${p.slug}.png` }))];
}

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [font, projects, settings] = await Promise.all([
    readFile(path.join(process.cwd(), 'src/assets/Sora-SemiBold.ttf')),
    getProjects(),
    getSettings(),
  ]);
  const project = projects.find((p) => `${p.slug}.png` === slug);
  const [first, second] = project
    ? [project.entry.title, project.entry.problem]
    : settings.heroHeading.split(/(?<=\.)\s+/);

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 72, background: '#080B10', color: '#F3F4F6', fontFamily: 'Sora' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 28 }}>
          <span>Sai Srikar</span>
          <span style={{ color: '#55D6BE' }}>{project ? project.entry.tagline : settings.heroEyebrow}</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', letterSpacing: '-0.03em' }}>
          <span style={{ fontSize: project ? 84 : 62, lineHeight: 1.15 }}>{first}</span>
          <span style={{ fontSize: project ? 40 : 62, lineHeight: project ? 1.35 : 1.15, marginTop: project ? 20 : 0, color: '#929AA8' }}>{second}</span>
        </div>
        <div style={{ display: 'flex', fontSize: 26, color: '#929AA8', borderTop: '1px solid #364257', paddingTop: 28 }}>
          saisrikar.in
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: [{ name: 'Sora', data: font, weight: 600 }] }
  );
}
