'use client';

import React, { useEffect, useRef } from 'react';
import { ThemeIcon } from './icons';

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

/** Traces a closed organic fluid loop around (ox, oy) using multi-harmonic radial waves. */
function traceFluidLoop(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  baseR: number,
  phase: number,
  amp: number,
  reverseWinding = false
) {
  if (baseR <= 0.5) return;
  const steps = 64;
  const pts: [number, number][] = [];
  for (let i = 0; i < steps; i++) {
    const idx = reverseWinding ? steps - 1 - i : i;
    const a = (idx / steps) * Math.PI * 2;
    const wave =
      Math.sin(a * 3 + phase * 1.6) * 0.45 +
      Math.cos(a * 5 - phase * 2.1) * 0.3 +
      Math.sin(a * 8 + phase * 2.9) * 0.18 +
      Math.cos(a * 2 + phase) * 0.25;
    const r = Math.max(0, baseR + wave * amp);
    pts.push([ox + Math.cos(a) * r, oy + Math.sin(a) * r]);
  }

  const last = pts[pts.length - 1];
  const first = pts[0];
  ctx.moveTo((last[0] + first[0]) / 2, (last[1] + first[1]) / 2);
  for (let i = 0; i < pts.length; i++) {
    const curr = pts[i];
    const next = pts[(i + 1) % pts.length];
    ctx.quadraticCurveTo(curr[0], curr[1], (curr[0] + next[0]) / 2, (curr[1] + next[1]) / 2);
  }
  ctx.closePath();
}

export function ThemeToggle() {
  const rafRef = useRef<number>(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const targetThemeRef = useRef<'light' | 'dark' | null>(null);

  const cleanup = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    canvasRef.current?.remove();
    canvasRef.current = null;
  };

  useEffect(() => cleanup, []);

  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const root = document.documentElement;
    const current = targetThemeRef.current ?? (root.dataset.theme === 'light' ? 'light' : 'dark');
    const next = current === 'dark' ? 'light' : 'dark';
    targetThemeRef.current = next;

    const applyTheme = () => {
      root.dataset.theme = next;
      try {
        localStorage.setItem('theme', next);
      } catch {
        // Private windows can refuse storage. The change still applies to this page.
      }
    };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      cleanup();
      applyTheme();
      targetThemeRef.current = null;
      return;
    }

    cleanup();

    const rect = e.currentTarget.getBoundingClientRect();
    const ox = rect.left + rect.width / 2;
    const oy = rect.top + rect.height / 2;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const maxR = Math.hypot(Math.max(ox, vw - ox), Math.max(oy, vh - oy)) * 1.18;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText =
      'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:99999;';
    document.body.appendChild(canvas);
    canvasRef.current = canvas;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      cleanup();
      applyTheme();
      targetThemeRef.current = null;
      return;
    }
    ctx.scale(dpr, dpr);

    // Light mode: white leads, then ink blue. Dark mode: pitch black leads, then terracotta orange.
    const firstInk = next === 'light' ? '#ffffff' : '#000000';
    const secondInk = next === 'light' ? '#1d4ed8' : '#d6544b';

    const duration = 1040;
    const swapAt = 0.35;
    let swapped = false;
    const start = performance.now();

    const draw = (now: number) => {
      const elapsed = now - start;
      const p = Math.min(1, elapsed / duration);

      if (!swapped && p >= swapAt) {
        swapped = true;
        applyTheme();
      }

      const leadP = easeInOutCubic(Math.min(1, p / 0.44));
      const secondP = easeInOutCubic(Math.min(1, Math.max(0, (p - 0.18) / 0.54)));
      const clearP = easeInOutCubic(Math.max(0, (p - 0.52) / 0.48));

      const leadR = leadP * maxR;
      const secondR = secondP * maxR;
      const clearR = clearP * maxR;

      const amp = Math.sin(p * Math.PI) * 52 + 14;
      const phase = p * 5.4;

      ctx.clearRect(0, 0, vw, vh);

      // Wave 1: white (light) or black (dark)
      if (leadP > 0) {
        ctx.beginPath();
        traceFluidLoop(ctx, ox, oy, leadR, phase, amp);
        if (clearR > 0) traceFluidLoop(ctx, ox, oy, clearR, phase - 0.5, amp * 0.9, true);
        ctx.fillStyle = firstInk;
        ctx.fill('evenodd');
      }

      // Wave 2: ink blue (light) or terracotta orange (dark) flowing behind Wave 1
      if (secondP > 0) {
        ctx.beginPath();
        traceFluidLoop(ctx, ox, oy, secondR, phase + 1.35, amp * 1.08);
        if (clearR > 0) traceFluidLoop(ctx, ox, oy, clearR, phase - 0.5, amp * 0.9, true);
        ctx.fillStyle = secondInk;
        ctx.fill('evenodd');
      }

      if (p < 1) {
        rafRef.current = requestAnimationFrame(draw);
      } else {
        cleanup();
        targetThemeRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(draw);
  };

  return (
    <button type="button" className="theme" onClick={toggle} aria-label="Switch between light and dark">
      <ThemeIcon />
    </button>
  );
}
