import {
  Directive,
  Signal,
  computed,
  contentChild,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { PlotComponent } from '../../plot/plot.component';
import { PlotScale, ScaleValue, position } from '../scale';
import {
  HasMarks,
  HasXScale,
  HasYScale,
  NgvzLabelDirective,
  NgvzMarkDirective,
  NgvzTooltipDirective,
  NgvzXTickDirective,
  NgvzYTickDirective,
} from './slots';

/** What all charts have in common: a size, marks, and the slots and outputs to customize them. */
@Directive({ host: { role: 'figure' } })
export abstract class NgvzChart<M> implements HasMarks<M> {
  /** What the chart draws for its data. */
  abstract readonly marks: Signal<readonly M[]>;

  readonly markClick = output<M>();
  /** Emits `null` when the pointer leaves a mark. */
  readonly markHover = output<M | null>();

  // Direct children only, or the slots of a chart inside of a tooltip would apply to this one too.
  protected readonly markSlot = contentChild<NgvzMarkDirective<M>>(NgvzMarkDirective, {
    descendants: false,
  });
  protected readonly labelSlot = contentChild<NgvzLabelDirective<M>>(NgvzLabelDirective, {
    descendants: false,
  });
  protected readonly tooltipSlot = contentChild<NgvzTooltipDirective<M>>(NgvzTooltipDirective, {
    descendants: false,
  });

  /** The mark under the pointer, as a signal because it changes along with the data. */
  readonly hovered = signal<Signal<M> | null>(null);

  protected readonly plot = viewChild.required(PlotComponent);
  /** Width of the plotting area in pixels, which follows from CSS. */
  readonly width = computed(() => this.plot().width());
  /** Height of the plotting area in pixels, which follows from CSS. */
  readonly height = computed(() => this.plot().height());

  /** Describes a mark, for screen readers and as the browser's own tooltip. */
  title(_mark: M): string | null {
    return null;
  }
}

/** A chart with a horizontal and a vertical axis. */
@Directive()
export abstract class NgvzXYChart<M, X extends PlotScale, Y extends PlotScale>
  extends NgvzChart<M>
  implements HasXScale<X>, HasYScale<Y>
{
  abstract readonly xScale: Signal<X | null>;
  abstract readonly yScale: Signal<Y | null>;

  protected readonly xTickSlot = contentChild<NgvzXTickDirective<X>>(NgvzXTickDirective, {
    descendants: false,
  });
  protected readonly yTickSlot = contentChild<NgvzYTickDirective<Y>>(NgvzYTickDirective, {
    descendants: false,
  });

  /** Horizontal position of a value, to draw something of your own in the chart. */
  x(value: ScaleValue<X>): number {
    return position(this.xScale(), value);
  }

  /** Vertical position of a value, to draw something of your own in the chart. */
  y(value: ScaleValue<Y>): number {
    return position(this.yScale(), value);
  }
}
