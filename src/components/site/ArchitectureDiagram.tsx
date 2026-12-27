import React from 'react';
import type { CaseStudy } from '@/lib/keystatic';

type Point = [number, number];

const KEY = { model: 'Model', store: 'Stored data', guard: 'Check' } as const;

/** Straight if the boxes line up. Otherwise one corner, placed in an empty cell. */
function route(from: Point, to: Point, taken: Set<string>): Point[] {
  if (from[0] === to[0] || from[1] === to[1]) return [from, to];
  const across: Point = [to[0], from[1]];
  const down: Point = [from[0], to[1]];
  return [from, taken.has(across.join()) ? down : across, to];
}

/** The side of the target box where the last segment arrives. */
function arrival([a, b]: Point, [c, d]: Point) {
  if (b === d) return a < c ? 'left' : 'right';
  return b < d ? 'top' : 'bottom';
}

export function ArchitectureDiagram({ diagram }: { diagram: CaseStudy['diagram'] }) {
  const { edges, alt, caption } = diagram;
  const nodes = diagram.nodes.map((n) => ({ ...n, at: [n.column ?? 0, n.row ?? 0] as Point }));
  const taken = new Set(nodes.map((n) => n.at.join()));
  // A line to a box that does not exist is left out, so a typo in the CMS cannot break the site.
  const routes = edges.flatMap(({ from, to, conditional }) => {
    const a = nodes.find((n) => n.id === from);
    const b = nodes.find((n) => n.id === to);
    return a && b ? [{ to, alt: conditional, points: route(a.at, b.at, taken) }] : [];
  });
  const kinds = (Object.keys(KEY) as (keyof typeof KEY)[]).filter((k) => nodes.some((n) => n.kind === k));
  const size = {
    '--cols': Math.max(...nodes.map((n) => n.at[0])) + 1,
    '--rows': Math.max(...nodes.map((n) => n.at[1])) + 1,
  } as React.CSSProperties;

  return (
    <figure className="figure diagram">
      <div className="diagram-grid" style={size} role="img" aria-label={alt || caption || 'Architecture diagram'}>
        {routes.flatMap((r, i) =>
          r.points.slice(1).map((end, j) => {
            const start = r.points[j];
            const style = {
              '--x': Math.min(start[0], end[0]),
              '--y': Math.min(start[1], end[1]),
              '--w': Math.abs(start[0] - end[0]),
              '--h': Math.abs(start[1] - end[1]),
            } as React.CSSProperties;
            return <span key={`${i}-${j}`} className="diagram-line" data-axis={start[1] === end[1] ? 'x' : 'y'} data-alt={r.alt} style={style} />;
          }),
        )}
        {nodes.map((n) => (
          <div key={n.id} className="diagram-cell" style={{ '--c': n.at[0], '--r': n.at[1] } as React.CSSProperties}>
            <div className="diagram-node" data-kind={n.kind}>
              <strong>{n.label}</strong>
              {n.note && <span>{n.note}</span>}
            </div>
            {Array.from(new Set(routes.filter((r) => r.to === n.id).map((r) => arrival(r.points[r.points.length - 2], n.at)))).map((side) => (
              <span key={side} className="diagram-tip" data-side={side} />
            ))}
          </div>
        ))}
      </div>
      {kinds.length > 0 && (
        <p className="diagram-key" aria-hidden="true">
          {kinds.map((k) => (
            <span key={k}>
              <span className="diagram-node" data-kind={k} />
              {KEY[k]}
            </span>
          ))}
        </p>
      )}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
