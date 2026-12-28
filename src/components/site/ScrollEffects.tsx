'use client';

import React, { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

const SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'contact', label: 'Contact' },
];

function easeOutQuart(t: number) {
  return 1 - (1 - t) ** 4;
}

/** Smoothly animates window scrollY without fighting CSS scroll-behavior. */
function animateScrollTo(targetY: number, duration = 620, onDone?: () => void) {
  const startY = window.scrollY;
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const clampedTarget = Math.min(maxScroll, Math.max(0, targetY));
  const diff = clampedTarget - startY;
  if (Math.abs(diff) < 2) {
    window.scrollTo(0, clampedTarget);
    onDone?.();
    return () => {};
  }

  let raf = 0;
  const start = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / duration);
    window.scrollTo(0, startY + diff * easeOutQuart(t));
    if (t < 1) {
      raf = requestAnimationFrame(step);
    } else {
      onDone?.();
    }
  };
  raf = requestAnimationFrame(step);
  return () => cancelAnimationFrame(raf);
}

/** Scroll progress line, full-screen section snap controller, staggered reveals, and card spotlight. */
export function ScrollEffects() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const [activeId, setActiveId] = useState('home');

  useEffect(() => {
    const html = document.documentElement;
    if (isHome) {
      html.classList.add('snap-page');
      const nav = performance.getEntriesByType?.('navigation')[0] as
        | PerformanceNavigationTiming
        | undefined;
      if (nav?.type === 'reload') {
        if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
        if (window.location.hash) history.replaceState(null, '', '/');
        window.scrollTo(0, 0);
        setActiveId('home');
      }
    } else {
      html.classList.remove('snap-page');
    }

    const bar = document.querySelector<HTMLElement>('.scroll-progress');
    const onScroll = () => {
      if (!bar) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0})`;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    const sections = isHome
      ? Array.from(document.querySelectorAll<HTMLElement>('#main > section'))
      : [];

    let revealObserver: IntersectionObserver | null = null;
    let sectionObserver: IntersectionObserver | null = null;

    if (reduced || typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.setAttribute('data-visible', 'true'));
      sections.forEach((s) => s.setAttribute('data-active', 'true'));
    } else {
      // Enable reveal styling only when JS is live so content is never stuck hidden.
      html.classList.add('js-reveal');
      revealObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.setAttribute('data-visible', 'true');
              revealObserver?.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.05, rootMargin: '0px 0px -24px 0px' }
      );
      targets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 1.05) {
          el.setAttribute('data-visible', 'true');
        } else {
          revealObserver?.observe(el);
        }
      });

      if (sections.length) {
        sections[0].setAttribute('data-active', 'true');
        sectionObserver = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              const el = entry.target as HTMLElement;
              if (entry.isIntersecting) {
                el.setAttribute('data-active', 'true');
                if (el.id) setActiveId(el.id);
              } else {
                el.setAttribute('data-active', 'false');
              }
            }
          },
          { threshold: 0.08, rootMargin: '-15% 0px -15% 0px' }
        );
        sections.forEach((s) => sectionObserver?.observe(s));
      }
    }

    // Precision full-page snap controller for desktop viewports
    let cancelAnim = () => {};
    let lockedUntil = 0;
    let lastWheelAt = 0;

    const getSectionTop = (el: HTMLElement) => {
      if (el.id === 'contact') {
        const footer = document.querySelector<HTMLElement>('.footer');
        const combined = el.offsetHeight + (footer?.offsetHeight ?? 0);
        if (combined <= window.innerHeight + 16) {
          return document.documentElement.scrollHeight - window.innerHeight;
        }
      }
      return el.offsetTop;
    };

    const currentSectionIndex = () => {
      const center = window.scrollY + window.innerHeight * 0.45;
      let idx = 0;
      for (let i = 0; i < sections.length; i++) {
        if (sections[i].offsetTop <= center) idx = i;
      }
      return idx;
    };

    const snapToIndex = (idx: number) => {
      const clamped = Math.max(0, Math.min(sections.length - 1, idx));
      const targetEl = sections[clamped];
      if (!targetEl) return;
      lockedUntil = performance.now() + 700;
      cancelAnim();
      cancelAnim = animateScrollTo(getSectionTop(targetEl), 600);
    };

    const onWheel = (e: WheelEvent) => {
      if (!isHome || reduced || window.innerWidth < 960 || !sections.length) return;
      if (e.ctrlKey || e.metaKey) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (Math.abs(e.deltaY) < 6) return;

      const now = performance.now();
      const sinceLast = now - lastWheelAt;
      lastWheelAt = now;

      // Suppress active animation + lingering low-amplitude trackpad inertia tail
      if (now < lockedUntil || (sinceLast < 90 && Math.abs(e.deltaY) < 40)) {
        e.preventDefault();
        return;
      }

      const dir = e.deltaY > 0 ? 1 : -1;
      const idx = currentSectionIndex();
      const cur = sections[idx];
      if (!cur) return;

      const vh = window.innerHeight;
      const isLast = idx === sections.length - 1;
      const sectionBottom = isLast
        ? document.documentElement.scrollHeight
        : cur.offsetTop + cur.offsetHeight;
      const overflows = (sectionBottom - cur.offsetTop) > vh + 24;

      if (overflows) {
        // Let the user scroll freely inside expanded/tall sections until hitting an edge.
        if (dir > 0 && window.scrollY + vh < sectionBottom - 16) return;
        if (dir < 0 && window.scrollY > cur.offsetTop + 16) return;
      }

      const nextIdx = idx + dir;
      if (nextIdx < 0 || nextIdx >= sections.length) return;

      e.preventDefault();
      snapToIndex(nextIdx);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (!isHome || reduced || window.innerWidth < 960 || !sections.length) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key !== 'PageDown' && e.key !== 'PageUp' && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;

      const dir = e.key === 'PageDown' || e.key === 'ArrowDown' ? 1 : -1;
      const idx = currentSectionIndex();
      const cur = sections[idx];
      if (!cur) return;

      const vh = window.innerHeight;
      const isLast = idx === sections.length - 1;
      const sectionBottom = isLast
        ? document.documentElement.scrollHeight
        : cur.offsetTop + cur.offsetHeight;
      const overflows = (sectionBottom - cur.offsetTop) > vh + 24;

      if (e.key.startsWith('Arrow') && overflows) {
        if (dir > 0 && window.scrollY + vh < sectionBottom - 16) return;
        if (dir < 0 && window.scrollY > cur.offsetTop + 16) return;
      }

      const nextIdx = idx + dir;
      if (nextIdx < 0 || nextIdx >= sections.length) return;
      e.preventDefault();
      snapToIndex(nextIdx);
    };

    const onAnchorClick = (e: MouseEvent) => {
      if (!isHome) return;
      const anchor = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href^="/#"], a[href^="#"]');
      if (!anchor) return;
      const href = anchor.getAttribute('href') || '';
      const id = href.replace(/^\/?#/, '');
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      if (reduced) {
        window.scrollTo(0, getSectionTop(target));
      } else {
        lockedUntil = performance.now() + 720;
        cancelAnim();
        cancelAnim = animateScrollTo(getSectionTop(target), 620);
      }
      history.replaceState(null, '', '/');
    };

    if (isHome) {
      window.addEventListener('wheel', onWheel, { passive: false });
      window.addEventListener('keydown', onKeyDown);
      document.addEventListener('click', onAnchorClick);
    }

    const onPointerMove = (e: PointerEvent) => {
      const card = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        '.work-card, .surface-card'
      );
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    };
    document.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      cancelAnim();
      html.classList.remove('snap-page');
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('click', onAnchorClick);
      document.removeEventListener('pointermove', onPointerMove);
      revealObserver?.disconnect();
      sectionObserver?.disconnect();
    };
  }, [isHome, pathname]);

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.scrollTo(0, el.offsetTop);
      return;
    }
    const footer = el.id === 'contact' ? document.querySelector<HTMLElement>('.footer') : null;
    const top =
      el.id === 'contact' && el.offsetHeight + (footer?.offsetHeight ?? 0) <= window.innerHeight + 16
        ? document.documentElement.scrollHeight - window.innerHeight
        : el.offsetTop;
    animateScrollTo(top, 620);
  };

  return (
    <>
      <div className="scroll-progress" aria-hidden="true" />
      {isHome && (
        <nav className="snap-dots" aria-label="Page sections">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              className="snap-dot"
              data-active={activeId === s.id}
              aria-label={`Jump to ${s.label}`}
              aria-current={activeId === s.id ? 'true' : undefined}
              onClick={() => jumpTo(s.id)}
            >
              <span className="snap-dot-label">{s.label}</span>
              <span className="snap-dot-pip" />
            </button>
          ))}
        </nav>
      )}
    </>
  );
}
