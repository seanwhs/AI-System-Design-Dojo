"use client";
import { useEffect, useState } from 'react';
import { ENGINE_LABELS } from '../engineMatrix';
import type { EngineNote, LensFilter } from '../types';
import { sourceById } from '../sources';

const FILTERS: LensFilter[] = ['all', 'postgres', 'mysql-innodb', 'sqlite'];
const LENS_KEY = 'adsd.internals.lens';

/**
 * Engine Lens: filters the active step's engine notes. When the active lens
 * has no note for this step, an explicit placeholder renders (never hidden).
 * The chosen lens persists locally; no accounts, no telemetry.
 */
export function EngineLens({ notes }: { notes: EngineNote[] | undefined }) {
  const [lens, setLens] = useState<LensFilter>('all');

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LENS_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration of a persisted preference (localStorage is an external store)
      if (raw === 'postgres' || raw === 'mysql-innodb' || raw === 'sqlite') setLens(raw);
    } catch { /* private mode */ }
  }, []);

  const pick = (f: LensFilter) => {
    setLens(f);
    try { localStorage.setItem(LENS_KEY, f); } catch { /* ignore */ }
  };

  const visible = lens === 'all' ? (notes ?? []) : (notes ?? []).filter((n) => n.engine === lens);

  return (
    <section aria-label="Engine Lens" className="internals-panel">
      <div role="group" aria-label="Filter engine notes by database engine" className="flex flex-wrap gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={lens === f}
            onClick={() => pick(f)}
            className={`internals-lens-btn${lens === f ? ' on' : ''}`}
          >
            {ENGINE_LABELS[f]}
          </button>
        ))}
      </div>
      <div className="mt-3 space-y-2">
        {visible.length === 0 ? (
          <p className="text-sm text-ink2">
            {lens === 'all'
              ? 'No engine divergence notes for this step.'
              : 'No material divergence for this engine at this step.'}
          </p>
        ) : (
          visible.map((n, i) => {
            const src = n.sourceId ? sourceById(n.sourceId) : undefined;
            return (
              <div key={`${n.engine}-${i}`} className="internals-note">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-ink">{ENGINE_LABELS[n.engine]}</span>
                  {src ? (
                    <a href={src.url} target="_blank" rel="noreferrer" className="text-xs text-iris-deep hover:underline">
                      source ↗
                    </a>
                  ) : null}
                </div>
                <p className="mt-1 text-sm leading-relaxed text-ink2">{n.summary}</p>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
