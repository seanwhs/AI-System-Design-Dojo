/** Deliberately broken: no key, no limit, treats a timeout as "nothing happened". */
export async function naiveRemediate(run: () => Promise<string>, healthy: () => boolean): Promise<string> {
  for (;;) {
    try { const r = await run(); if (healthy()) return r; } catch { /* retry */ }
  }
}
