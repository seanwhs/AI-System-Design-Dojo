"use client";
import { useEffect, useRef } from 'react';
import type { DiagramStep, Lesson } from '../types';
import { cn } from '@/lib/utils';

/**
 * SQL & plan drawer synced to the active step: the step's snippet gets its
 * `highlightLines` highlighted and scrolled into view; other lines dim.
 * Plain monospace by design — deterministic, zero runtime highlighting deps.
 */

function HighlightedCode({
  code,
  highlightLines,
  active,
}: {
  code: string;
  highlightLines: number[] | undefined;
  active: boolean;
}) {
  const lineEls = useRef<Map<number, HTMLDivElement>>(new Map());

  useEffect(() => {
    if (!active || !highlightLines || highlightLines.length === 0) return;
    const first = Math.min(...highlightLines.filter((n) => Number.isFinite(n)));
    if (!Number.isFinite(first)) return;
    const el = lineEls.current.get(first);
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ block: 'nearest' });
    }
  }, [active, highlightLines]);

  const codeLines = code.split('\n');
  const highlightSet = new Set(highlightLines ?? []);
  const hasHighlight = active && highlightSet.size > 0;

  return (
    <div className="internals-code">
      {codeLines.map((line, i) => {
        const isHot = active && highlightSet.has(i);
        return (
          <div
            key={i}
            ref={(el) => {
              if (el) lineEls.current.set(i, el);
              else lineEls.current.delete(i);
            }}
            className={cn('internals-code-line', hasHighlight && !isHot && 'dim', isHot && 'hot')}
          >
            <span className="internals-code-no">{i + 1}</span>
            <span className="internals-code-text">{line || ' '}</span>
          </div>
        );
      })}
    </div>
  );
}

export function CodeSyncPane({
  snippets,
  activeRef,
}: {
  snippets: Lesson['snippets'];
  activeRef: DiagramStep['codeRef'];
}) {
  const entries = Object.entries(snippets);
  return (
    <section aria-label="SQL and execution plans" className="space-y-3">
      {entries.map(([id, snippet]) => {
        const isActive = activeRef?.snippetId === id;
        return (
          <div
            key={id}
            className={cn(
              'internals-panel transition-colors',
              isActive ? 'border-iris' : '',
            )}
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <h4 className="text-xs font-semibold text-ink">{snippet.title}</h4>
              <span className="internals-tag">{snippet.lang}</span>
            </div>
            <HighlightedCode
              code={snippet.code}
              highlightLines={isActive ? activeRef?.highlightLines : undefined}
              active={isActive}
            />
          </div>
        );
      })}
      {activeRef ? null : <p className="text-xs text-ink2">This step has no linked snippet.</p>}
    </section>
  );
}
