import { Directive, computed, inject, input } from '@angular/core';
import { CurveFactory, area, curveLinear, line } from 'd3-shape';
import { PlotScale, ScaleValue } from '../core/scale';
import { PlotComponent } from './plot.component';

/** Something that a scale of a plot has a position for: a number, a date or a category. */
export type PlotValue = ScaleValue<PlotScale>;

/** A point of a line. The line has a gap where `y` is missing, null or not finite. */
export interface PlotPoint {
  x: PlotValue;
  y: PlotValue | null | undefined;
}

/** A point of an area, from `y0` to `y1`. The area has a gap where one of them is missing. */
export interface PlotExtent {
  x: PlotValue;
  y0: PlotValue | null | undefined;
  y1: PlotValue | null | undefined;
}

/**
 * Draws a line through values on the scales of the plot: `<path [ngvzLine]="points()" />`.
 *
 * It goes through the middle of categories. Like all shapes, it is filled unless CSS says otherwise.
 */
@Directive({ selector: 'path[ngvzLine]', host: { '[attr.d]': 'path()' } })
export class NgvzLineDirective {
  readonly ngvzLine = input.required<readonly PlotPoint[] | null | undefined>();
  /** Any d3-shape curve. */
  readonly curve = input<CurveFactory>(curveLinear);

  private readonly plot = inject(PlotComponent);

  protected readonly path = computed(() => {
    const points = (this.ngvzLine() ?? []).map(({ x, y }): [number, number] => [
      middleX(this.plot, x),
      middleY(this.plot, y),
    ]);
    return line()
      .defined((point) => point.every(Number.isFinite))
      .curve(this.curve())(points);
  });
}

/**
 * Fills the space between values on the scales of the plot: `<path [ngvzArea]="extents()" />`.
 */
@Directive({ selector: 'path[ngvzArea]', host: { '[attr.d]': 'path()' } })
export class NgvzAreaDirective {
  readonly ngvzArea = input.required<readonly PlotExtent[] | null | undefined>();
  /** Any d3-shape curve. */
  readonly curve = input<CurveFactory>(curveLinear);

  private readonly plot = inject(PlotComponent);

  protected readonly path = computed(() => {
    const points = (this.ngvzArea() ?? []).map(({ x, y0, y1 }) => [
      middleX(this.plot, x),
      middleY(this.plot, y0),
      middleY(this.plot, y1),
    ]);
    return area<number[]>(
      ([x]) => x,
      ([, y0]) => y0,
      ([, , y1]) => y1,
    )
      .defined((point) => point.every(Number.isFinite))
      .curve(this.curve())(points);
  });
}

function middleX(plot: PlotComponent, value: PlotValue): number {
  return plot.x(value) + plot.bandWidth() / 2;
}

function middleY(plot: PlotComponent, value: PlotValue | null | undefined): number {
  // Scales would take null for a zero.
  return value === null || value === undefined ? NaN : plot.y(value) + plot.bandHeight() / 2;
}
