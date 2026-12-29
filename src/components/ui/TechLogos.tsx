import React from 'react';
import {
  AudioWaveform,
  BookOpen,
  Cpu,
  Database,
  FileSearch,
  Layers,
  Lock,
  Radar,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Terminal,
  Wrench,
} from 'lucide-react';
import {
  siC,
  siCss,
  siDocker,
  siFastapi,
  siFlask,
  siGit,
  siGithub,
  siGnubash,
  siGooglecloud,
  siGooglegemini,
  siJupyter,
  siKalilinux,
  siLangchaincorporate,
  siLinux,
  siMetasploit,
  siNextdotjs,
  siNumpy,
  siNvidia,
  siOllama,
  siPandas,
  siPolars,
  siPostgresql,
  siPydantic,
  siPython,
  siPytorch,
  siR,
  siReact,
  siRust,
  siScikitlearn,
  siSnowflake,
  siSqlite,
  siStreamlit,
  siTailwindcss,
  siTryhackme,
  siTypescript,
  siVirtualbox,
  siVite,
  siVscodium,
  siWireshark,
  type SimpleIcon,
} from 'simple-icons';

const BRAND_MAP: Record<string, SimpleIcon> = {
  python: siPython,
  r: siR,
  rust: siRust,
  typescript: siTypescript,
  ts: siTypescript,
  c: siC,
  postgresql: siPostgresql,
  sqlite: siSqlite,
  'next.js': siNextdotjs,
  nextjs: siNextdotjs,
  react: siReact,
  fastapi: siFastapi,
  flask: siFlask,
  streamlit: siStreamlit,
  'tailwind css': siTailwindcss,
  tailwind: siTailwindcss,
  'css 3d': siCss,
  css: siCss,
  vite: siVite,
  pytorch: siPytorch,
  'scikit-learn': siScikitlearn,
  langchain: siLangchaincorporate,
  pydantic: siPydantic,
  numpy: siNumpy,
  pandas: siPandas,
  polars: siPolars,
  'google cloud': siGooglecloud,
  'google cloud (iam & compute)': siGooglecloud,
  'vertex ai & gemini api': siGooglegemini,
  gemini: siGooglegemini,
  snowflake: siSnowflake,
  ollama: siOllama,
  docker: siDocker,
  git: siGit,
  github: siGithub,
  bash: siGnubash,
  virtualbox: siVirtualbox,
  linux: siLinux,
  'vs code': siVscodium,
  'kali linux': siKalilinux,
  tryhackme: siTryhackme,
  wireshark: siWireshark,
  metasploit: siMetasploit,
  nvml: siNvidia,
  nvidia: siNvidia,
  'jupyter notebook': siJupyter,
  jupyter: siJupyter,
};

function findBrand(key: string): SimpleIcon | null {
  if (BRAND_MAP[key]) return BRAND_MAP[key];
  if (key.includes('google cloud')) return siGooglecloud;
  if (key.includes('vertex') || key.includes('gemini')) return siGooglegemini;
  if (key.includes('tailwind')) return siTailwindcss;
  if (key.includes('next')) return siNextdotjs;
  return null;
}

/** Renders official brand SVG geometry from simple-icons, falling back to sharp technical icons for domain concepts. */
export function TechLogo({
  name,
  size = 15,
  category = '',
}: {
  name: string;
  size?: number;
  category?: string;
}) {
  const key = name.toLowerCase().trim();
  const brand = findBrand(key);

  if (brand) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d={brand.path} />
      </svg>
    );
  }

  if (key === 'langgraph') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M8.5 7.5a5.5 5.5 0 0 1 7.8.4" />
        <path d="M18.2 12.2a5.5 5.5 0 0 1-5 6.8" />
        <path d="M8.8 18.2a5.5 5.5 0 0 1-3-6.5" />
        <circle cx="6.2" cy="8.2" r="2.2" fill="currentColor" stroke="none" />
        <circle cx="17.8" cy="8.2" r="2.2" fill="currentColor" stroke="none" />
        <circle cx="12" cy="18.2" r="2.2" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (key === 'azure' || key.includes('azure')) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M9.7 3.5h4.2L6.9 20.5H2.8L9.7 3.5Z" opacity="0.65" />
        <path d="M13.6 3.5 9.6 13.8l4.7 4.9H7.2l-1.5 1.8h15.5L13.6 3.5Z" />
      </svg>
    );
  }

  if (key === 'java') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M10.5 2.5c1 1.4-1.5 2.4-.5 3.9" />
        <path d="M13.5 2c1.2 1.5-1.5 2.7-.4 4.3" />
        <path d="M6.5 9.5h9.5v4a4.5 4.5 0 0 1-4.5 4.5h-.5A4.5 4.5 0 0 1 6.5 13.5v-4Z" />
        <path d="M16 10.5h1.8a2.2 2.2 0 0 1 0 4.4H16" />
        <path d="M4.5 19.5c2.2 1.2 11.8 1.2 14 0" />
        <path d="M6 21.5c3 .8 8 .8 11 0" />
      </svg>
    );
  }

  if (key === 'matplotlib') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" opacity="0.45" />
        <path d="M12 12 L16.2 5.4 A7.8 7.8 0 0 1 19.6 10.6 Z" fill="currentColor" opacity="0.85" />
        <path d="M12 12 L10.2 19.2 A7.4 7.4 0 0 1 6.2 15.8 Z" fill="currentColor" opacity="0.55" />
        <path d="M12 12 L7.2 7.2 A6.8 6.8 0 0 1 11.4 5.2 Z" fill="currentColor" opacity="0.35" />
      </svg>
    );
  }

  const props = { size, strokeWidth: 1.75, 'aria-hidden': true as const };
  if (key === 'sql' || key === 'pl/sql' || key === 'rag' || key === 'chromadb') return <Database {...props} />;
  if (key === 'docling') return <FileSearch {...props} />;
  if (key === 'librosa' || key === 'mfcc') return <AudioWaveform {...props} />;
  if (key.includes('air-gapped')) return <Sparkles {...props} />;
  if (key.includes('prompt')) return <ShieldAlert {...props} />;
  if (key === 'nmap') return <Radar {...props} />;
  if (key === 'egui') return <Cpu {...props} />;

  const c = category.toLowerCase();
  if (c.includes('language')) return <Terminal {...props} />;
  if (c.includes('framework')) return <Layers {...props} />;
  if (c.includes('security')) return <Lock {...props} />;
  if (c.includes('tools')) return <Wrench {...props} />;
  if (key.includes('security')) return <ShieldCheck {...props} />;
  return <BookOpen {...props} />;
}
