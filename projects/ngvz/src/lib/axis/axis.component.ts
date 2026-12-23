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
import { ScaleBand, ScaleLinear, ScaleTime } from 'd3-scale';
import { TransformDirective } from '../core/transform/transform.directive';

export type AxisPosition = 'top' | 'bottom' | 'left' | 'right';
/** `ScaleTime` is the type of both `scaleTime()` and `scaleUtc()`. */
export type AxisScale = ScaleLinear<number, number> | ScaleTime<number, number> | ScaleBand<string>;

function isBandScale(scale: AxisScale): scale is ScaleBand<string> {
  return 'bandwidth' in scale;
}

/** Customizes the tick labels of an axis: `<ng-container *ngvzTick="let tick">`. */
@Directive({ selector: '[ngvzTick]' })
export class NgvzTickDirective {
  readonly template = inject<TemplateRef<{ $implicit: string | number | Date }>>(TemplateRef);
}

/** Draws an axis for a linear, time or band scale on a `<g ngvz-axis>`. */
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
  /** Approximate number of ticks of a linear or time scale. Defaults to that of d3-scale. */
  readonly tickCount = input<number>();

  protected readonly tick = contentChild(NgvzTickDirective);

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
      return scale.domain().map((value) => ({
        key: value,
        value,
        label: value,
        offset: (scale(value) ?? 0) + offset,
      }));
    }
    const count = this.tickCount();
    // A scale formats the ticks it creates: dates for time scales, numbers for linear ones.
    const format = scale.tickFormat(count) as (value: number | Date) => string;
    const offset = this.tickOffset() ?? 0;
    return scale.ticks(count).map((value: number | Date) => ({
      // Dates are created anew every time, so they can't identify a tick.
      key: value.valueOf(),
      value,
      label: format(value),
      offset: scale(value) + offset,
    }));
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
