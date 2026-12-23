import { Component, computed, input, numberAttribute } from '@angular/core';
import { scaleBand, scaleLinear } from 'd3-scale';
import { AxisComponent, NgvzTickDirective } from '../axis/axis.component';
import { barColors } from '../core/bar-colors';
import { OrdinalColorScale } from '../core/color-scale/color-scale';
import { FillOrdinalDirective } from '../core/fill-ordinal/fill-ordinal.directive';
import { formatCompact } from '../core/format-compact';
import { TransformDirective } from '../core/transform/transform.directive';
import { BarDatum, Margin } from '../core/types';

@Component({
  selector: 'ngvz-grouped-bar',
  imports: [AxisComponent, FillOrdinalDirective, NgvzTickDirective, TransformDirective],
  providers: [OrdinalColorScale],
  templateUrl: './grouped-bar.component.html',
  styleUrl: './grouped-bar.component.scss',
})
export class GroupedBarComponent {
  readonly width = input.required<number, unknown>({ transform: numberAttribute });
  readonly height = input.required<number, unknown>({ transform: numberAttribute });
  readonly data = input.required<readonly BarDatum[] | null | undefined>();
  readonly margin = input<Margin>({ top: 20, right: 20, bottom: 30, left: 40 });
  /** One color per series. Defaults to a sequential palette. */
  readonly colors = input<readonly string[]>();
  /** Title of the value axis. */
  readonly yLabel = input('');
  readonly tickFormat = input<(value: number) => string>(formatCompact);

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

    return {
      innerWidth,
      innerHeight,
      x,
      y,
      colors: this.colors() ?? barColors(keys.length),
      legend: [...keys].reverse(),
      groups: data.map((d) => ({
        name: d.name,
        x: x(d.name) ?? 0,
        bars: keys.map((key) => {
          const top = y(d.values.get(key) ?? 0);
          return {
            key,
            x: xSeries(key),
            y: top,
            width: xSeries.bandwidth(),
            height: innerHeight - top,
          };
        }),
      })),
    };
  });
}
