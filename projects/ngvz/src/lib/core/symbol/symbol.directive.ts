import { Directive, computed, inject, input } from '@angular/core';
import { SymbolType, symbol } from 'd3-shape';
import { Coordinates, NGVZ_DEFAULT_SHAPE, SymbolSize } from './symbol.pipe';

/** Draws a d3 symbol on a `<path>`. */
@Directive({
  selector: '[ngvzSymbol]',
  host: { '[attr.d]': 'path()' },
})
export class SymbolDirective {
  readonly ngvzSymbol = input.required<Coordinates>();
  readonly symbolType = input<SymbolType>(inject(NGVZ_DEFAULT_SHAPE));
  readonly symbolSize = input<SymbolSize>(64);

  protected readonly path = computed(() => {
    const size = this.symbolSize();
    return symbol(this.symbolType(), typeof size === 'function' ? size(this.ngvzSymbol()) : size)();
  });
}
