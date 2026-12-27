import React from 'react';
import { GithubIcon, LinkedinIcon } from '@/components/ui/BrandIcons';

export { GithubIcon, LinkedinIcon };

const line = {
  width: 16,
  height: 16,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const;

export const ArrowRight = () => (
  <svg {...line} className="arrow">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
export const ArrowUpRight = () => (
  <svg {...line} className="arrow-out">
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);
export const Download = () => (
  <svg {...line}>
    <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />
  </svg>
);
export const Sun = () => (
  <svg {...line} className="icon-sun">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);
export const Moon = () => (
  <svg {...line} className="icon-moon">
    <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
  </svg>
);
export const Menu = () => (
  <svg {...line} width={20} height={20}>
    <path d="M4 8h16M4 16h16" />
  </svg>
);
export const Close = () => (
  <svg {...line} width={20} height={20}>
    <path d="m6 6 12 12M18 6 6 18" />
  </svg>
);
export const Search = () => (
  <svg {...line}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m20 20-4.2-4.2" />
  </svg>
);

const TECH: Record<string, string> = {
  Python: 'python', Java: 'openjdk', C: 'c', Rust: 'rust', TypeScript: 'typescript',
  NumPy: 'numpy', Pandas: 'pandas', Polars: 'polars', 'Scikit-learn': 'scikitlearn', PyTorch: 'pytorch',
  LangChain: 'langchain', LangGraph: 'langgraph', Ollama: 'ollama', FastAPI: 'fastapi', Flask: 'flask',
  Streamlit: 'streamlit', React: 'react', 'Next.js': 'nextdotjs', PostgreSQL: 'postgresql', SQLite: 'sqlite',
  Snowflake: 'snowflake', Docker: 'docker', Git: 'git', GitHub: 'github', Linux: 'linux', Bash: 'gnubash',
  'Google Cloud': 'googlecloud', Wireshark: 'wireshark', 'Kali Linux': 'kalilinux',
};

/** Brand marks come from one cached sprite. Tools without a mark get a plain dot. */
export function TechIcon({ name }: { name: string }) {
  const id = TECH[name];
  if (!id) return null;
  return (
    <svg width="18" height="18" fill="currentColor" aria-hidden="true">
      <use href={`/tech-icons.svg#${id}`} />
    </svg>
  );
}

export const Mail = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3.5 7 8.5 6 8.5-6" />
  </svg>
);
