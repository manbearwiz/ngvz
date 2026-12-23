import { Directive, computed, inject, input } from '@angular/core';
import { OrdinalColorScale } from '../color-scale/color-scale';

/** Fills an SVG element with the categorical color of a key. */
@Directive({
  selector: '[ngvzFillOrdinal]',
  host: { '[style.fill]': 'fill()' },
})
export class FillOrdinalDirective {
  readonly ngvzFillOrdinal = input.required<string | number>();
  readonly colors = input<readonly string[]>();

  private readonly scale = inject(OrdinalColorScale);

  protected readonly fill = computed(() => this.scale.color(this.ngvzFillOrdinal(), this.colors()));
}
