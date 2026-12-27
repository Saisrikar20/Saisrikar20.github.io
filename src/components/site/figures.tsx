import React from 'react';
import type { Project } from '@/lib/keystatic';
import { Picture } from './Picture';

/* DocMind: two lanes, two independent engines. */
export function DocMindFigure() {
  const Engine = ({ role, note }: { role: string; note: string }) => (
    <li className="lane-engine">
      <strong>{role}</strong>
      <span>{note}</span>
    </li>
  );
  return (
    <figure className="figure lanes">
      <div className="lane">
        <p className="lane-title">Index</p>
        <ol>
          <li>Document</li>
          <li>Docling</li>
          <li>Chunks</li>
          <Engine role="Embedding engine" note="Ollama, NIM or OpenAI" />
          <li>ChromaDB</li>
        </ol>
      </div>
      <div className="lane">
        <p className="lane-title">Ask</p>
        <ol>
          <li>Question</li>
          <li>Nearest chunks</li>
          <Engine role="Generation engine" note="Ollama, NIM or OpenAI" />
          <li>Answer and sources</li>
        </ol>
      </div>
      <figcaption>Each engine is chosen on its own. Set both to Ollama and nothing leaves the machine.</figcaption>
    </figure>
  );
}

/* MailShield AI: what the vote produces for every pair of answers in the default mode. */
const LABELS = ['Important', 'Normal', 'Low', 'Spam'] as const;
type Label = (typeof LABELS)[number];

function vote(first: Label, second: Label): Label {
  if (first === 'Low' || first === 'Spam') return first; // the second model is not called
  if (first === second) return first;
  return second === 'Important' ? 'Important' : first;
}

