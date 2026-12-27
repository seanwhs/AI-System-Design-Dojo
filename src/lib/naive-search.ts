/** Deliberately broken: compares vectors without checking which model made them. */
export function naiveNearest(query: number[], index: { id: string; vector: number[] }[]): string | undefined {
  const dot = (v: number[]) => v.reduce((s, x, i) => s + x * (query[i] ?? 0), 0);
  return [...index].sort((a, b) => dot(b.vector) - dot(a.vector))[0]?.id;
}
