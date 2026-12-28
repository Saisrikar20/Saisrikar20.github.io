'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import createGlobe, { type COBEOptions } from 'cobe';
import {
  Bot,
  Boxes,
  Cloud,
  Code2,
  Cpu,
  Database,
  FileCode2,
  FileText,
  Flame,
  GitBranch,
  Globe,
  Layers,
  LayoutGrid,
  Lock,
  Network,
  Radar,
  Server,
  ShieldAlert,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Terminal,
  Waves,
  Wrench,
} from 'lucide-react';

export type SkillGroup = {
  slug: string;
  category: string;
  skills: readonly string[];
};

type SphereNode = {
  name: string;
  category: string;
  slug: string;
};

/** Maps each skill to a sharp vector icon matching its domain. */
function SkillVectorIcon({ name, category }: { name: string; category: string }) {
  const n = name.toLowerCase();
  const c = category.toLowerCase();
  const props = { size: 14, strokeWidth: 1.85, 'aria-hidden': true as const };

  if (n.includes('python')) return <Code2 {...props} />;
  if (n.includes('rust')) return <Cpu {...props} />;
  if (n.includes('typescript') || n === 'c' || n === 'java') return <FileCode2 {...props} />;
  if (n.includes('sql') || n.includes('postgres') || n.includes('sqlite') || n.includes('chroma')) {
    return <Database {...props} />;
  }
  if (n.includes('snowflake')) return <Snowflake {...props} />;
  if (n.includes('pytorch') || n.includes('tensorflow')) return <Flame {...props} />;
  if (n.includes('scikit') || n.includes('numpy') || n.includes('pandas') || n.includes('polars') || n.includes('matplotlib')) {
    return <Boxes {...props} />;
  }
  if (n.includes('langchain') || n.includes('langgraph') || n.includes('ollama')) return <Bot {...props} />;
  if (n.includes('docling')) return <FileText {...props} />;
  if (n.includes('next') || n.includes('react') || n.includes('tailwind') || n.includes('streamlit') || n.includes('playwright')) {
    return <Globe {...props} />;
  }
  if (n.includes('fastapi') || n.includes('flask')) return <Server {...props} />;
  if (n.includes('librosa')) return <Waves {...props} />;
  if (n.includes('google cloud') || n.includes('vertex') || n.includes('gemini')) return <Cloud {...props} />;
  if (n.includes('prompt')) return <ShieldAlert {...props} />;
  if (n.includes('air-gapped') || n.includes('metasploit') || n.includes('kali') || n.includes('tryhackme')) {
    return <ShieldCheck {...props} />;
  }
  if (n.includes('wireshark')) return <Network {...props} />;
  if (n.includes('nmap')) return <Radar {...props} />;
  if (n.includes('docker')) return <Boxes {...props} />;
  if (n.includes('git')) return <GitBranch {...props} />;
  if (n.includes('bash') || n.includes('linux') || n.includes('virtualbox')) return <Terminal {...props} />;
  if (n.includes('vs code')) return <Code2 {...props} />;

  if (c.includes('language')) return <Terminal {...props} />;
  if (c.includes('framework')) return <Layers {...props} />;
  if (c.includes('security')) return <Lock {...props} />;
  return <Wrench {...props} />;
}

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const BASE_VEL_X = 0.00018;
const BASE_VEL_Y = 0.00095;
const CURVE_SAMPLES = 128;

type Vec3 = { x: number; y: number; z: number };

// Two tilted satellite orbit rings wrapping around Earth
function makeTiltedOrbit(tiltXDeg: number, tiltZDeg: number): Vec3[] {
  const tx = (tiltXDeg * Math.PI) / 180;
  const tz = (tiltZDeg * Math.PI) / 180;
  const cosTx = Math.cos(tx);
  const sinTx = Math.sin(tx);
  const cosTz = Math.cos(tz);
  const sinTz = Math.sin(tz);

  return Array.from({ length: CURVE_SAMPLES + 1 }, (_, i) => {
    const a = (i / CURVE_SAMPLES) * Math.PI * 2;
    const x0 = Math.cos(a);
    const z0 = Math.sin(a);
    // Tilt around X then Z
    const y1 = -z0 * sinTx;
    const z1 = z0 * cosTx;
    return {
      x: x0 * cosTz - y1 * sinTz,
      y: y1 * cosTz + x0 * sinTz,
      z: z1,
    };
  });
}

