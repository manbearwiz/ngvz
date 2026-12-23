import { NgTemplateOutlet } from '@angular/common';
import { Component, booleanAttribute, computed, inject, input } from '@angular/core';
import { extent, max } from 'd3-array';
import { ScaleBand, ScaleLinear, scaleBand, scaleLinear } from 'd3-scale';
import { AxisComponent } from '../axis/axis.component';
import { NgvzChart, NgvzXYChart } from '../core/chart/chart';
import { ChartMarkDirective } from '../core/chart/mark.directive';
import { OrdinalColorScale } from '../core/color/color';
import { CompactPipe } from '../core/compact/compact.pipe';
import { fitX, fitY } from '../core/scale';
import { PlotComponent } from '../plot/plot.component';
import { TooltipComponent } from '../tooltip/tooltip.component';

export interface BarItem {
  id: string;
  /** Can be negative. */
  value: number;
}

/** A mark of the bar chart. */
export interface BarMark<T extends BarItem = BarItem> {
  datum: T;
  value: number;
  color: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

/** The scale of the items or of their values, depending on the direction of the bars. */
export type BarScale = ScaleBand<string> | ScaleLinear<number, number>;

@Component({
  selector: 'ngvz-bar',
  imports: [
    AxisComponent,
    ChartMarkDirective,
    CompactPipe,
    NgTemplateOutlet,
    PlotComponent,
    TooltipComponent,
  ],
  providers: [OrdinalColorScale, { provide: NgvzChart, useExisting: BarComponent }],
  templateUrl: './bar.component.html',
  styleUrls: ['../core/chart/chart.scss', './bar.component.scss'],
})
export class BarComponent<T extends BarItem = BarItem> extends NgvzXYChart<
  BarMark<T>,
  BarScale,
  BarScale
> {
  /** Drawn in this order. */
  readonly data = input.required<readonly T[] | null | undefined>();
  /** Whether the bars go from left to right, which leaves more space for long names. */
  readonly horizontal = input(false, { transform: booleanAttribute });

  private readonly color = inject(OrdinalColorScale).color('');

  /** Length of the longest name, to make space for it. */
  protected readonly nameLength = computed(() => max(this.data() ?? [], (d) => d.id.length) ?? 0);

  private readonly names = computed(() => {
    const data = this.data();
    if (!data?.length) {
      return null;
    }
    const scale = scaleBand()
      .domain(data.map((d) => d.id))
      .padding(0.2);
    return this.horizontal() ? fitY(scale, this.height()) : fitX(scale, this.width());
  });

  private readonly values = computed(() => {
    const data = this.data();
    if (!data?.length) {
      return null;
    }
    // Bars are only comparable if the axis includes their baseline.
    const [lowest, highest] = extent([0, ...data.map((d) => d.value)]) as [number, number];
    const scale = scaleLinear()
      .domain(lowest === highest ? [0, 1] : [lowest, highest])
      .nice();
    return this.horizontal() ? fitX(scale, this.width()) : fitY(scale, this.height());
  });

  readonly xScale = computed((): BarScale | null =>
    this.horizontal() ? this.values() : this.names(),
  );
  readonly yScale = computed((): BarScale | null =>
    this.horizontal() ? this.names() : this.values(),
  );

  readonly marks = computed(() => {
    const [names, values] = [this.names(), this.values()];
    if (!names || !values) {
      return [];
    }
    return (this.data() ?? []).map((datum): BarMark<T> => {
      const { id, value } = datum;
      const [start, end] = [values(0), values(value)].sort((a, b) => a - b);
      const [name, thickness, length] = [names(id) ?? 0, names.bandwidth(), end - start];
      return {
        datum,
        value,
        color: this.color,
        ...(this.horizontal()
          ? { x: start, y: name, width: length, height: thickness }
          : { x: name, y: start, width: thickness, height: length }),
      };
    });
  });

  override title({ datum, value }: BarMark<T>): string {
    return `${datum.id}: ${value}`;
  }
}
