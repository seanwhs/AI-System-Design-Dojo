import { useCallback, useEffect, useState } from 'react';

export type PlaybackSpeed = 0.5 | 1 | 2;

const BASE_STEP_MS = 2400;

function clampStep(i: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(total - 1, Math.max(0, i));
}

/**
 * Deterministic step player: play/pause with speed, stepping, restart.
 * Playback is derived: a play request that reaches the final step resolves
 * to paused without a state-sync effect.
 */
export function useStepPlayer(totalSteps: number, initialStep: number) {
  const [index, setIndex] = useState(() => clampStep(initialStep, totalSteps));
  const [playRequested, setPlayRequested] = useState(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);

  const atEnd = totalSteps > 0 && index >= totalSteps - 1;
  const playing = playRequested && !atEnd;

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i >= totalSteps - 1 ? i : i + 1));
    }, BASE_STEP_MS / speed);
    return () => window.clearInterval(id);
  }, [playing, speed, totalSteps]);

  const play = useCallback(() => {
    setIndex((i) => (totalSteps > 0 && i >= totalSteps - 1 ? 0 : i));
    setPlayRequested(true);
  }, [totalSteps]);
  const pause = useCallback(() => setPlayRequested(false), []);
  const toggle = useCallback(() => {
    setPlayRequested((req) => !req);
    setIndex((i) => (totalSteps > 0 && i >= totalSteps - 1 ? 0 : i));
  }, [totalSteps]);
  const stepBy = useCallback(
    (delta: number) => {
      setPlayRequested(false);
      setIndex((i) => clampStep(i + delta, totalSteps));
    },
    [totalSteps],
  );
  const restart = useCallback(() => {
    setPlayRequested(false);
    setIndex(0);
  }, []);
  const goTo = useCallback((i: number) => setIndex(clampStep(i, totalSteps)), [totalSteps]);
  const cycleSpeed = useCallback(() => {
    setSpeed((s) => (s === 0.5 ? 1 : s === 1 ? 2 : 0.5));
  }, []);

  return { index, playing, speed, setSpeed, play, pause, toggle, stepBy, restart, goTo, cycleSpeed };
}
