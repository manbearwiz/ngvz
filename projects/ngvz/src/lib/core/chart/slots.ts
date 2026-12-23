import { Directive, Signal, TemplateRef, inject, input } from '@angular/core';
import { ScaleBand, ScaleTime } from 'd3-scale';
import type { AxisScale } from '../../axis/axis.component';

/** Anything with marks, such as a reference to a chart: `<ngvz-pie #pie>`. */
export interface HasMarks<M> {
  readonly marks: Signal<readonly M[]>;
}

export interface HasXScale<S extends AxisScale> {
  /** `null` without data. */
  readonly xScale: Signal<S | null>;
}

export interface HasYScale<S extends AxisScale> {
  /** `null` without data. */
  readonly yScale: Signal<S | null>;
}

export interface MarkContext<M> {
  $implicit: M;
}

/** The type of the ticks of a scale. */
export type TickValue<S extends AxisScale> =
  S extends ScaleBand<string> ? string : S extends ScaleTime<number, number> ? Date : number;

export interface TickContext<T> {
  $implicit: T;
  /** The text that the tick has by default. */
  label: string;
}

/**
 * Draws the marks of a chart, instead of its default shapes:
 * `<svg:path *ngvzMark="let slice of pie" [attr.d]="slice.path" />`.
 *
 * The origin is the position of the mark, the center of the chart for arcs, or the top left of the
 * plotting area for lines and areas.
 */
@Directive({ selector: '[ngvzMark]' })
export class NgvzMarkDirective<M> {
  /** Only used to infer the type of the marks. */
  readonly ngvzMarkOf = input.required<HasMarks<M>>();
  readonly template = inject<TemplateRef<MarkContext<M>>>(TemplateRef);

  static ngTemplateContextGuard<M>(
    _directive: NgvzMarkDirective<M>,
    _context: unknown,
  ): _context is MarkContext<M> {
    return true;
  }
}

/**
 * Fills the label of each mark, which is an SVG `<text>`:
 * `<ng-container *ngvzLabel="let slice of pie">{{ slice.datum.id }}</ng-container>`.
 */
@Directive({ selector: '[ngvzLabel]' })
export class NgvzLabelDirective<M> {
  /** Only used to infer the type of the marks. */
  readonly ngvzLabelOf = input.required<HasMarks<M>>();
  readonly template = inject<TemplateRef<MarkContext<M>>>(TemplateRef);

  static ngTemplateContextGuard<M>(
    _directive: NgvzLabelDirective<M>,
    _context: unknown,
  ): _context is MarkContext<M> {
    return true;
  }
}

/**
 * Shows HTML next to the pointer while it is over a mark, instead of the browser's own tooltip:
 * `<p *ngvzTooltip="let slice of pie">{{ slice.datum.value }}</p>`.
 */
@Directive({ selector: '[ngvzTooltip]' })
export class NgvzTooltipDirective<M> {
  /** Only used to infer the type of the marks. */
  readonly ngvzTooltipOf = input.required<HasMarks<M>>();
  readonly template = inject<TemplateRef<MarkContext<M>>>(TemplateRef);

  static ngTemplateContextGuard<M>(
    _directive: NgvzTooltipDirective<M>,
    _context: unknown,
  ): _context is MarkContext<M> {
    return true;
  }
}

/** Fills the tick labels of a chart's x axis: `<ng-container *ngvzXTick="let name of bars">`. */
@Directive({ selector: '[ngvzXTick]' })
export class NgvzXTickDirective<S extends AxisScale> {
  /** Only used to infer the type of the ticks. */
  readonly ngvzXTickOf = input.required<HasXScale<S>>();
  readonly template = inject<TemplateRef<TickContext<TickValue<S>>>>(TemplateRef);

  static ngTemplateContextGuard<S extends AxisScale>(
    _directive: NgvzXTickDirective<S>,
    _context: unknown,
  ): _context is TickContext<TickValue<S>> {
    return true;
  }
}

/** Fills the tick labels of a chart's y axis: `<ng-container *ngvzYTick="let value of bars">`. */
@Directive({ selector: '[ngvzYTick]' })
export class NgvzYTickDirective<S extends AxisScale> {
  /** Only used to infer the type of the ticks. */
  readonly ngvzYTickOf = input.required<HasYScale<S>>();
  readonly template = inject<TemplateRef<TickContext<TickValue<S>>>>(TemplateRef);

  static ngTemplateContextGuard<S extends AxisScale>(
    _directive: NgvzYTickDirective<S>,
    _context: unknown,
  ): _context is TickContext<TickValue<S>> {
    return true;
  }
}
