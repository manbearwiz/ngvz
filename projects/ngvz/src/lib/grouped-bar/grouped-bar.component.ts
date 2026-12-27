import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { ScaleBand, ScaleLinear, scaleBand } from 'd3-scale';
import { AxisComponent } from '../axis/axis.component';
import { NgvzChart, NgvzXYChart } from '../core/chart/chart';
import { AxisLimit, axisLimit, fitX, fitY, scaleFromZero } from '../core/scale';
import { ChartMarkDirective } from '../core/chart/mark.directive';
import { MarkTooltipComponent } from '../core/chart/mark-tooltip.component';
import { PlotComponent } from '../plot/plot.component';
import { CompactPipe } from '../core/compact/compact.pipe';
import { LegendComponent } from '../legend/legend.component';
import { OrdinalColorScale } from '../core/color/color';
import { Bar, BarDatum } from '../core/types';

@Component({
  selector: 'ngvz-grouped-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AxisComponent,
    ChartMarkDirective,
    CompactPipe,
    LegendComponent,
    MarkTooltipComponent,
    NgTemplateOutlet,
    PlotComponent,
  ],
  providers: [OrdinalColorScale, { provide: NgvzChart, useExisting: GroupedBarComponent }],
  templateUrl: './grouped-bar.component.html',
  styleUrls: ['../core/chart/chart.scss', './grouped-bar.component.scss'],
})
export class GroupedBarComponent<T extends BarDatum = BarDatum> extends NgvzXYChart<
  Bar<T>,
  ScaleBand<string>,
  ScaleLinear<number, number>
> {
  /** Values can be negative. */
  readonly data = input.required<readonly T[] | null | undefined>();
  /** Start of the axis of the values, at most zero. Defaults to what fits the data, rounded. */
  readonly min = input<number | null, AxisLimit>(null, { transform: axisLimit });
  /** End of the axis of the values, at least zero. Defaults to what fits the data, rounded. */
  readonly max = input<number | null, AxisLimit>(null, { transform: axisLimit });

  private readonly colorScale = inject(OrdinalColorScale);

  /** Names of the series. */
  private readonly series = computed(() => {
    const keys = [...(this.data()?.[0]?.values.keys() ?? [])];
    // In this order, whatever the order that the template asks for them.
    keys.forEach((key) => this.colorScale.color(key));
    return keys;
  });

  /** Names of the series in the legend. A single series doesn't need one. */
  readonly legend = computed(() => (this.series().length > 1 ? this.series() : []));

  readonly xScale = computed(() => {
    const data = this.data();
    if (!data?.length) {
      return null;
    }
    const names = data.map((d) => d.name);
    return fitX(scaleBand().domain(names).paddingInner(0.1).round(true), this.width());
  });

  readonly yScale = computed(() => {
    const data = this.data();
    if (!data?.length) {
      return null;
    }
    const values = data.flatMap((d) => [...d.values.values()]);
    return fitY(scaleFromZero(values, this.min(), this.max()), this.height());
  });

  readonly marks = computed(() => {
    const [x, y] = [this.xScale(), this.yScale()];
    if (!x || !y) {
      return [];
    }
    // Bars of values outside of the axis stop at its end.
    const edge = y.copy().clamp(true);
    const xSeries = scaleBand().domain(this.series()).range([0, x.bandwidth()]).padding(0.05);

    return (this.data() ?? []).flatMap((datum) =>
      this.series().map((series): Bar<T> => {
        const value = datum.values.get(series) ?? 0;
        return {
          id: JSON.stringify([datum.name, series]),
          datum,
          series,
          value,
          color: this.colorScale.color(series),
          x: (x(datum.name) ?? 0) + (xSeries(series) ?? 0),
          y: edge(Math.max(value, 0)),
          width: xSeries.bandwidth(),
          height: Math.abs(edge(value) - edge(0)),
        };
      }),
    );
  });

  override title({ datum, series, value }: Bar<T>): string {
    return `${datum.name}, ${series}: ${value}`;
  }
}
