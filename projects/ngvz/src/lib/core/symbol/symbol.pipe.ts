import { InjectionToken, Pipe, PipeTransform, inject } from '@angular/core';
import { SymbolType, symbol, symbolTriangle } from 'd3-shape';

/** Symbol drawn when none is given. Provide this token to override it. */
export const NGVZ_DEFAULT_SHAPE = new InjectionToken<SymbolType>('NGVZ_DEFAULT_SHAPE', {
  providedIn: 'root',
  factory: () => symbolTriangle,
});

export interface Coordinates {
  x: number;
  y: number;
}

/** Area of a symbol in square pixels, fixed or computed per datum. */
export type SymbolSize = number | ((datum: Coordinates) => number);

/** Returns the SVG path data of a d3 symbol. */
@Pipe({ name: 'symbol' })
export class SymbolPipe implements PipeTransform {
  private readonly defaultShape = inject(NGVZ_DEFAULT_SHAPE);

  transform(
    datum: Coordinates,
    type: SymbolType = this.defaultShape,
    size: SymbolSize = 64,
  ): string | null {
    return symbol(type, typeof size === 'function' ? size(datum) : size)();
  }
}
