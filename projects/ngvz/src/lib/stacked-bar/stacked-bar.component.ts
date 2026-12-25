import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { extent, sum } from 'd3-array';
import { ScaleBand, ScaleLinear, scaleBand, scaleLinear } from 'd3-scale';
import { stack, stackOffsetDiverging } from 'd3-shape';
import { AxisComponent } from '../axis/axis.component';
import { NgvzChart, NgvzXYChart } from '../core/chart/chart';
import { fitX, fitY } from '../core/scale';
import { ChartMarkDirective } from '../core/chart/mark.directive';
import { PlotComponent } from '../plot/plot.component';
import { CompactPipe } from '../core/compact/compact.pipe';
import { LegendComponent } from '../legend/legend.component';
import { TooltipComponent } from '../tooltip/tooltip.component';
import { OrdinalColorScale } from '../core/color/color';
import { Bar, BarDatum } from '../core/types';

@Component({
  selector: 'ngvz-stacked-bar',
  imports: [
    AxisComponent,
    ChartMarkDirective,
    CompactPipe,
    LegendComponent,
    NgTemplateOutlet,
    PlotComponent,
    TooltipComponent,
  ],
  providers: [OrdinalColorScale, { provide: NgvzChart, useExisting: StackedBarComponent }],
  templateUrl: './stacked-bar.component.html',
  styleUrls: ['../core/chart/chart.scss', './stacked-bar.component.scss'],
})
export class StackedBarComponent<T extends BarDatum = BarDatum> extends NgvzXYChart<
  Bar<T>,
  ScaleBand<string>,
  ScaleLinear<number, number>
> {
  /** Bars are sorted by descending total. Negative values are stacked down from zero. */
  readonly data = input.required<readonly T[] | null | undefined>();
  readonly barPadding = input(0.05);

  private readonly colorScale = inject(OrdinalColorScale);

  /** Names of the series. */
  private readonly series = computed(() => {
    const keys = [...(this.data()?.[0]?.values.keys() ?? [])];
    // In this order, whatever the order that the template asks for them.
    keys.forEach((key) => this.colorScale.color(key));
    return keys;
  });

  /** Names of the series in the legend, from top to bottom. A single series doesn't need one. */
  readonly legend = computed(() => (this.series().length > 1 ? [...this.series()].reverse() : []));

  private readonly sorted = computed(() =>
    [...(this.data() ?? [])].sort((a, b) => this.total(b) - this.total(a)),
  );

  readonly xScale = computed(() => {
    if (!this.data()?.length) {
      return null;
    }
    const names = this.sorted().map((d) => d.name);
    const scale = scaleBand().domain(names).paddingInner(this.barPadding()).align(0.1).round(true);
    return fitX(scale, this.width());
  });

  private readonly stacks = computed(() =>
    stack<T>()
      .keys(this.series())
      .value((d, key) => d.values.get(key) ?? 0)
      .offset(stackOffsetDiverging)(this.sorted()),
  );

  readonly yScale = computed(() => {
    if (!this.data()?.length) {
      return null;
    }
    const [lowest, highest] = extent([0, ...this.stacks().flat(2)]) as [number, number];
    const domain = lowest === highest ? [0, 1] : [lowest, highest];
    return fitY(scaleLinear().domain(domain).nice(), this.height());
  });

  readonly marks = computed(() => {
    const [x, y] = [this.xScale(), this.yScale()];
    if (!x || !y) {
      return [];
    }
    return this.stacks().flatMap((points) =>
      points.map((point): Bar<T> => {
        const datum = point.data;
        return {
          id: JSON.stringify([datum.name, points.key]),
          datum,
          series: points.key,
          value: datum.values.get(points.key) ?? 0,
          color: this.colorScale.color(points.key),
          x: x(datum.name) ?? 0,
          y: y(point[1]),
          width: x.bandwidth(),
          height: y(point[0]) - y(point[1]),
        };
      }),
    );
  });

  override title({ datum, series, value }: Bar<T>): string {
    return `${datum.name}, ${series}: ${value}`;
  }

  private total(datum: T): number {
    return sum(this.series(), (key) => datum.values.get(key));
  }
}