export function VoteFigure() {
  return (
    <figure className="figure vote">
      <table>
        <caption className="sr-only">Final label for each pair of model answers</caption>
        <thead>
          <tr>
            <td />
            {LABELS.map((l) => (
              <th key={l} scope="col">
                <span className="vote-model">mistral</span> {l}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {LABELS.map((first) => (
            <tr key={first}>
              <th scope="row">
                <span className="vote-model">phi3</span> {first}
              </th>
              {first === 'Low' || first === 'Spam' ? (
                <td colSpan={4} data-skipped>
                  {first}, second model not called
                </td>
              ) : (
                LABELS.map((second) => {
                  const result = vote(first, second);
                  return (
                    <td key={second} data-important={result === 'Important'}>
                      {result}
                    </td>
                  );
                })
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <figcaption>Every possible outcome. When both models vote, one “important” is enough.</figcaption>
    </figure>
  );
}

/* HackMentor AI: the gates around the model. */
export function GatesFigure() {
  const gates = [
    ['File checks', 'archive bombs, renamed files'],
    ['Input firewall', 'overrides, role changes, score requests'],
    ['Language model', 'five criteria'],
    ['Schema', 'wrong shape'],
    ['Output check', 'leaked prompt or rubric'],
  ];
  return (
    <figure className="figure gates">
      <ol>
        {gates.map(([name, note], i) => (
          <li key={name} data-model={i === 2}>
            <strong>{name}</strong>
            <span>{i === 2 ? note : `stops ${note}`}</span>
          </li>
        ))}
      </ol>
      <figcaption>The model is one step out of five. The other four assume the input is hostile.</figcaption>
    </figure>
  );
}

/* GameLap: memory use, from the README. */
export function MemoryFigure() {
  const max = 72.7; // The larger bar fills the width, the other is drawn to the same scale.
  const pct = (n: number) => `${(n / max) * 100}%`;
  return (
    <figure className="figure memory">
      <dl>
        <div>
          <dt>Rust</dt>
          <dd>10–18 MB</dd>
          <span className="memory-track" aria-hidden="true">
            <span className="memory-fill" style={{ width: pct(10) }} />
            <span className="memory-range" style={{ left: pct(10), width: pct(8) }} />
          </span>
        </div>
        <div>
          <dt>Python</dt>
          <dd>72.7 MB</dd>
          <span className="memory-track" aria-hidden="true">
            <span className="memory-fill memory-fill-muted" style={{ width: pct(72.7) }} />
          </span>
        </div>
      </dl>
      <figcaption>Memory used by each version, drawn to scale. The faded end is the range. Figures from the project README.</figcaption>
    </figure>
  );
}

/* Voice emotion: a real mel filterbank, computed from the mel formula. */
export function MelFigure() {
  const filters = 24;
  const fMax = 8000;
  const mel = (f: number) => 2595 * Math.log10(1 + f / 700);
  const hz = (m: number) => 700 * (10 ** (m / 2595) - 1);
  const points = Array.from({ length: filters + 2 }, (_, i) => hz((mel(fMax) * i) / (filters + 1)));
  const x = (f: number) => ((f / fMax) * 1000).toFixed(1);
  return (
    <figure className="figure mel">
      <svg viewBox="0 0 1000 150" preserveAspectRatio="none" role="img" aria-label="Triangular filters, narrow at low frequencies and wide at high frequencies">
        {Array.from({ length: filters }, (_, i) => (
          <path key={i} d={`M${x(points[i])} 149 L${x(points[i + 1])} 4 L${x(points[i + 2])} 149`} />
        ))}
      </svg>
      <div className="mel-axis" aria-hidden="true">
        <span>0 Hz</span>
        <span>4 kHz</span>
        <span>8 kHz</span>
      </div>
      <figcaption>A mel filterbank, the step behind MFCCs. Low frequencies get finer filters because hearing does too.</figcaption>
    </figure>
  );
}

/* ML pipelines: every attempt on the sonar data, from the README. */
export function AttemptsFigure() {
  const rows = [
    ['Logistic regression', '', '76.2%', 'Baseline'],
    ['With scaling', '', '52.4%', 'Stopped before converging'],
    ['Pipeline and cross-validation', '66.4%', '', 'Right setup, weak model'],
    ['Random forest', '66.4%', '76.2%', '100% on training data'],
    ['Random forest, constrained', '70.2%', '73.8%', 'Better, not enough'],
    ['SVM, defaults', '~64%', '78.6%', 'Right model, wrong settings'],
    ['SVM, tuned', '83.1%', '90.5%', 'Final'],
  ];
  return (
    <figure className="figure attempts">
      <div className="table-scroll" tabIndex={0} role="region" aria-label="Sonar model attempts">
        <table>
          <thead>
            <tr>
              <th scope="col">Attempt</th>
              <th scope="col">Cross-validated</th>
              <th scope="col">Test</th>
              <th scope="col">What happened</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([name, cv, test, note]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>{cv || <span className="sr-only">not measured</span>}</td>
                <td>{test || <span className="sr-only">not measured</span>}</td>
                <td>{note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption>Accuracy on the sonar data, in the order I tried things.</figcaption>
    </figure>
  );
}

/* Any project without its own drawing: its steps, in order. */
export function StepsFigure({ steps }: { steps: readonly { name: string }[] }) {
  return (
    <figure className="figure lanes">
      <div className="lane lane-plain">
        <ol style={{ '--steps': steps.length } as React.CSSProperties}>
          {steps.map((s) => (
            <li key={s.name}>{s.name}</li>
          ))}
        </ol>
      </div>
    </figure>
  );
}

/** Drawings made for one project, chosen in the CMS. `short` marks a small version of the
    architecture diagram, which the project page leaves out because it has the full one. */
const DRAWINGS: Record<string, { Figure: React.ComponentType; layout: 'wide' | 'side'; short?: boolean }> = {
  lanes: { Figure: DocMindFigure, layout: 'wide', short: true },
  vote: { Figure: VoteFigure, layout: 'side' },
  gates: { Figure: GatesFigure, layout: 'wide', short: true },
  memory: { Figure: MemoryFigure, layout: 'wide' },
  mel: { Figure: MelFigure, layout: 'wide' },
  attempts: { Figure: AttemptsFigure, layout: 'side' },
};

/** What a project shows, and how it is set: across the page, or beside the text. */
export function projectVisual({ entry }: Project): { node: React.ReactNode; layout: 'wide' | 'side'; onPage: boolean } | null {
  const drawing = DRAWINGS[entry.drawing];
  if (drawing) return { node: <drawing.Figure />, layout: drawing.layout, onPage: !drawing.short };
  if (entry.drawing === 'none') return null;
  if (entry.picture.file) return { node: <Picture {...entry.picture} />, layout: 'side', onPage: true };
  const { steps } = entry.caseStudy;
  if (steps.length > 1) return { node: <StepsFigure steps={steps.slice(0, 6)} />, layout: 'wide', onPage: false };
  return null;
}
