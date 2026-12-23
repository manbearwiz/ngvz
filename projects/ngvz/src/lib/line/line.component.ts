import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
  numberAttribute,
} from '@angular/core';
import { extent } from 'd3-array';
import { ScaleLinear, scaleLinear } from 'd3-scale';
import { CurveFactory, curveLinear, line } from 'd3-shape';
import { AxisComponent } from '../axis/axis.component';
import { NgvzChart } from '../core/chart/chart';
import { MarkComponent } from '../core/chart/mark.component';
import { NgvzXTickDirective, NgvzYTickDirective } from '../core/chart/slots';
import { TooltipComponent } from '../core/chart/tooltip.component';
import { OrdinalColorScale } from '../core/color-scale/color-scale';
import { FillOrdinalDirective } from '../core/fill-ordinal/fill-ordinal.directive';
import { formatCompact } from '../core/format-compact';
import {
  SeriesXScale,
  injectSeriesColors,
  seriesKeys,
  seriesValue,
  seriesXScale,
  seriesXTickCount,
  sortByX,
} from '../core/series';
import { TransformDirective } from '../core/transform/transform.directive';
import { Margin, SeriesDatum } from '../core/types';

/** A value of a line. */
export interface LinePoint<T extends SeriesDatum = SeriesDatum> {
  datum: T;
  value: number;
  x: number;
  y: number;
}

/** A mark of the line chart: the line of a series. */
export interface LineMark<T extends SeriesDatum = SeriesDatum> {
  /** Name of the series. */
  series: string;
  color: string;
  /** `null` if the series only has gaps. */
  path: string | null;
  /** From left to right, without the gaps. */
  points: LinePoint<T>[];
  /** The points between two gaps, which the path doesn't show. */
  dots: LinePoint<T>[];
}

@Component({
  selector: 'ngvz-line',
  imports: [
    AxisComponent,
    FillOrdinalDirective,
    MarkComponent,
    NgTemplateOutlet,
    TooltipComponent,
    TransformDirective,
  ],
  providers: [OrdinalColorScale],
  templateUrl: './line.component.html',
  styleUrl: './line.component.scss',
})
export class LineComponent<T extends SeriesDatum = SeriesDatum> extends NgvzChart<LineMark<T>> {
  private readonly defaultColors = injectSeriesColors();

  readonly width = input.required<number, unknown>({ transform: numberAttribute });
  readonly height = input.required<number, unknown>({ transform: numberAttribute });
  /** Drawn in the order of `x`, on a time scale if `x` is a `Date`. */
  readonly data = input.required<readonly T[] | null | undefined>();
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

  protected readonly xTickSlot = contentChild<NgvzXTickDirective<SeriesXScale>>(
    NgvzXTickDirective,
    { descendants: false },
  );
  protected readonly yTickSlot = contentChild<NgvzYTickDirective<ScaleLinear<number, number>>>(
    NgvzYTickDirective,
    { descendants: false },
  );

  private readonly colorScale = inject(OrdinalColorScale);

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
    const colors = this.colors() ?? this.defaultColors;
    const x = seriesXScale(data, innerWidth, this.utc());
    const y = scaleLinear().range([innerHeight, 0]).domain([min, max]).nice();

    return {
      innerWidth,
      innerHeight,
      x,
      y,
      xTickCount: seriesXTickCount(innerWidth),
      colors,
      legend: keys.length > 1 ? keys : [],
      marks: keys.map((key): LineMark<T> => {
        const points = sorted.map((datum): LinePoint<T> | null => {
          const value = seriesValue(datum, key);
          return value === undefined ? null : { datum, value, x: x(datum.x), y: y(value) };
        });
        const isPoint = (point: LinePoint<T> | null): point is LinePoint<T> => !!point;
        return {
          series: key,
          color: this.colorScale.color(key, colors),
          path: line<LinePoint<T> | null>()
            .defined(isPoint)
            .x((d) => d?.x ?? 0)
            .y((d) => d?.y ?? 0)
            .curve(this.curve())(points),
          points: points.filter(isPoint),
          // A line needs two points, so one between two gaps would be all but invisible.
          dots: points.filter((_, i) => !points[i - 1] && !points[i + 1]).filter(isPoint),
        };
      }),
    };
  });

  readonly marks = computed(() => this.chart()?.marks ?? []);
  readonly xScale = computed(() => this.chart()?.x ?? null);
  readonly yScale = computed(() => this.chart()?.y ?? null);

  override title({ series }: LineMark<T>): string {
    return series;
  }
}
