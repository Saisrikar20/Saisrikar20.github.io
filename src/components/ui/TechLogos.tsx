import React from 'react';
import {
  AudioWaveform,
  BookOpen,
  Cloud,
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
  siLangchain,
  siLanggraph,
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
  langchain: siLangchain,
  langgraph: siLanggraph,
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

  const props = { size, strokeWidth: 1.75, 'aria-hidden': true as const };
  if (key === 'sql' || key === 'pl/sql' || key === 'rag' || key === 'chromadb') return <Database {...props} />;
  if (key === 'docling') return <FileSearch {...props} />;
  if (key === 'librosa' || key === 'mfcc') return <AudioWaveform {...props} />;
  if (key === 'matplotlib' || key.includes('air-gapped')) return <Sparkles {...props} />;
  if (key.includes('prompt')) return <ShieldAlert {...props} />;
  if (key === 'nmap') return <Radar {...props} />;
  if (key === 'egui' || key === 'java') return <Cpu {...props} />;
  if (key === 'playwright') return <Cloud {...props} />;

  const c = category.toLowerCase();
  if (c.includes('language')) return <Terminal {...props} />;
  if (c.includes('framework')) return <Layers {...props} />;
  if (c.includes('security')) return <Lock {...props} />;
  if (c.includes('tools')) return <Wrench {...props} />;
  if (key.includes('security')) return <ShieldCheck {...props} />;
  return <BookOpen {...props} />;
}
