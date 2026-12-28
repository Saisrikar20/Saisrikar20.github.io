'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePathname, useRouter } from 'next/navigation';
import { X } from 'lucide-react';
import './TerminalModal.css';

export type TerminalData = {
  name: string;
  subtitle: string;
  email: string;
  projects: { slug: string; title: string; tagline: string; featured: boolean; url?: string }[];
  aiSkills: string[];
  allSkillGroups: { category: string; skills: string[] }[];
  certs: { title: string; issuer: string; date: string; url?: string }[];
  experience: { title: string; place: string; period: string }[];
};

type LogEntry = {
  id: number;
  cmd?: string;
  lines: React.ReactNode[];
};

const QUICK_COMMANDS = ['whoami', 'ls projects', 'skills --ai', 'certs', 'experience', 'resume'];

/** Subtle header trigger + interactive shell modal for visitors. */
export function TerminalTrigger({ data }: { data: TerminalData }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: 0,
      lines: [
        <span key="welcome">
          Welcome to <strong>sai@portfolio:~$</strong> — type <strong>help</strong> or pick a command above.
        </span>,
      ],
    },
  ]);

  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const seqRef = useRef(1);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      const editing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if (e.key === 'Escape' && open) {
        setOpen(false);
        return;
      }
      if (!editing && !e.metaKey && !e.ctrlKey && e.key === '`') {
        e.preventDefault();
        setOpen((v) => !v);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [logs, open]);

  const appendLog = (cmd: string, lines: React.ReactNode[]) => {
    setLogs((prev) => [...prev, { id: seqRef.current++, cmd, lines }]);
  };

  const navigateSection = (sectionId: string) => {
    setOpen(false);
    if (sectionId === 'blog') {
      router.push('/blog');
      return;
    }
    if (pathname !== '/') {
      router.push(`/#${sectionId}`);
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const lower = trimmed.toLowerCase();

    setHistory((h) => [trimmed, ...h.slice(0, 29)]);
    setHistIdx(-1);

    if (lower === 'clear' || lower === 'cls') {
      setLogs([]);
      return;
    }

    if (lower === 'help' || lower === '?') {
      appendLog(trimmed, [
        <span key="h1">
          <strong>Available commands:</strong>
        </span>,
        <span key="h2">  whoami          — profile, focus, and contact</span>,
        <span key="h3">  ls projects     — featured &amp; repository index</span>,
        <span key="h4">  skills [--all]  — AI core stack (or all {data.allSkillGroups.reduce((a, g) => a + g.skills.length, 0)})</span>,
        <span key="h5">  certs           — verified certifications</span>,
        <span key="h6">  experience      — timeline overview</span>,
        <span key="h7">  goto &lt;section&gt;  — jump to work | about | experience | certificates | contact | blog</span>,
        <span key="h8">  theme [mode]    — switch dark / light</span>,
        <span key="h9">  resume          — open resume PDF</span>,
        <span key="h10">  clear           — clear output</span>,
      ]);
      return;
    }

    if (lower === 'whoami') {
      appendLog(trimmed, [
        <span key="w1">
          <strong>{data.name}</strong> — AI &amp; Data Science undergraduate · Rajalakshmi Engineering College, Chennai
        </span>,
        <span key="w2">{data.subtitle}</span>,
        <span key="w3">
          Mail: <a href={`mailto:${data.email}`}>{data.email}</a>
        </span>,
      ]);
      return;
    }

    if (lower === 'ls projects' || lower === 'projects' || lower === 'ls') {
      appendLog(
        trimmed,
        data.projects.map((p) => (
          <span key={p.slug}>
            {p.featured ? '★' : '·'} <strong>{p.title}</strong> — {p.tagline}
            {p.url ? (
              <>
                {' '}
                (
                <a href={p.url} target="_blank" rel="noopener noreferrer">
                  open ↗
                </a>
                )
              </>
            ) : null}
          </span>
        )),
      );
      return;
    }

    if (lower === 'skills --all') {
      appendLog(
        trimmed,
        data.allSkillGroups.map((g) => (
          <span key={g.category}>
            <strong>{g.category}:</strong> {g.skills.join(', ')}
          </span>
        )),
      );
      return;
    }

    if (lower === 'skills' || lower === 'skills --ai') {
      appendLog(trimmed, [
        <span key="s1">
          <strong>AI Focus ({data.aiSkills.length}):</strong> {data.aiSkills.join(', ')}
        </span>,
        <span key="s2">Run &quot;skills --all&quot; to list every category.</span>,
      ]);
      return;
    }

    if (lower === 'certs' || lower === 'certificates') {
      appendLog(
        trimmed,
        data.certs.map((c, idx) => (
          <span key={`${c.title}-${idx}`}>
            · <strong>{c.title}</strong> — {c.issuer} ({c.date})
            {c.url ? (
              <>
                {' '}
                [
                <a href={c.url} target="_blank" rel="noopener noreferrer">
                  verify ↗
                </a>
                ]
              </>
            ) : null}
          </span>
        )),
      );
      return;
    }

    if (lower === 'experience' || lower === 'exp') {
      appendLog(
        trimmed,
        data.experience.map((e, i) => (
          <span key={i}>
            · <strong>{e.title}</strong> @ {e.place} ({e.period})
          </span>
        )),
      );
      return;
    }

    if (lower === 'resume') {
      window.open('/resume.pdf', '_blank', 'noopener,noreferrer');
      appendLog(trimmed, [
        <span key="res">
          Opened <a href="/resume.pdf" target="_blank" rel="noopener noreferrer">/resume.pdf ↗</a>
        </span>,
      ]);
      return;
    }

    if (lower.startsWith('theme')) {
      const arg = lower.split(/\s+/)[1];
      const cur = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
      const next = arg === 'light' || arg === 'dark' ? arg : cur === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem('theme', next);
      } catch {
        // Ignore private browsing storage error.
      }
      appendLog(trimmed, [<span key="th">Theme switched to <strong>{next}</strong>.</span>]);
      return;
    }

    if (lower.startsWith('goto ')) {
      const target = lower.replace(/^goto\s+/, '').replace(/^#/, '');
      if (['home', 'work', 'about', 'experience', 'certificates', 'contact', 'blog'].includes(target)) {
        appendLog(trimmed, [<span key="nav">Jumping to #{target}...</span>]);
        navigateSection(target);
      } else {
        appendLog(trimmed, [<span key="err">Unknown section &quot;{target}&quot;. Try work, about, experience, certificates, contact, or blog.</span>]);
      }
      return;
    }

    appendLog(trimmed, [
      <span key="unk">
        Command not found: &quot;{trimmed}&quot;. Type <strong>help</strong> for commands.
      </span>,
    ]);
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = input;
    setInput('');
    runCommand(val);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp' && history.length) {
      e.preventDefault();
      const nextIdx = Math.min(history.length - 1, histIdx + 1);
      setHistIdx(nextIdx);
      setInput(history[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx <= 0) {
        setHistIdx(-1);
        setInput('');
      } else {
        const nextIdx = histIdx - 1;
        setHistIdx(nextIdx);
        setInput(history[nextIdx]);
      }
    }
  };

  return (
    <>
      <button
        type="button"
        className="terminal-pill"
        onClick={() => setOpen(true)}
        aria-label="Open interactive terminal (Shortcut: Ctrl+K or `)"
        title="Open terminal (Ctrl+K or `)"
      >
        <span className="terminal-pill-prompt" aria-hidden="true">
          &gt;_
        </span>
        <span className="terminal-pill-label">terminal</span>
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="terminal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label="Interactive portfolio terminal"
            data-lenis-prevent=""
            onClick={() => setOpen(false)}
          >
            <div className="terminal-dialog" onClick={(e) => e.stopPropagation()}>
              <div className="terminal-topbar">
                <div className="terminal-dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
                <span className="terminal-title">sai@portfolio — terminal</span>
                <button
                  type="button"
                  className="terminal-close"
                  onClick={() => setOpen(false)}
                  aria-label="Close terminal"
                >
                  <X size={16} strokeWidth={1.75} />
                </button>
              </div>

              <div className="terminal-quick" aria-label="Quick commands">
                {QUICK_COMMANDS.map((q) => (
                  <button key={q} type="button" onClick={() => runCommand(q)}>
                    {q}
                  </button>
                ))}
              </div>

              <div ref={bodyRef} className="terminal-body" data-lenis-prevent="">
                {logs.map((entry) => (
                  <div key={entry.id} className="terminal-entry">
                    {entry.cmd && (
                      <div className="terminal-cmd">
                        <span className="terminal-prompt">$</span>
                        <span>{entry.cmd}</span>
                      </div>
                    )}
                    <div className="terminal-out">
                      {entry.lines.map((line, i) => (
                        <div key={i}>{line}</div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <form className="terminal-input-row" onSubmit={onSubmit}>
                <span className="terminal-prompt" aria-hidden="true">
                  $
                </span>
                <input
                  ref={inputRef}
                  type="text"
                  className="terminal-input"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={onKeyDown}
                  placeholder="Type a command (e.g. help, whoami, ls projects)..."
                  aria-label="Terminal command input"
                  autoComplete="off"
                  spellCheck={false}
                />
              </form>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