const ORBIT_RINGS: Vec3[][] = [makeTiltedOrbit(24, -14), makeTiltedOrbit(-28, 18)];

const GLOBE_MARKERS: COBEOptions['markers'] = [
  { location: [13.0827, 80.2707], size: 0.055 }, // Chennai
  { location: [37.7749, -122.4194], size: 0.032 }, // San Francisco
  { location: [51.5074, -0.1278], size: 0.032 }, // London
  { location: [35.6762, 139.6503], size: 0.032 }, // Tokyo
];

const GLOBE_ARCS: COBEOptions['arcs'] = [
  { from: [13.0827, 80.2707], to: [37.7749, -122.4194] },
  { from: [13.0827, 80.2707], to: [51.5074, -0.1278] },
  { from: [13.0827, 80.2707], to: [35.6762, 139.6503] },
];

function getGlobeThemeOpts(isLight: boolean): Pick<
  COBEOptions,
  'dark' | 'diffuse' | 'mapSamples' | 'mapBrightness' | 'mapBaseBrightness' | 'baseColor' | 'glowColor' | 'markerColor' | 'arcColor' | 'arcWidth' | 'arcHeight'
> {
  if (isLight) {
    return {
      dark: 0,
      diffuse: 1.0,
      mapSamples: 18000,
      mapBrightness: 4.8,
      mapBaseBrightness: 0.03,
      baseColor: [0.93, 0.95, 0.99],
      glowColor: [0.22, 0.42, 0.92],
      markerColor: [0.114, 0.306, 0.847],
      arcColor: [0.114, 0.306, 0.847],
      arcWidth: 0.45,
      arcHeight: 0.25,
    };
  }
  return {
    dark: 1,
    diffuse: 0.95,
    mapSamples: 18000,
    mapBrightness: 8.5,
    mapBaseBrightness: 0.05,
    baseColor: [0.42, 0.42, 0.46],
    glowColor: [0.84, 0.33, 0.29],
    markerColor: [0.96, 0.42, 0.36],
    arcColor: [0.84, 0.33, 0.29],
    arcWidth: 0.45,
    arcHeight: 0.25,
  };
}

function appendOrbitCurve(
  pts: Vec3[],
  cx: number,
  cy: number,
  radius: number,
  earthR: number,
  cosX: number,
  sinX: number,
  cosY: number,
  sinY: number,
  frontCmds: string[],
  backCmds: string[],
) {
  let prevFront = false;
  let prevBack = false;

  for (let i = 0; i < pts.length; i++) {
    const sp = pts[i];
    const x1 = sp.x * cosY - sp.z * sinY;
    const z1 = sp.z * cosY + sp.x * sinY;
    const y2 = sp.y * cosX - z1 * sinX;
    const z2 = z1 * cosX + sp.y * sinX;

    const perspective = 2.6 / (2.6 - z2 * 0.85);
    const dx = x1 * radius * perspective;
    const dy = y2 * radius * perspective;
    const px = cx + dx;
    const py = cy + dy;
    const coord = `${px.toFixed(1)},${py.toFixed(1)}`;
    const behindEarth = z2 < 0 && Math.hypot(dx, dy) < earthR * 0.98;

    if (z2 >= 0) {
      frontCmds.push(`${prevFront ? 'L' : 'M'}${coord}`);
      prevFront = true;
      prevBack = false;
    } else if (!behindEarth) {
      backCmds.push(`${prevBack ? 'L' : 'M'}${coord}`);
      prevBack = true;
      prevFront = false;
    } else {
      prevFront = false;
      prevBack = false;
    }
  }
}

