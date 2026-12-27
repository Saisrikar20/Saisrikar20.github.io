export const SITE_URL = 'https://www.saisrikar.in';
export const SITE_NAME = 'Sai Srikar';
export const SITE_DESCRIPTION =
  'Sai Srikar is an AI & Data Science undergraduate in Chennai who builds document search on local models, defences for LLM apps and native desktop tools.';

export const OG_IMAGE = { url: '/og.png', width: 1200, height: 630, alt: 'Sai Srikar, AI & Data Science undergraduate' };

/** Next replaces a parent's openGraph object instead of merging it, so pages start from this. */
export const openGraph = (page: { url?: string; title?: string }) => ({
  type: 'website' as const,
  siteName: SITE_NAME,
  locale: 'en_IN',
  images: [OG_IMAGE],
  ...page,
});

export const NOTE_CATEGORIES: Record<string, string> = {
  'ai-security': 'AI Security',
  'autonomous-agents': 'Autonomous Agents',
  'local-rag': 'Local RAG',
  cybersecurity: 'Cybersecurity',
  engineering: 'Engineering',
};
