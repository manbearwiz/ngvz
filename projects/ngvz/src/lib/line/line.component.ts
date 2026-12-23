import { Component, booleanAttribute, computed, input, numberAttribute } from '@angular/core';
import { extent } from 'd3-array';
import { scaleLinear } from 'd3-scale';
import { CurveFactory, curveLinear, line } from 'd3-shape';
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

@Component({
  selector: 'ngvz-line',
  imports: [
    AxisComponent,
    ColorScalePipe,
    FillOrdinalDirective,
    NgvzTickDirective,
    TransformDirective,
  ],
  providers: [OrdinalColorScale],
  templateUrl: './line.component.html',
  styleUrl: './line.component.scss',
})
export class LineComponent {
  private readonly defaultColors = injectSeriesColors();

  readonly width = input.required<number, unknown>({ transform: numberAttribute });
  readonly height = input.required<number, unknown>({ transform: numberAttribute });
  /** Drawn in the order of `x`, on a time scale if `x` is a `Date`. */
  readonly data = input.required<readonly SeriesDatum[] | null | undefined>();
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

    const [min = 0, max = 1] = extent(
      keys.flatMap((key) => data.map((d) => seriesValue(d, key))),
      (value) => value,
    );
    const x = seriesXScale(data, innerWidth, this.utc());
    const y = scaleLinear().range([innerHeight, 0]).domain([min, max]).nice();

    return {
      innerWidth,
      innerHeight,
      x,
      y,
      xTickCount: seriesXTickCount(innerWidth),
      colors: this.colors() ?? this.defaultColors,
      legend: keys.length > 1 ? keys : [],
      series: keys.map((key) => {
        const points = sorted.map((d) => ({ x: x(d.x), value: seriesValue(d, key) }));
        const defined = (point?: { value?: number }) => point?.value !== undefined;
        return {
          key,
          path: line<(typeof points)[number]>()
            .defined(defined)
            .x((d) => d.x)
            .y((d) => y(d.value ?? 0))
            .curve(this.curve())(points),
          // A line needs two points, so one between two gaps would be all but invisible.
          dots: points
            .filter((d, i) => defined(d) && !defined(points[i - 1]) && !defined(points[i + 1]))
            .map((d) => ({ x: d.x, y: y(d.value ?? 0) })),
        };
      }),
    };
  });
}
