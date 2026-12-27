'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from './icons';

export interface Command {
  group: string;
  label: string;
  href?: string;
  external?: boolean;
  download?: boolean;
  run?: () => void;
}

// Opened from the keyboard many times a day, so it appears at once, with no animation.
export function CommandPalette({ commands, onClose }: { commands: Command[]; onClose: () => void }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  const results = useMemo(() => {
    const parts = query.toLowerCase().split(/\s+/).filter(Boolean);
    return commands.filter((c) => parts.every((p) => `${c.group} ${c.label}`.toLowerCase().includes(p)));
  }, [commands, query]);

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [index, results]);

  const execute = (command?: Command) => {
    if (!command) return;
    onClose();
    if (command.run) command.run();
    else if (command.external) window.open(command.href, '_blank', 'noopener,noreferrer');
    else if (command.download) {
      const a = document.createElement('a');
      a.href = command.href!;
      a.download = 'Sai_Srikar_B_Resume.pdf';
      a.click();
    } else router.push(command.href!);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const last = results.length - 1;
    if (e.key === 'ArrowDown') setIndex((i) => (i >= last ? 0 : i + 1));
    else if (e.key === 'ArrowUp') setIndex((i) => (i <= 0 ? Math.max(last, 0) : i - 1));
    else if (e.key === 'Enter') execute(results[index]);
    else return;
    e.preventDefault();
  };

  return (
    <dialog
      ref={dialogRef}
      className="palette"
      aria-label="Search the site"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="palette-panel" onKeyDown={onKeyDown}>
        <div className="palette-input">
          <Search />
          <input
            autoFocus
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={results[index] ? `palette-${index}` : undefined}
            aria-label="Search pages, projects and actions"
            placeholder="Search pages, projects and actions"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIndex(0);
            }}
          />
          <kbd>Esc</kbd>
        </div>
        <div id="palette-list" role="listbox" aria-label="Results" ref={listRef} className="palette-list">
          {results.map((c, i) => (
            <React.Fragment key={`${c.group}-${c.label}`}>
              {c.group !== results[i - 1]?.group && (
                <div className="palette-group" role="presentation">
                  {c.group}
                </div>
              )}
              <div
                id={`palette-${i}`}
                role="option"
                aria-selected={i === index}
                className="palette-item"
                onMouseMove={() => index !== i && setIndex(i)}
                onClick={() => execute(c)}
              >
                {c.label}
              </div>
            </React.Fragment>
          ))}
          {results.length === 0 && <p className="palette-empty">Nothing matches “{query}”.</p>}
        </div>
      </div>
    </dialog>
  );
}
