/** Height in meters for every hour of a hike, from 5:00 to 21:00. */
const heights = [
  980, 1120, 1390, 1310, 1720, 2080, 2010, 2460, 2890, 2540, 2230, 2290, 1840, 1560, 1610, 1280,
  1190,
];

const notes: Record<number, string> = {
  5: 'Coffee in the dark',
  9: 'Above the trees',
  13: 'The summit!',
  16: 'One more hill',
  21: 'Asleep in the tent',
};

/** The hike, as data for an area chart. */
export const trail = heights.map((height, i) => ({
  x: 5 + i,
  height,
  note: notes[5 + i],
  values: new Map([['Height', height]]),
}));

/** The mountains from back to front. The last ones are the hike. */
export const ridges = [
  ridge(2700, 1.1),
  ridge(1900, 2.7),
  trail.map(({ x, height }) => ({ x, y0: 0, y1: height })),
];

function ridge(height: number, seed: number) {
  return Array.from({ length: 65 }, (_, i) => {
    const x = 5 + i / 4;
    const bumps = 420 * Math.sin(x * 0.9 + seed) + 190 * Math.sin(x * 2.3 + seed * 5);
    return { x, y0: 0, y1: height + bumps + 110 * Math.sin(x * 6.1 + seed * 9) };
  });
}
