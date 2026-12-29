'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import 'lenis/dist/lenis.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'contact', label: 'Contact' },
];

function easeOutExpo(t: number) {
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

function getSectionTop(el: HTMLElement) {
  if (el.id === 'contact') {
    const footer = document.querySelector<HTMLElement>('.footer');
    const combined = el.offsetHeight + (footer?.offsetHeight ?? 0);
    if (combined <= window.innerHeight + 16) {
      return document.documentElement.scrollHeight - window.innerHeight;
    }
  }
  return el.offsetTop;
}

/** Lenis smooth scrolling, GSAP ScrollTrigger sync, section snapping, reveals, and card spotlight. */
export function ScrollEffects() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const [activeId, setActiveId] = useState('home');
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const html = document.documentElement;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const bar = document.querySelector<HTMLElement>('.scroll-progress');
    const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    const sections = isHome
      ? Array.from(document.querySelectorAll<HTMLElement>('#main > section'))
      : [];

    const navEntry = performance.getEntriesByType?.('navigation')[0] as
      | PerformanceNavigationTiming
      | undefined;
    const isReloadHome = isHome && navEntry?.type === 'reload';

    if (isHome) {
      html.classList.add('snap-page');
      if (isReloadHome) {
        if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
        if (window.location.hash) history.replaceState(null, '', '/');
        window.scrollTo(0, 0);
        setActiveId('home');
      }
    } else {
      html.classList.remove('snap-page');
    }

    const updateProgress = (scrollY = window.scrollY) => {
      if (!bar) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0})`;
    };

    const currentSectionIndex = () => {
      const center = (lenisRef.current?.scroll ?? window.scrollY) + window.innerHeight * 0.45;
      let idx = 0;
      for (let i = 0; i < sections.length; i++) {
        if (sections[i].offsetTop <= center) idx = i;
      }
      return idx;
    };

    let lockedUntil = 0;
    let lastWheelAt = 0;

    const snapToIndex = (idx: number) => {
      const clamped = Math.max(0, Math.min(sections.length - 1, idx));
      const targetEl = sections[clamped];
      if (!targetEl) return;
      const targetTop = getSectionTop(targetEl);
      lockedUntil = performance.now() + 760;
      if (lenisRef.current && !reduced) {
        lenisRef.current.scrollTo(targetTop, {
          duration: 0.85,
          easing: easeOutExpo,
          lock: true,
          force: true,
        });
      } else {
        window.scrollTo(0, targetTop);
      }
    };

    // Initialize Lenis smooth scroll & sync with GSAP ScrollTrigger
    let lenis: Lenis | null = null;
    let tickerFn: ((time: number) => void) | null = null;

    if (!reduced) {
      lenis = new Lenis({
        lerp: 0.085,
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.2,
        allowNestedScroll: true,
        virtualScroll: ({ deltaX, deltaY, event }) => {
          if (document.querySelector('[aria-modal="true"]')) return false;
          if ((event.target as Element | null)?.closest?.('[data-lenis-prevent]')) return false;
          if (!isHome || window.innerWidth < 960 || window.innerHeight < 560 || !sections.length) return true;
          if (!(event instanceof WheelEvent) || event.ctrlKey || event.metaKey) return true;
          if (Math.abs(deltaX) > Math.abs(deltaY)) return true;

          const now = performance.now();
          const sinceLast = now - lastWheelAt;
          lastWheelAt = now;

          if (now < lockedUntil || (sinceLast < 90 && Math.abs(deltaY) < 40)) {
            if (Math.abs(deltaY) >= 4) event.preventDefault();
            return false;
          }
          if (Math.abs(deltaY) < 6) return true;

          const dir = deltaY > 0 ? 1 : -1;
          const idx = currentSectionIndex();
          const cur = sections[idx];
          if (!cur) return true;

          const vh = window.innerHeight;
          const isLast = idx === sections.length - 1;
          const sectionBottom = isLast
            ? document.documentElement.scrollHeight
            : cur.offsetTop + cur.offsetHeight;
          const overflows = sectionBottom - cur.offsetTop > vh + 24;
          const curY = lenis?.scroll ?? window.scrollY;

          if (overflows) {
            if (dir > 0 && curY + vh < sectionBottom - 16) return true;
            if (dir < 0 && curY > cur.offsetTop + 16) return true;
          }

          const nextIdx = idx + dir;
          if (nextIdx < 0 || nextIdx >= sections.length) return true;

          event.preventDefault();
          snapToIndex(nextIdx);
          return false;
        },
      });
      lenisRef.current = lenis;

      if (isReloadHome) {
        lenis.scrollTo(0, { immediate: true, force: true });
      }

      lenis.on('scroll', (instance) => {
        updateProgress(instance.scroll);
        ScrollTrigger.update();
      });

      tickerFn = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(tickerFn);
      gsap.ticker.lagSmoothing(0);
    }

    const onNativeScroll = () => {
      if (!lenis) updateProgress(window.scrollY);
    };
    window.addEventListener('scroll', onNativeScroll, { passive: true });
    updateProgress(window.scrollY);

    let revealObserver: IntersectionObserver | null = null;
    let sectionObserver: IntersectionObserver | null = null;

    if (reduced || typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.setAttribute('data-visible', 'true'));
      sections.forEach((s) => s.setAttribute('data-active', 'true'));
    } else {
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
        { threshold: 0, rootMargin: '80px 0px 80px 0px' },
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
                el.querySelectorAll<HTMLElement>('[data-reveal]').forEach((child) =>
                  child.setAttribute('data-visible', 'true'),
                );
                if (el.id) setActiveId(el.id);
              } else {
                el.setAttribute('data-active', 'false');
              }
            }
          },
          { threshold: 0.08, rootMargin: '-15% 0px -15% 0px' },
        );
        sections.forEach((s) => sectionObserver?.observe(s));
      }
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (document.querySelector('[aria-modal="true"]')) return;
      if (!isHome || reduced || window.innerWidth < 960 || window.innerHeight < 560 || !sections.length) return;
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
      const overflows = sectionBottom - cur.offsetTop > vh + 24;
      const curY = lenis?.scroll ?? window.scrollY;

      if (e.key.startsWith('Arrow') && overflows) {
        if (dir > 0 && curY + vh < sectionBottom - 16) return;
        if (dir < 0 && curY > cur.offsetTop + 16) return;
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
      const targetTop = getSectionTop(target);
      if (lenis && !reduced) {
        lockedUntil = performance.now() + 760;
        lenis.scrollTo(targetTop, { duration: 0.9, easing: easeOutExpo, force: true });
      } else {
        window.scrollTo(0, targetTop);
      }
      history.replaceState(null, '', '/');
    };

    if (isHome) {
      window.addEventListener('keydown', onKeyDown);
      document.addEventListener('click', onAnchorClick);
    }

    const onPointerMove = (e: PointerEvent) => {
      const card = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        '.work-card, .surface-card',
      );
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    };
    document.addEventListener('pointermove', onPointerMove, { passive: true });

    const syncModalLock = () => {
      if (!lenis) return;
      if (document.querySelector('[aria-modal="true"]')) {
        lenis.stop();
      } else {
        lenis.start();
      }
    };
    const modalObserver = new MutationObserver(syncModalLock);
    modalObserver.observe(document.body, { childList: true, subtree: true });

    const refreshTimers: number[] = [];
    const onWorkMoreToggle = (e: Event) => {
      const detail = (e as CustomEvent<{ expanded?: boolean; el?: HTMLElement | null }>).detail;
      refreshTimers.forEach((id) => window.clearTimeout(id));
      refreshTimers.length = 0;

      const syncScroll = () => {
        lenis?.resize();
        ScrollTrigger.refresh();
      };
      syncScroll();

      refreshTimers.push(window.setTimeout(syncScroll, 240));
      refreshTimers.push(
        window.setTimeout(() => {
          syncScroll();
          if (detail?.expanded && detail.el) {
            const rect = detail.el.getBoundingClientRect();
            const vh = window.innerHeight;
            if (rect.bottom > vh - 24) {
              const workSec = document.getElementById('work');
              const curY = lenis?.scroll ?? window.scrollY;
              const overflow = rect.bottom - (vh - 24);
              const maxShift = workSec ? Math.max(0, workSec.offsetTop + workSec.offsetHeight - vh - curY) : overflow;
              const target = curY + Math.min(overflow, maxShift);
              if (lenis && !reduced) {
                lockedUntil = performance.now() + 720;
                lenis.scrollTo(target, { duration: 0.72, easing: easeOutExpo, force: true });
              } else {
                window.scrollTo({ top: target, behavior: 'smooth' });
              }
            }
          }
        }, 470),
      );
    };
    window.addEventListener('work-more-toggle', onWorkMoreToggle);

    return () => {
      refreshTimers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('work-more-toggle', onWorkMoreToggle);
      modalObserver.disconnect();
      if (tickerFn) gsap.ticker.remove(tickerFn);
      lenis?.destroy();
      lenisRef.current = null;
      html.classList.remove('snap-page');
      window.removeEventListener('scroll', onNativeScroll);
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
    const targetTop = getSectionTop(el);
    if (lenisRef.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      lenisRef.current.scrollTo(targetTop, { duration: 0.9, easing: easeOutExpo, force: true });
    } else {
      window.scrollTo(0, targetTop);
    }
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
