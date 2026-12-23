import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, contentChild, inject, input, numberAttribute } from '@angular/core';
import { ScaleBand, ScaleLinear, scaleBand, scaleLinear } from 'd3-scale';
import { AxisComponent, NgvzTickDirective } from '../axis/axis.component';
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
  selector: 'ngvz-grouped-bar',
  imports: [
    AxisComponent,
    FillOrdinalDirective,
    MarkComponent,
    NgTemplateOutlet,
    NgvzTickDirective,
    TooltipComponent,
    TransformDirective,
  ],
  providers: [OrdinalColorScale],
  templateUrl: './grouped-bar.component.html',
  styleUrl: './grouped-bar.component.scss',
})
export class GroupedBarComponent<T extends BarDatum = BarDatum> extends NgvzChart<Bar<T>> {
  readonly width = input.required<number, unknown>({ transform: numberAttribute });
  readonly height = input.required<number, unknown>({ transform: numberAttribute });
  readonly data = input.required<readonly T[] | null | undefined>();
  readonly margin = input<Margin>({ top: 20, right: 20, bottom: 30, left: 40 });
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

    const x = scaleBand()
      .rangeRound([0, innerWidth])
      .paddingInner(0.1)
      .domain(data.map((d) => d.name));
    const xSeries = scaleBand().padding(0.05).domain(keys).rangeRound([0, x.bandwidth()]);
    const y = scaleLinear()
      .rangeRound([innerHeight, 0])
      .domain([0, Math.max(...data.flatMap((d) => [...d.values.values()]))])
      .nice();

    const colors = this.colors() ?? barColors(keys.length);

    return {
      innerWidth,
      innerHeight,
      x,
      y,
      colors,
      legend: [...keys].reverse(),
      bars: data.flatMap((datum) =>
        keys.map((series): Bar<T> => {
          const value = datum.values.get(series) ?? 0;
          return {
            id: JSON.stringify([datum.name, series]),
            datum,
            series,
            value,
            color: this.colorScale.color(series, colors),
            x: (x(datum.name) ?? 0) + (xSeries(series) ?? 0),
            y: y(value),
            width: xSeries.bandwidth(),
            height: innerHeight - y(value),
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
