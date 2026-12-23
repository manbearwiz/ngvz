import { NgTemplateOutlet } from '@angular/common';
import {
  Component,
  Directive,
  TemplateRef,
  computed,
  contentChild,
  inject,
  input,
} from '@angular/core';
import { ScaleBand, ScaleLinear } from 'd3-scale';
import type { TickContext } from '../core/chart/slots';
import { TransformDirective } from '../core/transform/transform.directive';

export type AxisPosition = 'top' | 'bottom' | 'left' | 'right';
export type AxisScale = ScaleLinear<number, number> | ScaleBand<string>;

function isBandScale(scale: AxisScale): scale is ScaleBand<string> {
  return 'bandwidth' in scale;
}

/** Customizes the tick labels of an axis: `<ng-container *ngvzTick="let tick">`. */
@Directive({ selector: '[ngvzTick]' })
export class NgvzTickDirective {
  readonly template = inject<TemplateRef<TickContext<string | number>>>(TemplateRef);

  static ngTemplateContextGuard(
    _directive: NgvzTickDirective,
    _context: unknown,
  ): _context is TickContext<string | number> {
    return true;
  }
}

/** Draws an axis for a linear or band scale on a `<g ngvz-axis>`. */
@Component({
  // An attribute, because an unknown element inside an SVG would not render.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: '[ngvz-axis]',
  imports: [NgTemplateOutlet, TransformDirective],
  templateUrl: './axis.component.html',
  styleUrl: './axis.component.scss',
})
export class AxisComponent {
  readonly scale = input.required<AxisScale>();
  readonly position = input.required<AxisPosition>();
  readonly tickSizeOuter = input(6);
  readonly tickSizeInner = input(6);
  readonly tickPadding = input(3);
  /** Shifts ticks along the axis. Defaults to the middle of the band for band scales. */
  readonly tickOffset = input<number>();

  /** Formats the labels of a linear scale. Defaults to the format of the scale. */
  readonly tickFormat = input<(value: number) => string>();
  /** Fills the labels, for charts that pass a template on. Otherwise, use `*ngvzTick`. */
  readonly tickTemplate = input<TemplateRef<TickContext<string | number>>>();

  private readonly tick = contentChild(NgvzTickDirective);
  protected readonly template = computed(() => this.tickTemplate() ?? this.tick()?.template);

  protected readonly vertical = computed(
    () => this.position() === 'left' || this.position() === 'right',
  );
  private readonly direction = computed(() =>
    this.position() === 'top' || this.position() === 'left' ? -1 : 1,
  );
  protected readonly tickLength = computed(() => this.direction() * this.tickSizeInner());
  protected readonly labelOffset = computed(
    () => this.direction() * (Math.max(this.tickSizeInner(), 0) + this.tickPadding()),
  );

  protected readonly ticks = computed(() => {
    const scale = this.scale();
    if (isBandScale(scale)) {
      const offset = this.tickOffset() ?? scale.bandwidth() / 2;
      return scale
        .domain()
        .map((value) => ({ value, label: value, offset: (scale(value) ?? 0) + offset }));
    }
    const format = this.tickFormat() ?? scale.tickFormat();
    const offset = this.tickOffset() ?? 0;
    return scale
      .ticks()
      .map((value) => ({ value, label: format(value), offset: scale(value) + offset }));
  });

  protected readonly domainPath = computed(() => {
    const [start, end] = this.scale()
      .range()
      .map((value) => value + 0.5);
    const size = this.direction() * this.tickSizeOuter();
    return this.vertical()
      ? `M${size},${start}H0.5V${end}H${size}`
      : `M${start},${size}V0.5H${end}V${size}`;
  });
}
