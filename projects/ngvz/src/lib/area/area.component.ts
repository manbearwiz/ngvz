import { Component, booleanAttribute, computed, input, numberAttribute } from '@angular/core';
import { extent } from 'd3-array';
import { scaleLinear } from 'd3-scale';
import { CurveFactory, area, curveLinear, stack } from 'd3-shape';
import { AxisComponent, NgvzTickDirective } from '../axis/axis.component';
import { OrdinalColorScale } from '../core/color-scale/color-scale';
import { ColorScalePipe } from '../core/color-scale/color-scale.pipe';
import { FillOrdinalDirective } from '../core/fill-ordinal/fill-ordinal.directive';
import { formatCompact } from '../core/format-compact';
import {
  injectSeriesColors,
  seriesKeys,
  seriesValue,
  seriesXScale,
  seriesXTickCount,
  sortByX,
} from '../core/series';
import { TransformDirective } from '../core/transform/transform.directive';
import { Margin, SeriesDatum } from '../core/types';

/** An area between `y0` and `y1`, or a gap if they are undefined. */
interface AreaPoint {
  x: number | Date;
  y0?: number;
  y1?: number;
}

@Component({
  selector: 'ngvz-area',
  imports: [
    AxisComponent,
    ColorScalePipe,
    FillOrdinalDirective,
    NgvzTickDirective,
    TransformDirective,
  ],
  providers: [OrdinalColorScale],
  templateUrl: './area.component.html',
  styleUrl: './area.component.scss',
})
export class AreaComponent {
  private readonly defaultColors = injectSeriesColors();

  readonly width = input.required<number, unknown>({ transform: numberAttribute });
  readonly height = input.required<number, unknown>({ transform: numberAttribute });
  /** Drawn in the order of `x`, on a time scale if `x` is a `Date`. */
  readonly data = input.required<readonly SeriesDatum[] | null | undefined>();
  /** Whether to stack the series, from the first at the bottom, instead of overlaying them. */
  readonly stacked = input(false, { transform: booleanAttribute });
  /** The legend is in the right margin. */
  readonly margin = input<Margin>({ top: 20, right: 100, bottom: 30, left: 40 });
  /** One color per series. */
  readonly colors = input<readonly string[]>();
  /** Any d3-shape curve. */
  readonly curve = input<CurveFactory>(curveLinear);
  /** Whether to show dates in UTC instead of local time. */
  readonly utc = input(false, { transform: booleanAttribute });
  /** Title of the value axis. */
  readonly yLabel = input('');
  readonly tickFormat = input<(value: number) => string>(formatCompact);

  protected readonly chart = computed(() => {
    const data = this.data();
    if (!data?.length) {
      return null;
    }
    const margin = this.margin();
    const innerWidth = this.width() - margin.left - margin.right;
    const innerHeight = this.height() - margin.top - margin.bottom;
    const keys = seriesKeys(data);
    const sorted = sortByX(data);
    const series = this.stacked() ? this.stack(sorted, keys) : this.overlay(sorted, keys);

    // Areas are only comparable if the axis includes their baseline.
    const [min = 0, max = 0] = extent(
      [0, ...series.flatMap(({ points }) => points.flatMap((d) => [d.y0, d.y1]))],
      (value) => value,
    );
    const x = seriesXScale(data, innerWidth, this.utc());
    const y = scaleLinear()
      .range([innerHeight, 0])
      .domain(min === max ? [0, 1] : [min, max])
      .nice();
    const path = area<AreaPoint>()
      .defined((d) => d.y1 !== undefined)
      .x((d) => x(d.x))
      .y0((d) => y(d.y0 ?? 0))
      .y1((d) => y(d.y1 ?? 0))
      .curve(this.curve());

    return {
      innerWidth,
      innerHeight,
      x,
      y,
      xTickCount: seriesXTickCount(innerWidth),
      colors: this.colors() ?? this.defaultColors,
      // In the order of the areas, from top to bottom.
      legend: keys.length < 2 ? [] : this.stacked() ? [...keys].reverse() : keys,
      series: series.map(({ key, points }) => ({ key, path: path(points) })),
    };
  });

  private overlay(data: readonly SeriesDatum[], keys: readonly string[]) {
    return keys.map((key) => ({
      key,
      points: data.map((d): AreaPoint => ({ x: d.x, y0: 0, y1: seriesValue(d, key) })),
    }));
  }

  private stack(data: readonly SeriesDatum[], keys: readonly string[]) {
    return stack<SeriesDatum>()
      .keys(keys)
      .value((d, key) => seriesValue(d, key) ?? 0)(data)
      .map((series) => ({
        key: series.key,
        points: series.map((point): AreaPoint => {
          const missing = seriesValue(point.data, series.key) === undefined;
          return missing ? { x: point.data.x } : { x: point.data.x, y0: point[0], y1: point[1] };
        }),
      }));
  }
}
