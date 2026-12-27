import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  inject,
  input,
} from '@angular/core';
import { max } from 'd3-array';
import { ScaleBand, ScaleLinear, scaleBand } from 'd3-scale';
import { AxisComponent } from '../axis/axis.component';
import { NgvzChart, NgvzXYChart } from '../core/chart/chart';
import { ChartMarkDirective } from '../core/chart/mark.directive';
import { MarkTooltipComponent } from '../core/chart/mark-tooltip.component';
import { OrdinalColorScale } from '../core/color/color';
import { CompactPipe } from '../core/compact/compact.pipe';
import { AxisLimit, axisLimit, fitX, fitY, scaleFromZero } from '../core/scale';
import { PlotComponent } from '../plot/plot.component';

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
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AxisComponent,
    ChartMarkDirective,
    CompactPipe,
    MarkTooltipComponent,
    NgTemplateOutlet,
    PlotComponent,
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
  /** Start of the axis of the values, at most zero. Defaults to what fits the data, rounded. */
  readonly min = input<number | null, AxisLimit>(null, { transform: axisLimit });
  /** End of the axis of the values, at least zero. Defaults to what fits the data, rounded. */
  readonly max = input<number | null, AxisLimit>(null, { transform: axisLimit });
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
    const scale = scaleFromZero(
      data.map((d) => d.value),
      this.min(),
      this.max(),
    );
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
    // Bars of values outside of the axis stop at its end.
    const edge = values.copy().clamp(true);
    return (this.data() ?? []).map((datum): BarMark<T> => {
      const { id, value } = datum;
      const [start, end] = [edge(0), edge(value)].sort((a, b) => a - b);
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
