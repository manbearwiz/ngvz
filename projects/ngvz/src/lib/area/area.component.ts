import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input,
} from '@angular/core';
import { greatest } from 'd3-array';
import { area, stack } from 'd3-shape';
import { AxisComponent } from '../axis/axis.component';
import { NgvzChart } from '../core/chart/chart';
import { CrosshairComponent } from '../core/chart/crosshair.component';
import { NgvzSeriesChart } from '../core/chart/series-chart';
import { fitY, includes, scaleFromZero } from '../core/scale';
import { ChartMarkDirective } from '../core/chart/mark.directive';
import { MarkTooltipComponent } from '../core/chart/mark-tooltip.component';
import { PlotComponent } from '../plot/plot.component';
import { CompactPipe } from '../core/compact/compact.pipe';
import { LegendComponent } from '../legend/legend.component';
import { OrdinalColorScale } from '../core/color/color';
import { seriesValue } from '../core/series';
import { SeriesDatum } from '../core/types';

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
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AxisComponent,
    ChartMarkDirective,
    CompactPipe,
    CrosshairComponent,
    LegendComponent,
    MarkTooltipComponent,
    NgTemplateOutlet,
    PlotComponent,
  ],
  providers: [OrdinalColorScale, { provide: NgvzChart, useExisting: AreaComponent }],
  templateUrl: './area.component.html',
  styleUrls: [
    '../core/chart/chart.scss',
    '../core/chart/series-chart.scss',
    './area.component.scss',
  ],
})
export class AreaComponent<T extends SeriesDatum = SeriesDatum> extends NgvzSeriesChart<
  AreaMark<T>,
  T
> {
  /** Whether to stack the series, from the first at the bottom, instead of overlaying them. */
  readonly stacked = input(false, { transform: booleanAttribute });

  /** From top to bottom. */
  readonly legend = computed(() => {
    const keys = this.series();
    return keys.length < 2 ? [] : this.stacked() ? [...keys].reverse() : keys;
  });

  /** The values between which to draw the areas. */
  private readonly extents = computed(() => {
    const sorted = this.sorted();
    return this.stacked() ? this.stack(sorted, this.series()) : this.overlay(sorted, this.series());
  });

  readonly yScale = computed(() => {
    if (!this.data()?.length) {
      return null;
    }
    const values = this.extents().flatMap(({ points }) => points.flatMap((d) => [d.y0, d.y1]));
    return fitY(scaleFromZero(values, this.yMin(), this.yMax()), this.height());
  });

  readonly marks = computed(() => {
    const [x, y] = [this.xScale(), this.yScale()];
    if (!x || !y) {
      return [];
    }
    const path = area<Extent<T>>()
      .defined((d) => d.y1 !== undefined)
      .x((d) => x(d.datum.x))
      .y0((d) => y(d.y0 ?? 0))
      .y1((d) => y(d.y1 ?? 0))
      .curve(this.curve());

    // The path is clipped, but the points of values outside of the axis are at its end.
    const edge = y.copy().clamp(true);

    return this.extents().map(({ key, points: extents }): AreaMark<T> => {
      const points = extents.flatMap(({ datum, y0, y1 }): AreaPoint<T>[] => {
        const value = seriesValue(datum, key);
        return value === undefined || y0 === undefined || y1 === undefined
          ? []
          : [{ datum, value, x: x(datum.x), y0: edge(y0), y1: edge(y1) }];
      });
      const thickest = greatest(
        points.filter(({ datum }) => includes(x, datum.x)),
        (d) => Math.abs(d.y0 - d.y1),
      );
      return {
        series: key,
        color: this.colorScale.color(key),
        path: path(extents),
        points,
        centroid: thickest ? [thickest.x, (thickest.y0 + thickest.y1) / 2] : null,
      };
    });
  });

  override title({ series }: AreaMark<T>): string {
    return series;
  }

  /** Keeps a label at a relative position inside of the plotting area. */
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
