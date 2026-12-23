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
import { extent, greatest } from 'd3-array';
import { ScaleLinear, scaleLinear } from 'd3-scale';
import { CurveFactory, area, curveLinear, stack } from 'd3-shape';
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

/** A value of an area. */
export interface AreaPoint<T extends SeriesDatum = SeriesDatum> {
  datum: T;
  value: number;
  x: number;
  /** Where the area starts: at zero, or at the end of the area that it is stacked on. */
  y0: number;
  y1: number;
}

/** A mark of the area chart: the area of a series. */
export interface AreaMark<T extends SeriesDatum = SeriesDatum> {
  /** Name of the series. */
  series: string;
  color: string;
  /** `null` if the series only has gaps. */
  path: string | null;
  /** From left to right, without the gaps. */
  points: AreaPoint<T>[];
  /** Position of the label, in the middle of the thickest part. `null` if there are only gaps. */
  centroid: readonly [x: number, y: number] | null;
}

/** An area between two values, or a gap if they are undefined. */
interface Extent<T> {
  datum: T;
  y0?: number;
  y1?: number;
}

@Component({
  selector: 'ngvz-area',
  imports: [
    AxisComponent,
    FillOrdinalDirective,
    MarkComponent,
    NgTemplateOutlet,
    TooltipComponent,
    TransformDirective,
  ],
  providers: [OrdinalColorScale],
  templateUrl: './area.component.html',
  styleUrl: './area.component.scss',
})
export class AreaComponent<T extends SeriesDatum = SeriesDatum> extends NgvzChart<AreaMark<T>> {
  private readonly defaultColors = injectSeriesColors();

  readonly width = input.required<number, unknown>({ transform: numberAttribute });
  readonly height = input.required<number, unknown>({ transform: numberAttribute });
  /** Drawn in the order of `x`, on a time scale if `x` is a `Date`. */
  readonly data = input.required<readonly T[] | null | undefined>();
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
    const series = this.stacked() ? this.stack(sorted, keys) : this.overlay(sorted, keys);

    // Areas are only comparable if the axis includes their baseline.
    const [min = 0, max = 0] = extent(
      [0, ...series.flatMap(({ points }) => points.flatMap((d) => [d.y0, d.y1]))],
      (value) => value,
    );
    const colors = this.colors() ?? this.defaultColors;
    const x = seriesXScale(data, innerWidth, this.utc());
    const y = scaleLinear()
      .range([innerHeight, 0])
      .domain(min === max ? [0, 1] : [min, max])
      .nice();
    const path = area<Extent<T>>()
      .defined((d) => d.y1 !== undefined)
      .x((d) => x(d.datum.x))
      .y0((d) => y(d.y0 ?? 0))
      .y1((d) => y(d.y1 ?? 0))
      .curve(this.curve());

    return {
      innerWidth,
      innerHeight,
      x,
      y,
      xTickCount: seriesXTickCount(innerWidth),
      colors,
      // In the order of the areas, from top to bottom.
      legend: keys.length < 2 ? [] : this.stacked() ? [...keys].reverse() : keys,
      marks: series.map(({ key, points: extents }): AreaMark<T> => {
        const points = extents.flatMap(({ datum, y0, y1 }): AreaPoint<T>[] => {
          const value = seriesValue(datum, key);
          return value === undefined || y0 === undefined || y1 === undefined
            ? []
            : [{ datum, value, x: x(datum.x), y0: y(y0), y1: y(y1) }];
        });
        const thickest = greatest(points, (d) => Math.abs(d.y0 - d.y1));
        return {
          series: key,
          color: this.colorScale.color(key, colors),
          path: path(extents),
          points,
          centroid: thickest ? [thickest.x, (thickest.y0 + thickest.y1) / 2] : null,
        };
      }),
    };
  });

  readonly marks = computed(() => this.chart()?.marks ?? []);
  readonly xScale = computed(() => this.chart()?.x ?? null);
  readonly yScale = computed(() => this.chart()?.y ?? null);

  override title({ series }: AreaMark<T>): string {
    return series;
  }

  /** Keeps a label at a relative position inside of the plotting area, away from the legend. */
  protected anchor(position: number): string {
    return position < 1 / 3 ? 'start' : position > 2 / 3 ? 'end' : 'middle';
  }

  private overlay(data: readonly T[], keys: readonly string[]) {
    return keys.map((key) => ({
      key,
      points: data.map((datum): Extent<T> => ({ datum, y0: 0, y1: seriesValue(datum, key) })),
    }));
  }

  private stack(data: readonly T[], keys: readonly string[]) {
    return stack<T>()
      .keys(keys)
      .value((d, key) => seriesValue(d, key) ?? 0)(data)
      .map((series) => ({
        key: series.key,
        points: series.map((point): Extent<T> => {
          const missing = seriesValue(point.data, series.key) === undefined;
          return missing
            ? { datum: point.data }
            : { datum: point.data, y0: point[0], y1: point[1] };
        }),
      }));
  }
}
