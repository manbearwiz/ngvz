import { ScaleLinear, ScaleTime, scaleLinear, scaleTime, scaleUtc } from 'd3-scale';
import { OrdinalColorScale } from './color/color';
import { limitsOf } from './scale';
import { BarDatum, SeriesDatum } from './types';

/** The horizontal scale of a line or area chart. */
export type SeriesXScale = ScaleLinear<number, number> | ScaleTime<number, number>;

/**
 * Names of all series, in the order they first appear. They also get their colors in this order,
 * whatever the order that a template asks for them.
 */
export function seriesKeys(
  data: readonly (BarDatum | SeriesDatum)[],
  colors: OrdinalColorScale,
): string[] {
  const keys = [...new Set(data.flatMap((d) => [...d.values.keys()]))];
  keys.forEach((key) => colors.color(key));
  return keys;
}

/** Value of a series, or undefined where the series has a gap. */
export function seriesValue(datum: SeriesDatum, key: string): number | undefined {
  const value = datum.values.get(key);
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

export function sortByX<T extends SeriesDatum>(data: readonly T[]): T[] {
  return [...data].sort((a, b) => a.x.valueOf() - b.x.valueOf());
}

/**
 * Scale with the given ends, or else the extent of the data: a time scale for dates, and a linear
 * one for numbers.
 */
export function seriesXScale(
  data: readonly SeriesDatum[],
  utc: boolean,
  min: number | null,
  max: number | null,
): SeriesXScale {
  const domain = limitsOf(
    data.map((d) => d.x.valueOf()),
    min,
    max,
  );
  if (!(data[0].x instanceof Date)) {
    return scaleLinear().domain(domain);
  }
  return (utc ? scaleUtc() : scaleTime()).domain(domain);
}

/**
 * Leaves out points that can't be seen, because a line has many more of them than pixels. Keeps the
 * first, lowest, highest and last one of each column of pixels.
 */
export function visiblePoints<P extends { x: number; y: number }>(
  points: readonly (P | null)[],
): (P | null)[] {
  const column = (point: P | null) => point && Math.floor(point.x);
  const y = (i: number) => points[i]?.y ?? 0;
  const visible: number[] = [];
  for (let start = 0, end = 0; start < points.length; start = end) {
    let [low, high] = [start, start];
    for (end++; end < points.length && column(points[end]) === column(points[start]); end++) {
      low = y(end) < y(low) ? end : low;
      high = y(end) > y(high) ? end : high;
    }
    visible.push(start, Math.min(low, high), Math.max(low, high), end - 1);
  }
  return visible.filter((index, i) => index !== visible[i - 1]).map((index) => points[index]);
}
