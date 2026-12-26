import { numberAttribute } from '@angular/core';
import { extent, least } from 'd3-array';
import { scaleLinear } from 'd3-scale';
import type {
  ScaleBand,
  ScaleContinuousNumeric,
  ScaleLinear,
  ScalePoint,
  ScaleTime,
} from 'd3-scale';

/**
 * The scales of d3-scale that a plot can use: linear, power, log and so on, time, band and point.
 *
 * `ScaleTime` is the type of both `scaleTime()` and `scaleUtc()`.
 */
export type PlotScale =
  | ScaleContinuousNumeric<number, number>
  | ScaleTime<number, number>
  | ScaleBand<string>
  | ScalePoint<string>;

/** What a scale takes. */
export type ScaleValue<S> = S extends ScaleBand<string> | ScalePoint<string>
  ? string
  : S extends ScaleTime<number, number>
    ? Date | number
    : number;

/** The type of the ticks of a scale. */
export type TickValue<S> = S extends ScaleBand<string> | ScalePoint<string>
  ? string
  : S extends ScaleTime<number, number>
    ? Date
    : number;

/** What an end of an axis can be set to. Without a number, it fits the data. */
export type AxisLimit = number | string | null | undefined;

/** Transforms an input, which can be an attribute without brackets: `yMin="0"`. */
export function axisLimit(value: AxisLimit | Date): number | null {
  const number = value instanceof Date ? value.valueOf() : numberAttribute(value);
  return Number.isNaN(number) ? null : number;
}

export type DiscreteScale = ScaleBand<string> | ScalePoint<string>;

export function isDiscrete(scale: PlotScale): scale is DiscreteScale {
  return 'bandwidth' in scale;
}

function fit<S extends PlotScale>(scale: S, range: [number, number]): S {
  const copy = scale.copy() as S;
  (copy as { range(range: [number, number]): unknown }).range(range);
  return copy;
}

/** A copy of the scale from left to right. */
export function fitX<S extends PlotScale>(scale: S, width: number): S {
  return fit(scale, [0, width]);
}

/** A copy of the scale from bottom to top or, for categories, from top to bottom. */
export function fitY<S extends PlotScale>(scale: S, height: number): S {
  return fit(scale, isDiscrete(scale) ? [0, height] : [height, 0]);
}

/** The given ends of an axis, or else the ones of the values. */
export function limitsOf(
  values: Iterable<number | undefined>,
  min: number | null,
  max: number | null,
): [min: number, max: number] {
  const [lowest = 0, highest = 1] = extent(values, (value) => value);
  // Values that are all on the other side of a given end would turn the axis around.
  return [
    min ?? (max === null || lowest < max ? lowest : max - 1),
    max ?? (min === null || highest > min ? highest : min + 1),
  ];
}

/** A scale from and to exactly the given ends, or else to ones that fit the values, rounded. */
export function scaleOf(
  values: Iterable<number | undefined>,
  min: number | null,
  max: number | null,
  tickCount?: number,
): ScaleLinear<number, number> {
  const scale = scaleLinear()
    .domain(limitsOf(values, min, max))
    .nice(tickCount);
  const [start, end] = scale.domain();
  return scale.domain([min ?? start, max ?? end]);
}

/** The same for bars and areas, which are only comparable if the axis includes their baseline. */
export function scaleFromZero(
  values: readonly (number | undefined)[],
  min: number | null,
  max: number | null,
): ScaleLinear<number, number> {
  const start = min ?? (values.some((value) => value && value < 0) ? null : 0);
  return scaleOf([0, ...values], start && Math.min(start, 0), max && Math.max(max, 0));
}

/** Whether the domain of a scale includes a value. */
export function includes(
  scale: ScaleLinear<number, number> | ScaleTime<number, number>,
  value: number | Date,
): boolean {
  const [min = 0, max = 0] = extent(scale.domain(), Number);
  return min <= Number(value) && Number(value) <= max;
}

export function position<S extends PlotScale>(
  scale: S | null | undefined,
  value: ScaleValue<S> | undefined,
): number {
  return Number((scale as ((value: unknown) => number | undefined) | null)?.(value) ?? NaN);
}

/** The value closest to a position. Always in the domain, even if the position is not. */
export function valueAt<S extends PlotScale>(
  scale: S | null,
  position: number,
): TickValue<S> | undefined {
  if (!scale) {
    return undefined;
  }
  const value = isDiscrete(scale)
    ? least(scale.domain(), (name) =>
        Math.abs((scale(name) ?? 0) + scale.bandwidth() / 2 - position),
      )
    : scale.copy().clamp(true).invert(position);
  return value as TickValue<S> | undefined;
}
