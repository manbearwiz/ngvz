import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, contentChild, inject, input, numberAttribute } from '@angular/core';
import { sum } from 'd3-array';
import { ScaleBand, ScaleLinear, scaleBand, scaleLinear } from 'd3-scale';
import { stack } from 'd3-shape';
import { AxisComponent } from '../axis/axis.component';
import { barColors } from '../core/bar-colors';
import { NgvzChart } from '../core/chart/chart';
import { MarkComponent } from '../core/chart/mark.component';
import { NgvzXTickDirective, NgvzYTickDirective } from '../core/chart/slots';
import { TooltipComponent } from '../core/chart/tooltip.component';
import { OrdinalColorScale } from '../core/color-scale/color-scale';
import { FillOrdinalDirective } from '../core/fill-ordinal/fill-ordinal.directive';
import { formatCompact } from '../core/format-compact';
import { TransformDirective } from '../core/transform/transform.directive';
import { Bar, BarDatum, Margin } from '../core/types';

@Component({
  selector: 'ngvz-stacked-bar',
  imports: [
    AxisComponent,
    FillOrdinalDirective,
    MarkComponent,
    NgTemplateOutlet,
    TooltipComponent,
    TransformDirective,
  ],
  providers: [OrdinalColorScale],
  templateUrl: './stacked-bar.component.html',
  styleUrl: './stacked-bar.component.scss',
})
export class StackedBarComponent<T extends BarDatum = BarDatum> extends NgvzChart<Bar<T>> {
  readonly width = input.required<number, unknown>({ transform: numberAttribute });
  readonly height = input.required<number, unknown>({ transform: numberAttribute });
  /** Bars are sorted by descending total. */
  readonly data = input.required<readonly T[] | null | undefined>();
  readonly margin = input<Margin>({ top: 20, right: 20, bottom: 30, left: 40 });
  readonly barPadding = input(0.05);
  /** One color per series. Defaults to a sequential palette. */
  readonly colors = input<readonly string[]>();
  /** Title of the value axis. */
  readonly yLabel = input('');
  readonly tickFormat = input<(value: number) => string>(formatCompact);

  protected readonly xTickSlot = contentChild<NgvzXTickDirective<ScaleBand<string>>>(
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
    const keys = [...data[0].values.keys()];
    const total = (d: T) => sum(keys, (key) => d.values.get(key));
    const sorted = [...data].sort((a, b) => total(b) - total(a));

    const x = scaleBand()
      .rangeRound([0, innerWidth])
      .paddingInner(this.barPadding())
      .align(0.1)
      .domain(sorted.map((d) => d.name));
    const y = scaleLinear()
      .rangeRound([innerHeight, 0])
      .domain([0, total(sorted[0])])
      .nice();

    const series = stack<T>()
      .keys(keys)
      .value((d, key) => d.values.get(key) ?? 0)(sorted);

    const colors = this.colors() ?? barColors(keys.length);

    return {
      innerWidth,
      innerHeight,
      x,
      y,
      colors,
      legend: [...keys].reverse(),
      bars: series.flatMap((points) =>
        points.map((point): Bar<T> => {
          const datum = point.data;
          return {
            id: JSON.stringify([datum.name, points.key]),
            datum,
            series: points.key,
            value: datum.values.get(points.key) ?? 0,
            color: this.colorScale.color(points.key, colors),
            x: x(datum.name) ?? 0,
            y: y(point[1]),
            width: x.bandwidth(),
            height: y(point[0]) - y(point[1]),
          };
        }),
      ),
    };
  });

  readonly marks = computed(() => this.chart()?.bars ?? []);
  readonly xScale = computed(() => this.chart()?.x ?? null);
  readonly yScale = computed(() => this.chart()?.y ?? null);

  override title({ datum, series }: Bar<T>): string {
    return `${datum.name}, ${series}`;
  }
}
