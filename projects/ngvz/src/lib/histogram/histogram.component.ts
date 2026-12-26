import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { bin, extent, max } from 'd3-array';
import { ScaleLinear, scaleLinear } from 'd3-scale';
import { AxisComponent } from '../axis/axis.component';
import { NgvzChart, NgvzXYChart } from '../core/chart/chart';
import { AxisLimit, axisLimit, fitX, fitY, scaleOf } from '../core/scale';
import { ChartMarkDirective } from '../core/chart/mark.directive';
import { MarkTooltipComponent } from '../core/chart/mark-tooltip.component';
import { PlotComponent } from '../plot/plot.component';

/** A mark of the histogram: a bin that isn't empty. */
export interface HistogramBin {
  /** Range of values, which excludes the end, except for the last bin. */
  range: readonly [start: number, end: number];
  values: readonly number[];
  x: number;
  y: number;
  width: number;
  height: number;
}

@Component({
  selector: 'ngvz-histogram',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AxisComponent,
    ChartMarkDirective,
    MarkTooltipComponent,
    NgTemplateOutlet,
    PlotComponent,
  ],
  providers: [{ provide: NgvzChart, useExisting: HistogramComponent }],
  templateUrl: './histogram.component.html',
  styleUrls: ['../core/chart/chart.scss', './histogram.component.scss'],
})
export class HistogramComponent extends NgvzXYChart<
  HistogramBin,
  ScaleLinear<number, number>,
  ScaleLinear<number, number>
> {
  readonly data = input.required<readonly number[] | null | undefined>();
  /** Start of the first bin, without the values below. Defaults to what fits the data, rounded. */
  readonly min = input<number | null, AxisLimit>(null, { transform: axisLimit });
  /** End of the last bin, without the values above. Defaults to what fits the data, rounded. */
  readonly max = input<number | null, AxisLimit>(null, { transform: axisLimit });
  /** Approximate number of bins. The actual thresholds are round numbers. */
  readonly bins = input(20);

  private readonly counted = computed(() => {
    const data = this.data();
    if (!data?.length) {
      return null;
    }
    const [lowest = 0, highest = 1] = extent(data);
    // A single distinct value has no extent, so give it a bin of its own.
    const values = lowest === highest ? [lowest - 0.5, highest + 0.5] : [lowest, highest];
    const scale = scaleOf(values, this.min(), this.max(), this.bins());
    const [start, end] = scale.domain();
    // A threshold at the end of the domain would put the largest values in a bin without width.
    const thresholds = scale.ticks(this.bins()).filter((tick) => tick > start && tick < end);
    return { scale, bins: bin().domain([start, end]).thresholds(thresholds)(data) };
  });

  readonly xScale = computed(() => {
    const counted = this.counted();
    return counted ? fitX(counted.scale, this.width()) : null;
  });

  readonly yScale = computed(() => {
    const counted = this.counted();
    const highest = max(counted?.bins ?? [], (d) => d.length) || 1;
    return counted ? fitY(scaleLinear().domain([0, highest]), this.height()) : null;
  });

  readonly marks = computed(() => {
    const [x, y] = [this.xScale(), this.yScale()];
    if (!x || !y) {
      return [];
    }
    const [start, end] = x.domain();
    return (this.counted()?.bins ?? [])
      .filter((d) => d.length)
      .map((d): HistogramBin => {
        const range = [d.x0 ?? start, d.x1 ?? end] as const;
        const [left, right] = range.map((value) => x(value));
        return {
          range,
          values: d,
          // Leave a gap between the bars.
          x: left + 1,
          y: y(d.length),
          width: Math.max(right - left - 1, 0),
          height: this.height() - y(d.length),
        };
      });
  });

  override title({ range: [start, end], values }: HistogramBin): string {
    return `${start} to ${end}: ${values.length}`;
  }

  /** Whether the count fits inside of the bar. */
  protected fits({ width, height, values }: HistogramBin): boolean {
    return height > 20 && width > 7 * `${values.length}`.length;
  }
}
