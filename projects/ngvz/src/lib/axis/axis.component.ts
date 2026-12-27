import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  TemplateRef,
  computed,
  contentChild,
  inject,
  input,
} from '@angular/core';
import { NgvzXTickDirective, NgvzYTickDirective, TickContext } from '../core/chart/slots';
import { DiscreteScale, PlotScale, isDiscrete } from '../core/scale';
import { PlotComponent } from '../plot/plot.component';

export type AxisPosition = 'top' | 'bottom' | 'left' | 'right';

/** Space between two ticks, in pixels. */
const SPACING = { horizontal: 80, vertical: 50 };
/** Rough size of a character of a label, and the space between two labels, in pixels. */
const CHARACTER = { width: 7, height: 12 };
const GAP = 4;

/**
 * Draws the axis of a plot on a side of it: `<g ngvzAxis="bottom"></g>`.
 *
 * `*ngvzXTick` or `*ngvzYTick` inside of it replaces the labels.
 */
@Component({
  // An attribute, because an unknown element inside an SVG would not render.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'g[ngvzAxis]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet],
  templateUrl: './axis.component.html',
  styleUrl: './axis.component.scss',
  host: {
    '[attr.transform]': 'transform()',
    '[class.grid]': 'tickSize() < 0',
    // Marks have their values as a label.
    'aria-hidden': 'true',
  },
})
export class AxisComponent {
  readonly ngvzAxis = input.required<AxisPosition>();
  /** Approximate number of ticks. Defaults to what fits, and has no effect on categories. */
  readonly tickCount = input<number>();
  /** Length of the ticks. A negative one points into the plot, such as for grid lines. */
  readonly tickSize = input(6);
  readonly tickPadding = input(3);
  /** Fills the labels, for charts that pass a template on. */
  readonly tickTemplate = input<TemplateRef<TickContext<unknown>>>();

  private readonly plot = inject(PlotComponent);
  private readonly xTick = contentChild(NgvzXTickDirective);
  private readonly yTick = contentChild(NgvzYTickDirective);

  protected readonly vertical = computed(
    () => this.ngvzAxis() === 'left' || this.ngvzAxis() === 'right',
  );
  protected readonly template = computed(
    () =>
      this.tickTemplate() ?? (this.vertical() ? this.yTick()?.template : this.xTick()?.template),
  );

  private readonly direction = computed(() =>
    this.ngvzAxis() === 'top' || this.ngvzAxis() === 'left' ? -1 : 1,
  );
  protected readonly tickLength = computed(() => this.direction() * this.tickSize());
  protected readonly labelOffset = computed(
    () => this.direction() * (Math.max(this.tickSize(), 0) + this.tickPadding()),
  );

  protected readonly transform = computed(() => {
    switch (this.ngvzAxis()) {
      case 'bottom':
        return `translate(0, ${this.plot.height()})`;
      case 'right':
        return `translate(${this.plot.width()}, 0)`;
      default:
        return null;
    }
  });

  private readonly scale = computed((): PlotScale | null =>
    this.vertical() ? this.plot.fittedY() : this.plot.fittedX(),
  );

  protected readonly ticks = computed(() => {
    const scale = this.scale();
    if (!scale) {
      return [];
    }
    if (isDiscrete(scale)) {
      return this.categories(scale).map((value) => ({
        key: value,
        value,
        label: value,
        offset: (scale(value) ?? 0) + scale.bandwidth() / 2,
      }));
    }
    const count = this.tickCount() ?? this.defaultCount();
    // A scale formats the ticks it creates: dates for time scales, numbers for other ones.
    const format = scale.tickFormat(count) as (value: number | Date) => string;
    return scale.ticks(count).map((value: number | Date) => ({
      // Dates are created anew every time, so they can't identify a tick.
      key: value.valueOf(),
      value,
      label: format(value),
      offset: scale(value),
    }));
  });

  protected readonly domainPath = computed(() => {
    const range = this.scale()?.range();
    if (!range) {
      return null;
    }
    return this.vertical() ? `M0,${range[0]}V${range[1]}` : `M${range[0]},0H${range[1]}`;
  });

  private defaultCount(): number {
    const fitting = this.vertical()
      ? this.plot.height() / SPACING.vertical
      : this.plot.width() / SPACING.horizontal;
    return Math.max(Math.floor(fitting), 2);
  }

  /** Leaves out categories whose labels would overlap. */
  private categories(scale: DiscreteScale): string[] {
    const domain = scale.domain();
    const size = this.vertical()
      ? CHARACTER.height
      : CHARACTER.width * Math.max(...domain.map((name) => name.length)) + GAP;
    const every = Math.max(Math.ceil(size / (scale.step() || 1)), 1);
    return domain.filter((_, index) => index % every === 0);
  }
}
