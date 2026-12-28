import { NextRequest, NextResponse } from 'next/server';

const GITHUB_USERNAME = 'Saisrikar20';
const MIN_YEAR = 2024;
const MAX_YEAR = 2027;

export type ContributionDay = {
  date: string;
  level: 0 | 1 | 2 | 3 | 4;
};

export async function GET(req: NextRequest) {
  const yearParam = Number(req.nextUrl.searchParams.get('year') || '2026');
  const year = Number.isInteger(yearParam) && yearParam >= MIN_YEAR && yearParam <= MAX_YEAR ? yearParam : 2026;

  try {
    const res = await fetch(
      `https://github.com/users/${GITHUB_USERNAME}/contributions?from=${year}-01-01&to=${year}-12-31`,
      {
        headers: {
          Accept: 'text/html',
          'User-Agent': 'saisrikar-portfolio',
        },
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(6000),
      },
    );

    if (!res.ok) {
      return NextResponse.json({ username: GITHUB_USERNAME, year, total: null, days: [] }, { status: 200 });
    }

    const html = await res.text();
    const totalMatch = html.match(/([\d,]+)\s+contributions?\s+in/i)?.[1];
    const total = totalMatch ? Number(totalMatch.replace(/,/g, '')) : null;

    const days: ContributionDay[] = [];
    const cellRegex = /data-date="(\d{4}-\d{2}-\d{2})"[^>]*data-level="([0-4])"/g;
    let match: RegExpExecArray | null;
    while ((match = cellRegex.exec(html)) !== null) {
      days.push({
        date: match[1],
        level: Number(match[2]) as ContributionDay['level'],
      });
    }

    days.sort((a, b) => a.date.localeCompare(b.date));

    return NextResponse.json(
      { username: GITHUB_USERNAME, year, total, days },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=7200',
        },
      },
    );
  } catch {
    return NextResponse.json({ username: GITHUB_USERNAME, year, total: null, days: [] }, { status: 200 });
  }
}
