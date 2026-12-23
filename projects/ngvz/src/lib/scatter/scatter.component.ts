import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { extent } from 'd3-array';
import { ScaleLinear, scaleLinear } from 'd3-scale';
import { SymbolType, symbol, symbolCircle } from 'd3-shape';
import { AxisComponent } from '../axis/axis.component';
import { NgvzChart, NgvzXYChart } from '../core/chart/chart';
import { fitX, fitY } from '../core/scale';
import { ChartMarkDirective } from '../core/chart/mark.directive';
import { PlotComponent } from '../plot/plot.component';
import { TooltipComponent } from '../tooltip/tooltip.component';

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
  imports: [AxisComponent, ChartMarkDirective, NgTemplateOutlet, PlotComponent, TooltipComponent],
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
  /** Any d3-shape symbol type. */
  readonly symbolType = input<SymbolType>(symbolCircle);

  protected readonly symbol = computed(() => symbol(this.symbolType(), 64)());

  readonly xScale = computed(() => {
    const domain = this.domain((d) => d.x);
    return domain ? fitX(scaleLinear().domain(domain).nice(), this.width()) : null;
  });

  readonly yScale = computed(() => {
    const domain = this.domain((d) => d.y);
    return domain ? fitY(scaleLinear().domain(domain).nice(), this.height()) : null;
  });

  readonly marks = computed(() => {
    const [x, y] = [this.xScale(), this.yScale()];
    return x && y
      ? (this.data() ?? []).map((datum): ScatterPoint<T> => ({
          datum,
          x: x(datum.x),
          y: y(datum.y),
        }))
      : [];
  });

  override title({ datum }: ScatterPoint<T>): string {
    return `${datum.x}, ${datum.y}`;
  }

  private domain(value: (datum: T) => number): [number, number] | null {
    const [min, max] = extent(this.data() ?? [], value);
    return min === undefined ? null : [min, max];
  }
}
