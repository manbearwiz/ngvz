import { least } from 'd3-array';
import type { ScaleBand, ScaleContinuousNumeric, ScalePoint, ScaleTime } from 'd3-scale';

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
