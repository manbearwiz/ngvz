import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, contentChild, input, numberAttribute } from '@angular/core';
import { extent } from 'd3-array';
import { ScaleLinear, scaleLinear } from 'd3-scale';
import { SymbolType, symbolCross } from 'd3-shape';
import { AxisComponent } from '../axis/axis.component';
import { NgvzChart } from '../core/chart/chart';
import { MarkComponent } from '../core/chart/mark.component';
import { NgvzXTickDirective, NgvzYTickDirective } from '../core/chart/slots';
import { TooltipComponent } from '../core/chart/tooltip.component';
import { SymbolDirective } from '../core/symbol/symbol.directive';
import { Coordinates } from '../core/symbol/symbol.pipe';
import { TransformDirective } from '../core/transform/transform.directive';
import { Margin } from '../core/types';

/** A mark of the scatter plot. */
export interface ScatterPoint<T extends Coordinates = Coordinates> {
  datum: T;
  x: number;
  y: number;
}

@Component({
  selector: 'ngvz-scatter',
  imports: [
    AxisComponent,
    MarkComponent,
    NgTemplateOutlet,
    SymbolDirective,
    TooltipComponent,
    TransformDirective,
  ],
  templateUrl: './scatter.component.html',
  styleUrl: './scatter.component.scss',
})
export class ScatterComponent<T extends Coordinates = Coordinates> extends NgvzChart<
  ScatterPoint<T>
> {
  readonly width = input.required<number, unknown>({ transform: numberAttribute });
  readonly height = input.required<number, unknown>({ transform: numberAttribute });
  readonly data = input.required<readonly T[] | null | undefined>();
  readonly margin = input<Margin>({ top: 20, right: 20, bottom: 30, left: 40 });
  /** Any d3-shape symbol type. */
  readonly symbolType = input<SymbolType>(symbolCross);

  protected readonly xTickSlot = contentChild<NgvzXTickDirective<ScaleLinear<number, number>>>(
    NgvzXTickDirective,
    { descendants: false },
  );
  protected readonly yTickSlot = contentChild<NgvzYTickDirective<ScaleLinear<number, number>>>(
    NgvzYTickDirective,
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
    const [minX = 0, maxX = 0] = extent(data, (d) => d.x);
    const [minY = 0, maxY = 0] = extent(data, (d) => d.y);

    const x = scaleLinear().range([0, innerWidth]).domain([minX, maxX]).nice();
    const y = scaleLinear().range([innerHeight, 0]).domain([minY, maxY]).nice();

    return {
      innerHeight,
      x,
      y,
      points: data.map((datum): ScatterPoint<T> => ({ datum, x: x(datum.x), y: y(datum.y) })),
    };
  });

  readonly marks = computed(() => this.chart()?.points ?? []);
  readonly xScale = computed(() => this.chart()?.x ?? null);
  readonly yScale = computed(() => this.chart()?.y ?? null);
}
