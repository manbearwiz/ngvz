import { Pipe, PipeTransform } from '@angular/core';
import { SymbolType, symbol } from 'd3-shape';

/** Path data of a d3-shape symbol, given its area: `[attr.d]="star | ngvzSymbol: 100"`. */
@Pipe({ name: 'ngvzSymbol' })
export class SymbolPipe implements PipeTransform {
  transform(type: SymbolType, size = 64): string | null {
    return symbol(type, size)();
  }
}
