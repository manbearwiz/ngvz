import { Directive, Signal, contentChild, output, signal } from '@angular/core';
import { HasMarks, NgvzLabelDirective, NgvzMarkDirective, NgvzTooltipDirective } from './slots';

/** The mark under the pointer, and where to show its tooltip in the viewport. */
export interface MarkHover<M> {
  /** A signal, because the mark changes along with the data. */
  readonly mark: Signal<M>;
  readonly x: number;
  readonly y: number;
}

/** What all charts have in common: marks, and the slots and outputs to customize them. */
@Directive()
export abstract class NgvzChart<M> implements HasMarks<M> {
  /** What the chart draws for its data. */
  abstract readonly marks: Signal<readonly M[]>;

  readonly markClick = output<M>();
  /** Emits `null` when the pointer leaves a mark. */
  readonly markHover = output<M | null>();

  // Direct children only, or the slots of a chart inside of a tooltip would apply to this one too.
  readonly markSlot = contentChild<NgvzMarkDirective<M>>(NgvzMarkDirective, {
    descendants: false,
  });
  readonly labelSlot = contentChild<NgvzLabelDirective<M>>(NgvzLabelDirective, {
    descendants: false,
  });
  readonly tooltipSlot = contentChild<NgvzTooltipDirective<M>>(NgvzTooltipDirective, {
    descendants: false,
  });

  readonly hover = signal<MarkHover<M> | null>(null);

  /** Text of the browser's own tooltip, if the chart has one. */
  title(_mark: M): string | null {
    return null;
  }
}
