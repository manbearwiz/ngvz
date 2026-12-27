import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { curveLinear, line } from 'd3-shape';
import { AxisComponent } from '../axis/axis.component';
import { NgvzChart } from '../core/chart/chart';
import { CrosshairComponent } from '../core/chart/crosshair.component';
import { NgvzSeriesChart } from '../core/chart/series-chart';
import { fitY, includes, scaleOf } from '../core/scale';
import { ChartMarkDirective } from '../core/chart/mark.directive';
import { MarkTooltipComponent } from '../core/chart/mark-tooltip.component';
import { PlotComponent } from '../plot/plot.component';
import { CompactPipe } from '../core/compact/compact.pipe';
import { LegendComponent } from '../legend/legend.component';
import { OrdinalColorScale } from '../core/color/color';
import { seriesValue, visiblePoints } from '../core/series';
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
  providers: [OrdinalColorScale, { provide: NgvzChart, useExisting: LineComponent }],
  templateUrl: './line.component.html',
  styleUrls: [
    '../core/chart/chart.scss',
    '../core/chart/series-chart.scss',
    './line.component.scss',
  ],
})
export class LineComponent<T extends SeriesDatum = SeriesDatum> extends NgvzSeriesChart<
  LineMark<T>,
  T
> {
  readonly legend = computed(() => (this.series().length > 1 ? this.series() : []));

  readonly yScale = computed(() => {
    const data = this.data();
    if (!data?.length) {
      return null;
    }
    const values = this.series().flatMap((key) => data.map((d) => seriesValue(d, key)));
    return fitY(scaleOf(values, this.yMin(), this.yMax()), this.height());
  });

  readonly marks = computed(() => {
    const [x, y] = [this.xScale(), this.yScale()];
    if (!x || !y) {
      return [];
    }
    const sorted = this.sorted();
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
        path: path(this.curve() === curveLinear ? visiblePoints(points) : points),
        points: points.filter(isPoint),
        // A line needs two points, so one between two gaps would be all but invisible.
        dots: points.filter((_, i) => !points[i - 1] && !points[i + 1]).filter(isPoint),
      };
    });
  });

  /** The last point that is in the plotting area, for the label. */
  protected end({ points }: LineMark<T>): LinePoint<T> | undefined {
    const [x, y] = [this.xScale(), this.yScale()];
    return points
      .filter(({ datum, value }) => x && y && includes(x, datum.x) && includes(y, value))
      .at(-1);
  }

  override title({ series }: LineMark<T>): string {
    return series;
  }
}
