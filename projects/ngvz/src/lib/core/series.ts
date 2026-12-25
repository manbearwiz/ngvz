import { ScaleLinear, ScaleTime, scaleLinear, scaleTime, scaleUtc } from 'd3-scale';
import { limitsOf } from './scale';
import { SeriesDatum } from './types';

/** The horizontal scale of a line or area chart. */
export type SeriesXScale = ScaleLinear<number, number> | ScaleTime<number, number>;

/** Names of all series, in the order they first appear. */
export function seriesKeys(data: readonly SeriesDatum[]): string[] {
  return [...new Set(data.flatMap((d) => [...d.values.keys()]))];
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
