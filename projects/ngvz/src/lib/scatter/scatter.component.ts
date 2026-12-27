import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ScaleLinear } from 'd3-scale';
import { SymbolType, symbol, symbolCircle } from 'd3-shape';
import { AxisComponent } from '../axis/axis.component';
import { NgvzChart, NgvzXYChart } from '../core/chart/chart';
import { AxisLimit, axisLimit, fitX, fitY, includes, scaleOf } from '../core/scale';
import { ChartMarkDirective } from '../core/chart/mark.directive';
import { MarkTooltipComponent } from '../core/chart/mark-tooltip.component';
import { PlotComponent } from '../plot/plot.component';

export interface Coordinates {
  x: number;
  y: number;
}

/** A mark of the scatter plot. */
export interface ScatterPoint<T extends Coordinates = Coordinates> {
  datum: T;
  x: number;
  y: number;
}

@Component({
  selector: 'ngvz-scatter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AxisComponent,
    ChartMarkDirective,
    MarkTooltipComponent,
    NgTemplateOutlet,
    PlotComponent,
  ],
  providers: [{ provide: NgvzChart, useExisting: ScatterComponent }],
  templateUrl: './scatter.component.html',
  styleUrls: ['../core/chart/chart.scss', './scatter.component.scss'],
})
export class ScatterComponent<T extends Coordinates = Coordinates> extends NgvzXYChart<
  ScatterPoint<T>,
  ScaleLinear<number, number>,
  ScaleLinear<number, number>
> {
  readonly data = input.required<readonly T[] | null | undefined>();
  // Points outside of these are left out.
  /** Start of the horizontal axis. Defaults to what fits the data, rounded. */
  readonly xMin = input<number | null, AxisLimit>(null, { transform: axisLimit });
  /** End of the horizontal axis. Defaults to what fits the data, rounded. */
  readonly xMax = input<number | null, AxisLimit>(null, { transform: axisLimit });
  /** Start of the vertical axis. Defaults to what fits the data, rounded. */
  readonly yMin = input<number | null, AxisLimit>(null, { transform: axisLimit });
  /** End of the vertical axis. Defaults to what fits the data, rounded. */
  readonly yMax = input<number | null, AxisLimit>(null, { transform: axisLimit });
  /** Any d3-shape symbol type. */
  readonly symbolType = input<SymbolType>(symbolCircle);

  /** Whether the points are circles, and nothing else. */
  protected readonly plain = computed(
    () => !this.markSlot() && !this.labelSlot() && this.symbolType() === symbolCircle,
  );

  protected readonly symbol = computed(() => symbol(this.symbolType(), 64)());

  readonly xScale = computed(() => {
    const values = this.data()?.map((d) => d.x);
    return values?.length ? fitX(scaleOf(values, this.xMin(), this.xMax()), this.width()) : null;
  });

  readonly yScale = computed(() => {
    const values = this.data()?.map((d) => d.y);
    return values?.length ? fitY(scaleOf(values, this.yMin(), this.yMax()), this.height()) : null;
  });

  readonly marks = computed(() => {
    const [x, y] = [this.xScale(), this.yScale()];
    if (!x || !y) {
      return [];
    }
    return (this.data() ?? [])
      .filter((datum) => includes(x, datum.x) && includes(y, datum.y))
      .map((datum): ScatterPoint<T> => ({ datum, x: x(datum.x), y: y(datum.y) }));
  });

  override title({ datum }: ScatterPoint<T>): string {
    return `${datum.x}, ${datum.y}`;
  }
}
