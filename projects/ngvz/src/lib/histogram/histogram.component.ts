import { Component, computed, input, numberAttribute } from '@angular/core';
import { bin, extent, max } from 'd3-array';
import { scaleLinear } from 'd3-scale';
import { AxisComponent } from '../axis/axis.component';
import { TransformDirective } from '../core/transform/transform.directive';
import { Margin } from '../core/types';

@Component({
  selector: 'ngvz-histogram',
  imports: [AxisComponent, TransformDirective],
  templateUrl: './histogram.component.html',
  styleUrl: './histogram.component.scss',
})
export class HistogramComponent {
  readonly width = input.required<number, unknown>({ transform: numberAttribute });
  readonly height = input.required<number, unknown>({ transform: numberAttribute });
  readonly data = input.required<readonly number[] | null | undefined>();
  readonly margin = input<Margin>({ top: 10, right: 30, bottom: 30, left: 30 });
  /** Range of values covered by the bins. Defaults to the extent of the data, rounded. */
  readonly domain = input<readonly [min: number, max: number]>();
  /** Approximate number of bins. The actual thresholds are round numbers. */
  readonly bins = input(20);

  protected readonly chart = computed(() => {
    const data = this.data();
    if (!data?.length) {
      return null;
    }
    const margin = this.margin();
    const innerWidth = this.width() - margin.left - margin.right;
    const innerHeight = this.height() - margin.top - margin.bottom;

    const x = scaleLinear()
      .rangeRound([0, innerWidth])
      .domain(this.domain() ?? this.defaultDomain(data));
    const [start, end] = x.domain();
    // A threshold at the end of the domain would put the largest values in a bin without width.
    const thresholds = x.ticks(this.bins()).filter((tick) => tick > start && tick < end);
    const bins = bin().domain([start, end]).thresholds(thresholds)(data);
    const y = scaleLinear()
      .domain([0, max(bins, (d) => d.length) || 1])
      .range([innerHeight, 0]);

    return {
      innerHeight,
      x,
      bars: bins
        .filter((d) => d.length)
        .map((d) => {
          const [left, right] = [x(d.x0 ?? start), x(d.x1 ?? end)];
          return {
            x: left,
            y: y(d.length),
            width: Math.max(right - left - 1, 0),
            height: innerHeight - y(d.length),
            count: d.length,
          };
        }),
    };
  });

  private defaultDomain(data: readonly number[]): [number, number] {
    const [min = 0, max = 1] = extent(data);
    // A single distinct value has no extent, so give it a bin of its own.
    const [start, end] = min === max ? [min - 0.5, max + 0.5] : [min, max];
    const [niceStart, niceEnd] = scaleLinear().domain([start, end]).nice(this.bins()).domain();
    return [niceStart, niceEnd];
  }
}
