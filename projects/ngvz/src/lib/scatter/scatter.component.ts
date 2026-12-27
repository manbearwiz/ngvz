import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  InjectionToken,
  Signal,
  computed,
  inject,
  input,
  linkedSignal,
  numberAttribute,
} from '@angular/core';
import { ScaleLinear } from 'd3-scale';
import { SymbolType, symbol, symbolCircle } from 'd3-shape';
import { AxisComponent } from '../axis/axis.component';
import { NgvzChart, NgvzXYChart } from '../core/chart/chart';
import { AxisLimit, axisLimit, fitX, fitY, includes, scaleOf } from '../core/scale';
import { ChartMarkDirective } from '../core/chart/mark.directive';
import { MarkTooltipComponent } from '../core/chart/mark-tooltip.component';
import { PlotComponent } from '../plot/plot.component';
import { SIZE, layersOf } from './layers';

/** Default of `batchThreshold` for the scatter plots below where it is provided. */
export const SCATTER_BATCH_THRESHOLD = new InjectionToken<number>('SCATTER_BATCH_THRESHOLD', {
  factory: () => 500,
});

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
  /**
   * With more plain circles than this, they are drawn as a few paths, which is much faster. They
   * look and react the same, but screen readers don't find each of them. `Infinity` turns it off.
   */
  readonly batchThreshold = input<number, unknown>(inject(SCATTER_BATCH_THRESHOLD), {
    transform: numberAttribute,
  });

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

  protected readonly layers = computed(() =>
    this.plain() && this.marks().length > this.batchThreshold()
      ? layersOf(this.marks(), this.width())
      : null,
  );

  /** The mark that was under the pointer last, when points have no elements. */
  private last?: { index: number; mark: Signal<ScatterPoint<T>> };

  protected override markOf(event: MouseEvent): Signal<ScatterPoint<T>> | null {
    if (!this.layers()) {
      return super.markOf(event);
    }
    const { x, y } = this.plot().positionOf(event);
    const marks = this.marks();
    // The last one is on top.
    let index = marks.length - 1;
    while (index >= 0 && Math.hypot(marks[index].x - x, marks[index].y - y) > SIZE / 2) {
      index--;
    }
    if (index < 0) {
      return null;
    }
    if (this.last?.index !== index) {
      const mark = linkedSignal<ScatterPoint<T>[], ScatterPoint<T>>({
        source: this.marks,
        // New data can have fewer points.
        computation: (marks, previous) => marks[index] ?? previous?.value,
      });
      this.last = { index, mark };
    }
    return this.last.mark;
  }

  override title({ datum }: ScatterPoint<T>): string {
    return `${datum.x}, ${datum.y}`;
  }
}
