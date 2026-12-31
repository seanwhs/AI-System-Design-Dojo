import { BEAT_META, BEAT_ORDER } from '../types';
import type { Beat, Callout } from '../types';
import { cn } from '@/lib/utils';

const TONE_ACTIVE: Record<Callout['tone'], string> = {
  info: 'border-iris bg-iris/15 text-iris-deep',
  warn: 'border-warn bg-warn/15 text-warn',
  error: 'border-danger bg-danger/15 text-danger',
  ok: 'border-good bg-good/15 text-good',
};

const TONE_PAST: Record<Callout['tone'], string> = {
  info: 'border-iris/40 text-iris-deep',
  warn: 'border-warn/40 text-warn',
  error: 'border-danger/40 text-danger',
  ok: 'border-good/40 text-good',
};

/** Five-beat arc indicator: Problem → Technique → Insight → Case → Recap. */
export function BeatBadge({ beat, compact = false }: { beat: Beat; compact?: boolean }) {
  const currentIdx = BEAT_ORDER.indexOf(beat);
  return (
    <ol className={cn('flex flex-wrap items-center gap-1')} aria-label="Five-beat lesson arc">
      {BEAT_ORDER.map((b, i) => {
        const meta = BEAT_META[b];
        const isCurrent = i === currentIdx;
        const isPast = i < currentIdx;
        return (
          <li key={b} aria-current={isCurrent ? 'step' : undefined}>
            <span
              className={cn(
                'inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium',
                isCurrent ? TONE_ACTIVE[meta.tone] : isPast ? TONE_PAST[meta.tone] : 'border-line text-ink2',
              )}
            >
              {meta.label}
              {compact ? null : isPast ? ' ✓' : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
