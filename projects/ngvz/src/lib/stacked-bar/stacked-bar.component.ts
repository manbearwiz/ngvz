import { Component, computed, input, numberAttribute } from '@angular/core';
import { sum } from 'd3-array';
import { scaleBand, scaleLinear } from 'd3-scale';
import { stack } from 'd3-shape';
import { AxisComponent, NgvzTickDirective } from '../axis/axis.component';
import { barColors } from '../core/bar-colors';
import { OrdinalColorScale } from '../core/color-scale/color-scale';
import { FillOrdinalDirective } from '../core/fill-ordinal/fill-ordinal.directive';
import { formatCompact } from '../core/format-compact';
import { TransformDirective } from '../core/transform/transform.directive';
import { BarDatum, Margin } from '../core/types';

@Component({
  selector: 'ngvz-stacked-bar',
  imports: [AxisComponent, FillOrdinalDirective, NgvzTickDirective, TransformDirective],
  providers: [OrdinalColorScale],
  templateUrl: './stacked-bar.component.html',
  styleUrl: './stacked-bar.component.scss',
})
export class StackedBarComponent {
  readonly width = input.required<number, unknown>({ transform: numberAttribute });
  readonly height = input.required<number, unknown>({ transform: numberAttribute });
  /** Bars are sorted by descending total. */
  readonly data = input.required<readonly BarDatum[] | null | undefined>();
  readonly margin = input<Margin>({ top: 20, right: 20, bottom: 30, left: 40 });
  readonly barPadding = input(0.05);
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
    const total = (d: BarDatum) => sum(keys, (key) => d.values.get(key));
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

    const series = stack<BarDatum>()
      .keys(keys)
      .value((d, key) => d.values.get(key) ?? 0)(sorted);

    return {
      innerWidth,
      innerHeight,
      x,
      y,
      colors: this.colors() ?? barColors(keys.length),
      legend: [...keys].reverse(),
      series: series.map((points) => ({
        key: points.key,
        bars: points.map((point) => ({
          name: point.data.name,
          x: x(point.data.name),
          y: y(point[1]),
          width: x.bandwidth(),
          height: y(point[0]) - y(point[1]),
        })),
      })),
    };
  });
}
