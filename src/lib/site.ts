export const SITE_URL = 'https://www.saisrikar.in';
export const SITE_NAME = 'Sai Srikar';
export const SITE_DESCRIPTION =
  'Sai Srikar is an AI & Data Science undergraduate in Chennai building local RAG systems, LLM tools and machine learning pipelines, and explaining how they work.';

export const OG_IMAGE = {
  url: '/og/home.png',
  width: 1200,
  height: 630,
  alt: 'Sai Srikar. Building intelligent systems. Understanding how they work.',
};

/** Next replaces a parent's openGraph object instead of merging it, so pages start from this. */
export const openGraph = (page: { url?: string; title?: string }) => ({
  type: 'website' as const,
  siteName: SITE_NAME,
  locale: 'en_IN',
  images: [OG_IMAGE],
  ...page,
});

export const NAV = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'notes', label: 'Notes' },
] as const;

export const PROJECT_CATEGORIES = [
  { value: 'ai-ml', label: 'AI/ML' },
  { value: 'ai-engineering', label: 'AI Engineering' },
  { value: 'software', label: 'Software Engineering' },
  { value: 'data-science', label: 'Data Science' },
  { value: 'security', label: 'Security' },
] as const;

export const NOTE_CATEGORIES: Record<string, string> = {
  'machine-learning': 'Machine Learning',
  'ai-engineering': 'AI Engineering',
  'rag-llms': 'RAG & LLMs',
  'data-science': 'Data Science',
  'software-engineering': 'Software Engineering',
  'linux-development': 'Linux & Development',
  'ai-security': 'AI Security',
  'autonomous-agents': 'Autonomous Agents',
  'local-rag': 'Local RAG',
  cybersecurity: 'Cybersecurity',
  engineering: 'Engineering',
};
