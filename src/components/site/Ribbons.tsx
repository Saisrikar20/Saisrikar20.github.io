'use client';

import React, { useEffect, useRef } from 'react';

export interface RibbonsProps {
  colors?: string[];
  thickness?: number;
  length?: number;
  shape?: 'lens' | 'comet' | 'even';
  spread?: number;
  stiffness?: number;
  bounce?: number;
  wave?: number;
  softness?: number;
  opacity?: number;
  fade?: boolean;
  backgroundColor?: string;
  className?: string;
}

type Pt = { x: number; y: number };

function profileWeight(shape: NonNullable<RibbonsProps['shape']>, t: number): number {
  if (shape === 'even') return 1;
  if (shape === 'comet') return Math.pow(1 - t, 0.85);
  return Math.sin(t * Math.PI);
}

/** High-DPI smooth spring-physics cursor ribbon trail canvas. */
export default function Ribbons({
  colors = ['#3847ff', '#7c84ff'],
  thickness = 30,
  length = 1.4,
  shape = 'lens',
  spread = 18,
  stiffness = 0.5,
  bounce = 0.5,
  wave = 0,
  softness = 0,
  opacity = 1,
  fade = false,
  backgroundColor = 'transparent',
  className = '',
}: RibbonsProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const colorsRef = useRef(colors);
  colorsRef.current = colors;

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize);
    ro?.observe(host);
    window.addEventListener('resize', resize);

    const pointCount = Math.max(14, Math.round(length * 24));
    const strandCount = Math.max(1, colorsRef.current.length);
    const springK = 0.025 + Math.max(0, Math.min(1, stiffness)) * 0.14;
    const damp = 0.58 + Math.max(0, Math.min(1, bounce)) * 0.34;
    const followAlpha = Math.max(0.14, Math.min(0.65, 0.44 / Math.max(length, 0.35)));

    let pointerActive = false;
    const mouse: Pt = { x: width / 2, y: height / 2 };

    type Strand = {
      vel: Pt;
      pts: Pt[];
    };
    const strands: Strand[] = Array.from({ length: strandCount }, () => ({
      vel: { x: 0, y: 0 },
      pts: Array.from({ length: pointCount }, () => ({ x: mouse.x, y: mouse.y })),
    }));

    const seedAll = (x: number, y: number) => {
      for (const s of strands) {
        s.vel.x = 0;
        s.vel.y = 0;
        for (const p of s.pts) {
          p.x = x;
          p.y = y;
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = host.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      mouse.x = x;
      mouse.y = y;
      if (!pointerActive) {
        pointerActive = true;
        seedAll(x, y);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let raf = 0;
    let lastTime = performance.now();

    const drawStrand = (s: Strand, idx: number, color: string, now: number) => {
      const pts = s.pts;
      const n = pts.length;
      if (n < 3) return;

      // Skip degenerate collapsed dot once fully settled
      const mid = pts[Math.floor(n / 2)];
      const span =
        Math.hypot(pts[0].x - mid.x, pts[0].y - mid.y) +
        Math.hypot(mid.x - pts[n - 1].x, mid.y - pts[n - 1].y);
      if (span < 0.8) return;

      const leftBank: Pt[] = new Array(n);
      const rightBank: Pt[] = new Array(n);

      for (let i = 0; i < n; i++) {
        const prev = pts[Math.max(0, i - 1)];
        const next = pts[Math.min(n - 1, i + 1)];
        let tx = next.x - prev.x;
        let ty = next.y - prev.y;
        const len = Math.hypot(tx, ty) || 1;
        tx /= len;
        ty /= len;
        const nx = -ty;
        const ny = tx;

        const t = i / (n - 1);
        const wFactor = profileWeight(shape, t);
        const hw = Math.max(0, wFactor * thickness * 0.5);
        const waveShift =
          wave > 0 ? Math.sin(t * 10 - now * 0.006 + idx * 0.7) * wave * thickness * 0.45 : 0;

        leftBank[i] = {
          x: pts[i].x + nx * (waveShift + hw),
          y: pts[i].y + ny * (waveShift + hw),
        };
        rightBank[i] = {
          x: pts[i].x + nx * (waveShift - hw),
          y: pts[i].y + ny * (waveShift - hw),
        };
      }

      ctx.save();
      ctx.globalAlpha = opacity;
      if (softness > 0) {
        ctx.shadowColor = color;
        ctx.shadowBlur = softness * 26;
      }

      if (fade) {
        const grad = ctx.createLinearGradient(pts[0].x, pts[0].y, pts[n - 1].x, pts[n - 1].y);
        grad.addColorStop(0, color);
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
      } else {
        ctx.fillStyle = color;
      }

      ctx.beginPath();
      ctx.moveTo(leftBank[0].x, leftBank[0].y);
      for (let i = 1; i < n - 1; i++) {
        const mx = (leftBank[i].x + leftBank[i + 1].x) * 0.5;
        const my = (leftBank[i].y + leftBank[i + 1].y) * 0.5;
        ctx.quadraticCurveTo(leftBank[i].x, leftBank[i].y, mx, my);
      }
      ctx.lineTo(leftBank[n - 1].x, leftBank[n - 1].y);
      ctx.lineTo(rightBank[n - 1].x, rightBank[n - 1].y);
      for (let i = n - 2; i > 0; i--) {
        const mx = (rightBank[i].x + rightBank[i - 1].x) * 0.5;
        const my = (rightBank[i].y + rightBank[i - 1].y) * 0.5;
        ctx.quadraticCurveTo(rightBank[i].x, rightBank[i].y, mx, my);
      }
      ctx.lineTo(rightBank[0].x, rightBank[0].y);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(2.5, Math.max(0.4, (now - lastTime) / 16.6667));
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      if (pointerActive) {
        const activeColors = colorsRef.current;
        const total = Math.min(strands.length, activeColors.length);

        for (let idx = 0; idx < total; idx++) {
          const s = strands[idx];
          const centeredIdx = idx - (total - 1) / 2;
          const offset = centeredIdx * spread;
          const tx = mouse.x + offset * 0.85;
          const ty = mouse.y + offset * 0.65;
          const strandK = springK * (1 - idx * 0.08);
          const strandFollow = Math.max(0.1, followAlpha * (1 - idx * 0.06));

          s.vel.x = (s.vel.x + (tx - s.pts[0].x) * strandK * dt) * Math.pow(damp, dt);
          s.vel.y = (s.vel.y + (ty - s.pts[0].y) * strandK * dt) * Math.pow(damp, dt);
          s.pts[0].x += s.vel.x * dt;
          s.pts[0].y += s.vel.y * dt;

          const f = 1 - Math.pow(1 - strandFollow, dt);
          for (let i = 1; i < s.pts.length; i++) {
            s.pts[i].x += (s.pts[i - 1].x - s.pts[i].x) * f;
            s.pts[i].y += (s.pts[i - 1].y - s.pts[i].y) * f;
          }

          drawStrand(s, idx, activeColors[idx], now);
        }
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [bounce, colors.length, fade, length, opacity, shape, softness, spread, stiffness, thickness, wave]);

  return (
    <div
      ref={hostRef}
      className={className}
      aria-hidden="true"
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        backgroundColor,
        pointerEvents: 'none',
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
}
