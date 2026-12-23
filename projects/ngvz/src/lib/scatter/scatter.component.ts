import { Component, computed, input, numberAttribute } from '@angular/core';
import { extent } from 'd3-array';
import { scaleLinear } from 'd3-scale';
import { SymbolType, symbolCross } from 'd3-shape';
import { AxisComponent } from '../axis/axis.component';
import { SymbolDirective } from '../core/symbol/symbol.directive';
import { Coordinates } from '../core/symbol/symbol.pipe';
import { TransformDirective } from '../core/transform/transform.directive';
import { Margin } from '../core/types';

@Component({
  selector: 'ngvz-scatter',
  imports: [AxisComponent, SymbolDirective, TransformDirective],
  templateUrl: './scatter.component.html',
  styleUrl: './scatter.component.scss',
})
export class ScatterComponent {
  readonly width = input.required<number, unknown>({ transform: numberAttribute });
  readonly height = input.required<number, unknown>({ transform: numberAttribute });
  readonly data = input.required<readonly Coordinates[] | null | undefined>();
  readonly margin = input<Margin>({ top: 20, right: 20, bottom: 30, left: 40 });
  /** Any d3-shape symbol type. */
  readonly symbolType = input<SymbolType>(symbolCross);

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

    return {
      data,
      innerHeight,
      x: scaleLinear().range([0, innerWidth]).domain([minX, maxX]).nice(),
      y: scaleLinear().range([innerHeight, 0]).domain([minY, maxY]).nice(),
    };
  });
}
