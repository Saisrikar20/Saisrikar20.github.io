'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NAV } from '@/lib/site';
import { CommandPalette, type Command } from './CommandPalette';
import { toggleTheme } from './transition';
import { Close, GithubIcon, LinkedinIcon, Menu, Moon, Search, Sun } from './icons';

interface HeaderProps {
  githubUrl: string;
  linkedinUrl: string;
  projects: { title: string; href: string }[];
}

const hrefFor = (id: string) => (id === 'home' ? '/' : `/#${id}`);

function useActiveSection(pathname: string) {
  const [active, setActive] = useState<string>('');

  useEffect(() => {
    if (pathname !== '/') {
      setActive(pathname.startsWith('/projects') ? 'projects' : pathname.startsWith('/blog') ? 'notes' : '');
      return;
    }
    setActive('home');
    const sections = [...NAV.map((n) => n.id), 'contact']
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    // A section is active while it crosses a line 30% down the viewport.
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-30% 0px -70% 0px' }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [pathname]);

  return active;
}

export function Header({ githubUrl, linkedinUrl, projects }: HeaderProps) {
  const pathname = usePathname() ?? '/';
  const active = useActiveSection(pathname);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const menuRef = useRef<HTMLDialogElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const markerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        menuRef.current?.close();
        setPaletteOpen((open) => !open);
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  // Slide the marker under the active link.
  useEffect(() => {
    const place = () => {
      const marker = markerRef.current;
      const link = listRef.current?.querySelector<HTMLElement>('[data-active="true"]');
      if (!marker) return;
      marker.style.opacity = link ? '1' : '0';
      if (link) marker.style.transform = `translateX(${link.offsetLeft}px) scaleX(${link.offsetWidth / 100})`;
    };
    place();
    document.fonts?.ready.then(place);
    addEventListener('resize', place);
    return () => removeEventListener('resize', place);
  }, [active]);

  const closePalette = useCallback(() => setPaletteOpen(false), []);
  const closeMenu = () => menuRef.current?.close();

  const commands: Command[] = [
    { group: 'Go to', label: 'About', href: '/#about' },
    { group: 'Go to', label: 'Projects', href: '/#projects' },
    { group: 'Go to', label: 'Skills', href: '/#skills' },
    { group: 'Go to', label: 'Experience', href: '/#experience' },
    { group: 'Go to', label: 'Notes', href: '/blog' },
    { group: 'Go to', label: 'Contact', href: '/#contact' },
    ...projects.map((p) => ({ group: 'Case studies', label: p.title, href: p.href })),
    { group: 'Actions', label: 'Download resume', href: '/resume.pdf', download: true },
    { group: 'Actions', label: 'View resume', href: '/resume' },
    { group: 'Actions', label: 'Open GitHub', href: githubUrl, external: true },
    { group: 'Actions', label: 'Open LinkedIn', href: linkedinUrl, external: true },
    { group: 'Actions', label: 'Switch colour theme', run: toggleTheme },
  ];

  return (
    <header className="header">
      <div className="wrap header-row">
        <Link href="/" className="wordmark">
          Sai Srikar
        </Link>

        <nav aria-label="Main" className="nav">
          <ul ref={listRef}>
            {NAV.map((n) => (
              <li key={n.id}>
                <Link
                  href={hrefFor(n.id)}
                  data-active={active === n.id}
                  aria-current={active === n.id ? (pathname === '/' ? 'location' : 'true') : undefined}
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <span ref={markerRef} className="nav-marker" aria-hidden="true" />
        </nav>

        <div className="header-tools">
          <button type="button" className="palette-button" onClick={() => setPaletteOpen(true)}>
            <Search />
            <span className="sr-only">Search the site</span>
            <kbd>Ctrl K</kbd>
          </button>
          <a className="icon-button hide-small" href={githubUrl} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
            <GithubIcon size={17} />
          </a>
          <a className="icon-button hide-small" href={linkedinUrl} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
            <LinkedinIcon size={17} />
          </a>
          <button type="button" className="icon-button" onClick={toggleTheme} aria-label="Switch colour theme">
            <Sun />
            <Moon />
          </button>
          <Link href="/#contact" className="button button-quiet button-small hide-small">
            Contact
          </Link>
          <button type="button" className="icon-button menu-button" onClick={() => menuRef.current?.showModal()} aria-label="Open menu" aria-haspopup="dialog">
            <Menu />
          </button>
        </div>
      </div>

      <dialog ref={menuRef} className="menu" aria-label="Menu" onClick={(e) => e.target === e.currentTarget && closeMenu()}>
        <div className="menu-panel">
          <div className="menu-top">
            <span className="wordmark">Sai Srikar</span>
            <button type="button" className="icon-button" onClick={closeMenu} aria-label="Close menu">
              <Close />
            </button>
          </div>
          <ul>
            {[...NAV, { id: 'contact', label: 'Contact' }].map((n) => (
              <li key={n.id}>
                <Link href={hrefFor(n.id)} onClick={closeMenu} data-active={active === n.id}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="menu-foot">
            <a href={githubUrl} target="_blank" rel="noopener noreferrer">
              <GithubIcon size={17} /> GitHub
            </a>
            <a href={linkedinUrl} target="_blank" rel="noopener noreferrer">
              <LinkedinIcon size={17} /> LinkedIn
            </a>
          </div>
        </div>
      </dialog>

      {paletteOpen && <CommandPalette commands={commands} onClose={closePalette} />}
    </header>
  );
}
