/** What to draw, before it is converted to the format of a library. */
export type Data =
  | { type: 'line'; names: string[]; rows: number[][] }
  | { type: 'bar'; items: { name: string; value: number }[] }
  | { type: 'scatter'; points: { x: number; y: number }[] };

export interface Scenario {
  charts: number;
  create: (random: () => number) => Data;
}

const range = (length: number) => Array.from({ length }, (_, i) => i);

function scatter(count: number): Scenario {
  return {
    charts: 1,
    create: (random) => ({
      type: 'scatter',
      points: range(count).map(() => ({ x: random() * 100, y: random() * 100 })),
    }),
  };
}

export const SCENARIOS: Record<string, Scenario> = {
  lines: {
    charts: 1,
    create: (random) => {
      const values = range(5).map(() => 50);
      return {
        type: 'line',
        names: ['A', 'B', 'C', 'D', 'E'],
        rows: range(1000).map(() => values.map((_, i) => (values[i] += random() * 4 - 2))),
      };
    },
  },
  dashboard: {
    charts: 24,
    create: (random) => ({
      type: 'bar',
      items: range(12).map((i) => ({ name: `M${i + 1}`, value: 10 + random() * 90 })),
    }),
  },
  scatter1k: scatter(1000),
  scatter10k: scatter(10_000),
};

/** Random numbers that are the same in every run (mulberry32). */
export function createRandom(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
