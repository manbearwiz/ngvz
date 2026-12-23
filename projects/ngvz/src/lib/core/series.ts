import { inject } from '@angular/core';
import { extent } from 'd3-array';
import { ScaleLinear, ScaleTime, scaleLinear, scaleTime, scaleUtc } from 'd3-scale';
import { schemeDark2, schemeSet3 } from 'd3-scale-chromatic';
import { NGVZ_ORDINAL_COLORS } from './color-scale/color-scale';
import { SeriesDatum } from './types';

/** Horizontal space, in SVG user units, that fits the label of a date. */
const TICK_SPACING = 80;

/** Palette for lines and areas: the provided one, or darker colors than the default pastels. */
export function injectSeriesColors(): readonly string[] {
  const colors = inject(NGVZ_ORDINAL_COLORS);
  return colors === schemeSet3 ? schemeDark2 : colors;
}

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

/** Horizontal scale from edge to edge: a time scale for dates, and a linear one for numbers. */
export function seriesXScale(
  data: readonly SeriesDatum[],
  width: number,
  utc: boolean,
): ScaleLinear<number, number> | ScaleTime<number, number> {
  const [min = 0, max = 1] = extent(data, (d) => d.x.valueOf());
  const domain = [min, max];
  const range = [0, width];
  if (!(data[0].x instanceof Date)) {
    return scaleLinear(domain, range);
  }
  return utc ? scaleUtc(domain, range) : scaleTime(domain, range);
}

/** The horizontal scale of a line or area chart. */
export type SeriesXScale = ReturnType<typeof seriesXScale>;

/** Number of horizontal ticks whose labels don't overlap. */
export function seriesXTickCount(width: number): number {
  return Math.max(Math.floor(width / TICK_SPACING), 2);
}
