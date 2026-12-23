import { Directive, Signal, TemplateRef, inject, input } from '@angular/core';
import { PlotScale, TickValue } from '../scale';

/** Anything with marks, such as a reference to a chart: `<ngvz-pie #pie>`. */
export interface HasMarks<M> {
  readonly marks: Signal<readonly M[]>;
}

export interface HasXScale<S extends PlotScale> {
  /** `null` without data. */
  readonly xScale: Signal<S | null | undefined>;
}

export interface HasYScale<S extends PlotScale> {
  /** `null` without data. */
  readonly yScale: Signal<S | null | undefined>;
}

export interface HasCrosshair<C> {
  /** `null` while the pointer is not over the chart. */
  readonly pointed: Signal<C | null>;
}

export interface MarkContext<M> {
  $implicit: M;
}

export interface TickContext<T> {
  $implicit: T;
  /** The value as formatted by the scale. */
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

/**
 * Shows a crosshair in a line or area chart, with HTML of your own next to the pointer:
 * `<p *ngvzCrosshair="let at of line">{{ at.datum.x | date }}</p>`.
 */
@Directive({ selector: '[ngvzCrosshair]' })
export class NgvzCrosshairDirective<C> {
  /** Only used to infer the type of what is at the crosshair. */
  readonly ngvzCrosshairOf = input.required<HasCrosshair<C>>();
  readonly template = inject<TemplateRef<MarkContext<C>>>(TemplateRef);

  static ngTemplateContextGuard<C>(
    _directive: NgvzCrosshairDirective<C>,
    _context: unknown,
  ): _context is MarkContext<C> {
    return true;
  }
}

/**
 * Fills the tick labels of the x axis of a chart, or of a plot when inside of its `ngvzAxis`:
 * `<ng-container *ngvzXTick="let name of bars">`.
 */
@Directive({ selector: '[ngvzXTick]' })
export class NgvzXTickDirective<S extends PlotScale> {
  /** Only used to infer the type of the ticks. */
  readonly ngvzXTickOf = input.required<HasXScale<S>>();
  readonly template = inject<TemplateRef<TickContext<TickValue<S>>>>(TemplateRef);

  static ngTemplateContextGuard<S extends PlotScale>(
    _directive: NgvzXTickDirective<S>,
    _context: unknown,
  ): _context is TickContext<TickValue<S>> {
    return true;
  }
}

/**
 * Fills the tick labels of the y axis of a chart, or of a plot when inside of its `ngvzAxis`:
 * `<ng-container *ngvzYTick="let value of bars">`.
 */
@Directive({ selector: '[ngvzYTick]' })
export class NgvzYTickDirective<S extends PlotScale> {
  /** Only used to infer the type of the ticks. */
  readonly ngvzYTickOf = input.required<HasYScale<S>>();
  readonly template = inject<TemplateRef<TickContext<TickValue<S>>>>(TemplateRef);

  static ngTemplateContextGuard<S extends PlotScale>(
    _directive: NgvzYTickDirective<S>,
    _context: unknown,
  ): _context is TickContext<TickValue<S>> {
    return true;
  }
}
