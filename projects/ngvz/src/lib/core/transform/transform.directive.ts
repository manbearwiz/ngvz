import { Directive, computed, input } from '@angular/core';

/** Builds an SVG `transform` attribute: the rotation is applied first, then the translation. */
@Directive({
  selector: '[ngvzTransform]',
  host: { '[attr.transform]': 'transform()' },
})
export class TransformDirective {
  readonly translateX = input<number | string>(0);
  readonly translateY = input<number | string>(0);
  /** Takes precedence over `translateX` and `translateY`. */
  readonly translate = input<readonly [x: number, y: number]>();
  /** Angle in degrees. */
  readonly rotate = input<number | string>(0);

  protected readonly transform = computed(() => {
    const [x, y] = this.translate() ?? [this.translateX(), this.translateY()];
    const rotate = Number(this.rotate()) ? `rotate(${this.rotate()})` : '';
    return `${rotate}translate(${x}, ${y})`;
  });
}