function shortLabel(category: string) {
  if (category.includes('Frameworks')) return 'Frameworks';
  if (category.includes('Tools')) return 'Tools & Data';
  return category;
}

/** Interactive 3D Earth-style Fibonacci skill globe with hover-pause, drag, and plain-grid toggle. */
export function SkillSphere({ groups }: { groups: SkillGroup[] }) {
  const [view, setView] = useState<'globe' | 'plain'>('globe');
  const [filter, setFilter] = useState<string>('all');
  const [hovered, setHovered] = useState<SphereNode | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const earthHostRef = useRef<HTMLDivElement>(null);
  const earthCanvasRef = useRef<HTMLCanvasElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const orbitBackRef = useRef<SVGPathElement>(null);
  const orbitFrontRef = useRef<SVGPathElement>(null);

  const totalCount = useMemo(() => groups.reduce((acc, g) => acc + g.skills.length, 0), [groups]);

  const nodes = useMemo<SphereNode[]>(() => {
    const list =
      filter === 'all'
        ? groups.flatMap((g) => g.skills.map((name) => ({ name, category: g.category, slug: g.slug })))
        : (groups.find((g) => g.slug === filter)?.skills ?? []).map((name) => ({
            name,
            category: groups.find((g) => g.slug === filter)?.category ?? '',
            slug: filter,
          }));
    return list;
  }, [filter, groups]);

  // Precompute Fibonacci golden-spiral coordinates on the unit sphere.
  const basePoints = useMemo(() => {
    const n = nodes.length;
    return nodes.map((_, i) => {
      const y = n === 1 ? 0 : 1 - (i / (n - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = GOLDEN_ANGLE * i;
      return {
        x: Math.cos(theta) * r,
        y,
        z: Math.sin(theta) * r,
      };
    });
  }, [nodes]);

  useEffect(() => {
    if (view !== 'globe') return;
    const stage = stageRef.current;
    const earthHost = earthHostRef.current;
    const earthCanvas = earthCanvasRef.current;
    if (!stage || !earthHost || !earthCanvas || !basePoints.length) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rotX = 0.28;
    let rotY = -0.35;
    let velX = BASE_VEL_X;
    let velY = BASE_VEL_Y;
    let paused = stage.matches(':hover');
    let dragging = false;
    let lastPtrX = 0;
    let lastPtrY = 0;
    let raf = 0;
    setIsPaused(paused);

    const measureEarthBox = () => {
      const rect = stage.getBoundingClientRect();
      return Math.max(140, Math.round(Math.min(rect.width, rect.height) * 0.72));
    };

    let earthBox = measureEarthBox();
    earthHost.style.width = `${earthBox}px`;
    earthHost.style.height = `${earthBox}px`;

    const isLightTheme = () => document.documentElement.dataset.theme === 'light';
    const globe = createGlobe(earthCanvas, {
      devicePixelRatio: dpr,
      width: earthBox,
      height: earthBox,
      phi: rotY,
      theta: rotX,
      scale: 1,
      markers: GLOBE_MARKERS,
      arcs: GLOBE_ARCS,
      ...getGlobeThemeOpts(isLightTheme()),
    });

    const themeObserver = new MutationObserver(() => {
      globe.update(getGlobeThemeOpts(isLightTheme()));
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    const project = () => {
      const rect = stage.getBoundingClientRect();
      const size = Math.min(rect.width, rect.height);
      if (size <= 0) return;

      const nextEarthBox = Math.max(140, Math.round(size * 0.72));
      if (Math.abs(nextEarthBox - earthBox) > 2) {
        earthBox = nextEarthBox;
        earthHost.style.width = `${earthBox}px`;
        earthHost.style.height = `${earthBox}px`;
        globe.update({ width: earthBox, height: earthBox });
      }

      // Orbit shell outside Earth silhouette (COBE at scale=1 draws sphere radius = 0.4 * boxSize)
      const earthR = earthBox * 0.4;
      const orbitR = size * 0.42;
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);

      // Read every width before writing any style, so the loop never forces a reflow.
      const widths = basePoints.map((_, i) => itemRefs.current[i]?.offsetWidth ?? 0);

      for (let i = 0; i < basePoints.length; i++) {
        const p = basePoints[i];
        const x1 = p.x * cosY - p.z * sinY;
        const z1 = p.z * cosY + p.x * sinY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + p.y * sinX;

        const perspective = 2.6 / (2.6 - z2 * 0.85);
        const dx = x1 * orbitR * perspective;
        const dy = y2 * orbitR * perspective;
        const depth = (z2 + 1) / 2;
        const scale = 0.68 + depth * 0.36;
        // Keep the whole label inside the stage on narrow screens.
        const half = Math.min(cx, (widths[i] * scale) / 2 + 2);
        const px = Math.min(rect.width - half, Math.max(half, cx + dx));
        const py = cy + dy;

        const occludedBehindEarth = z2 < 0 && Math.hypot(dx, dy) < earthR * 0.96;
        const alpha = occludedBehindEarth
          ? 0.03
          : z2 < 0
            ? 0.14 + depth * 0.16
            : 0.72 + depth * 0.28;

        const el = itemRefs.current[i];
        if (el) {
          el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
          el.style.opacity = alpha.toFixed(3);
          el.dataset.back = String(z2 < 0);
          // Back-orbit skills render behind Earth canvas (zIndex 2), front-orbit in front (zIndex >= 10)
          el.style.zIndex = z2 < 0 ? '1' : String(10 + Math.round(depth * 90));
          el.style.pointerEvents = z2 >= -0.15 && !occludedBehindEarth ? 'auto' : 'none';
        }
      }

      const orbitFront: string[] = [];
      const orbitBack: string[] = [];
      for (const ring of ORBIT_RINGS) {
        appendOrbitCurve(ring, cx, cy, orbitR, earthR, cosX, sinX, cosY, sinY, orbitFront, orbitBack);
      }
      if (orbitBackRef.current) orbitBackRef.current.setAttribute('d', orbitBack.join(' '));
      if (orbitFrontRef.current) orbitFrontRef.current.setAttribute('d', orbitFront.join(' '));

      // Lock COBE horizontal spin (`phi`) & vertical tilt (`theta`) to the orbital nodes
      globe.update({
        phi: rotY + 1.4,
        theta: rotX * 0.75,
      });
    };

    project();
    if (reduced) {
      return () => {
        themeObserver.disconnect();
        globe.destroy();
      };
    }

    const tick = () => {
      if (!dragging && !paused) {
        rotX += velX;
        rotY += velY;
      }
      project();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastPtrX = e.clientX;
      lastPtrY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastPtrX;
      const dy = e.clientY - lastPtrY;
      lastPtrX = e.clientX;
      lastPtrY = e.clientY;
      rotY += dx * 0.0065;
      rotX = Math.max(-0.85, Math.min(0.85, rotX - dy * 0.0065));
    };
    const onPointerUp = () => {
      dragging = false;
    };
    const onPointerEnter = () => {
      paused = true;
      setIsPaused(true);
    };
    const onPointerLeave = () => {
      paused = false;
      dragging = false;
      velX = BASE_VEL_X;
      velY = BASE_VEL_Y;
      setIsPaused(false);
    };

    stage.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    stage.addEventListener('pointerenter', onPointerEnter);
    stage.addEventListener('pointerleave', onPointerLeave);

    return () => {
      cancelAnimationFrame(raf);
      themeObserver.disconnect();
      stage.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      stage.removeEventListener('pointerenter', onPointerEnter);
      stage.removeEventListener('pointerleave', onPointerLeave);
      globe.destroy();
    };
  }, [basePoints, view]);

  return (
    <div id="skills" className="sphere-wrap">
      <div className="sphere-head">
        {view === 'globe' ? (
          <div className="sphere-tabs" role="tablist" aria-label="Filter skills on globe">
            <button
              type="button"
              role="tab"
              aria-selected={filter === 'all'}
              className="sphere-tab"
              data-active={filter === 'all'}
              onClick={() => setFilter('all')}
            >
              <Sparkles size={13} strokeWidth={1.75} aria-hidden="true" />
              All <span>{totalCount}</span>
            </button>
            {groups.map((g) => (
              <button
                key={g.slug}
                type="button"
                role="tab"
                aria-selected={filter === g.slug}
                className="sphere-tab"
                data-active={filter === g.slug}
                onClick={() => setFilter(g.slug)}
              >
                {shortLabel(g.category)} <span>{g.skills.length}</span>
              </button>
            ))}
          </div>
        ) : (
          <p className="sphere-plain-meta">
            Technical stack · <span>{totalCount} skills</span>
          </p>
        )}

        <div className="sphere-view-toggle" role="group" aria-label="Technical skills display mode">
          <button
            type="button"
            className="sphere-view-btn"
            aria-pressed={view === 'globe'}
            onClick={() => setView('globe')}
          >
            <Globe size={13} strokeWidth={1.85} aria-hidden="true" />
            <span>Globe</span>
          </button>
          <button
            type="button"
            className="sphere-view-btn"
            aria-pressed={view === 'plain'}
            onClick={() => setView('plain')}
          >
            <LayoutGrid size={13} strokeWidth={1.85} aria-hidden="true" />
            <span>Plain</span>
          </button>
        </div>
      </div>

      {view === 'globe' ? (
        <>
          <div
            ref={stageRef}
            className="sphere-stage"
            data-paused={isPaused}
            aria-label="Interactive 3D Earth-style spiralling technical stack globe"
          >
            <svg className="sphere-wireframe sphere-wireframe-back" aria-hidden="true">
              <path ref={orbitBackRef} className="sphere-orbit-back" />
            </svg>

            <div ref={earthHostRef} className="sphere-earth-host" aria-hidden="true">
              <canvas ref={earthCanvasRef} className="sphere-earth-canvas" />
            </div>

            <svg className="sphere-wireframe sphere-wireframe-front" aria-hidden="true">
              <path ref={orbitFrontRef} className="sphere-orbit-front" />
            </svg>

            {nodes.map((node, i) => (
              <div
                key={`${node.slug}-${node.name}`}
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                className="sphere-node"
                data-highlighted={hovered?.name === node.name}
                onMouseEnter={() => setHovered(node)}
                onMouseLeave={() => setHovered((cur) => (cur?.name === node.name ? null : cur))}
              >
                <span className="sphere-node-icon">
                  <SkillVectorIcon name={node.name} category={node.category} />
                </span>
                <span className="sphere-node-label">{node.name}</span>
              </div>
            ))}
          </div>

          <div className="sphere-status" aria-live="polite">
            {hovered ? (
              <>
                <span className="sphere-status-cat">{hovered.category}</span>
                <span aria-hidden="true">·</span>
                <strong>{hovered.name}</strong>
              </>
            ) : isPaused ? (
              <span>Paused · Drag to rotate · {nodes.length} skills</span>
            ) : (
              <span><span className="hover-only">Hover to pause · </span>Drag to rotate · {nodes.length} skills</span>
            )}
          </div>
        </>
      ) : (
        <div className="stack-plain-grid">
          {groups.map((g) => (
            <article
              key={g.slug}
              className="surface-card stack-plain-card"
              aria-label={g.category}
            >
              <header className="stack-plain-head">
                <h3>{g.category}</h3>
                <span>{g.skills.length}</span>
              </header>
              <ul className="stack-plain-chips">
                {g.skills.map((skill) => (
                  <li key={skill} className="stack-plain-chip">
                    <span className="sphere-node-icon">
                      <SkillVectorIcon name={skill} category={g.category} />
                    </span>
                    <span>{skill}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
