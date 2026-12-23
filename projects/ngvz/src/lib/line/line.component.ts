import { NgTemplateOutlet } from '@angular/common';
import { Component, booleanAttribute, computed, inject, input } from '@angular/core';
import { extent } from 'd3-array';
import { ScaleLinear, scaleLinear } from 'd3-scale';
import { CurveFactory, curveLinear, line } from 'd3-shape';
import { AxisComponent } from '../axis/axis.component';
import { NgvzChart, NgvzXYChart } from '../core/chart/chart';
import { fitX, fitY } from '../core/scale';
import { ChartMarkDirective } from '../core/chart/mark.directive';
import { PlotComponent } from '../plot/plot.component';
import { CompactPipe } from '../core/compact/compact.pipe';
import { LegendComponent } from '../legend/legend.component';
import { TooltipComponent } from '../tooltip/tooltip.component';
import { OrdinalColorScale } from '../core/color/color';
import { SeriesXScale, seriesKeys, seriesValue, seriesXScale, sortByX } from '../core/series';
import { SeriesDatum } from '../core/types';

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
    ChartMarkDirective,
    CompactPipe,
    LegendComponent,
    NgTemplateOutlet,
    PlotComponent,
    TooltipComponent,
  ],
  providers: [OrdinalColorScale, { provide: NgvzChart, useExisting: LineComponent }],
  templateUrl: './line.component.html',
  styleUrls: ['../core/chart/chart.scss', './line.component.scss'],
})
export class LineComponent<T extends SeriesDatum = SeriesDatum> extends NgvzXYChart<
  LineMark<T>,
  SeriesXScale,
  ScaleLinear<number, number>
> {
  /** Drawn in the order of `x`, on a time scale if `x` is a `Date`. */
  readonly data = input.required<readonly T[] | null | undefined>();
  /** Any d3-shape curve. */
  readonly curve = input<CurveFactory>(curveLinear);
  /** Whether to show dates in UTC instead of local time. */
  readonly utc = input(false, { transform: booleanAttribute });

  private readonly colorScale = inject(OrdinalColorScale);

  /** Names of the series. */
  private readonly series = computed(() => {
    const keys = seriesKeys(this.data() ?? []);
    // In this order, whatever the order that the template asks for them.
    keys.forEach((key) => this.colorScale.color(key));
    return keys;
  });

  /** Names of the series in the legend. A single series doesn't need one. */
  readonly legend = computed(() => (this.series().length > 1 ? this.series() : []));

  readonly xScale = computed(() => {
    const data = this.data();
    return data?.length ? fitX(seriesXScale(data, this.utc()), this.width()) : null;
  });

  readonly yScale = computed(() => {
    const data = this.data();
    if (!data?.length) {
      return null;
    }
    const [min = 0, max = 1] = extent(
      this.series().flatMap((key) => data.map((d) => seriesValue(d, key))),
      (value) => value,
    );
    return fitY(scaleLinear().domain([min, max]).nice(), this.height());
  });

  readonly marks = computed(() => {
    const [x, y] = [this.xScale(), this.yScale()];
    if (!x || !y) {
      return [];
    }
    const sorted = sortByX(this.data() ?? []);
    const isPoint = (point: LinePoint<T> | null): point is LinePoint<T> => !!point;
    const path = line<LinePoint<T> | null>()
      .defined(isPoint)
      .x((d) => d?.x ?? 0)
      .y((d) => d?.y ?? 0)
      .curve(this.curve());

    return this.series().map((key): LineMark<T> => {
      const points = sorted.map((datum): LinePoint<T> | null => {
        const value = seriesValue(datum, key);
        return value === undefined ? null : { datum, value, x: x(datum.x), y: y(value) };
      });
      return {
        series: key,
        color: this.colorScale.color(key),
        path: path(points),
        points: points.filter(isPoint),
        // A line needs two points, so one between two gaps would be all but invisible.
        dots: points.filter((_, i) => !points[i - 1] && !points[i + 1]).filter(isPoint),
      };
    });
  });

  override title({ series }: LineMark<T>): string {
    return series;
  }
}
