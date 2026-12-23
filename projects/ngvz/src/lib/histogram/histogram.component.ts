import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, contentChild, input, numberAttribute } from '@angular/core';
import { bin, extent, max } from 'd3-array';
import { ScaleLinear, scaleLinear } from 'd3-scale';
import { AxisComponent } from '../axis/axis.component';
import { NgvzChart } from '../core/chart/chart';
import { MarkComponent } from '../core/chart/mark.component';
import { NgvzXTickDirective } from '../core/chart/slots';
import { TooltipComponent } from '../core/chart/tooltip.component';
import { TransformDirective } from '../core/transform/transform.directive';
import { Margin } from '../core/types';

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
  imports: [AxisComponent, MarkComponent, NgTemplateOutlet, TooltipComponent, TransformDirective],
  templateUrl: './histogram.component.html',
  styleUrl: './histogram.component.scss',
})
export class HistogramComponent extends NgvzChart<HistogramBin> {
  readonly width = input.required<number, unknown>({ transform: numberAttribute });
  readonly height = input.required<number, unknown>({ transform: numberAttribute });
  readonly data = input.required<readonly number[] | null | undefined>();
  readonly margin = input<Margin>({ top: 10, right: 30, bottom: 30, left: 30 });
  /** Range of values covered by the bins. Defaults to the extent of the data, rounded. */
  readonly domain = input<readonly [min: number, max: number]>();
  /** Approximate number of bins. The actual thresholds are round numbers. */
  readonly bins = input(20);

  protected readonly xTickSlot = contentChild<NgvzXTickDirective<ScaleLinear<number, number>>>(
    NgvzXTickDirective,
    { descendants: false },
  );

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
            height: innerHeight - y(d.length),
          };
        }),
    };
  });

  readonly marks = computed(() => this.chart()?.bars ?? []);
  readonly xScale = computed(() => this.chart()?.x ?? null);

  private defaultDomain(data: readonly number[]): [number, number] {
    const [min = 0, max = 1] = extent(data);
    // A single distinct value has no extent, so give it a bin of its own.
    const [start, end] = min === max ? [min - 0.5, max + 0.5] : [min, max];
    const [niceStart, niceEnd] = scaleLinear().domain([start, end]).nice(this.bins()).domain();
    return [niceStart, niceEnd];
  }
}
