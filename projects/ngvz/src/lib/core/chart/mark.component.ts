import { NgTemplateOutlet } from '@angular/common';
import { Component, DestroyRef, computed, inject, input } from '@angular/core';
import { NgvzChart } from './chart';

/**
 * Wraps a mark: swaps its default shape for the mark slot, and reports clicks and hovering.
 *
 * A label inside of a block, like `@if`, needs an `<ng-container ngProjectAs="text">` around the
 * block. Angular 21 takes it for a part of the shape otherwise.
 */
@Component({
  // An attribute, because an unknown element inside an SVG would not render.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: '[ngvz-mark]',
  imports: [NgTemplateOutlet],
  template: `
    @if (chart().markSlot(); as slot) {
      <ng-container
        [ngTemplateOutlet]="slot.template"
        [ngTemplateOutletContext]="{ $implicit: mark() }"
      />
      @if (!chart().tooltipSlot() && title(); as title) {
        <svg:title>{{ title }}</svg:title>
      }
    } @else {
      <ng-content />
    }
    <ng-content select="text" />
  `,
  // No focus events: Chrome makes SVG elements that listen to them focusable.
  host: {
    '(click)': 'chart().markClick.emit(mark())',
    '(mouseenter)': 'enter($event.clientX, $event.clientY)',
    '(mousemove)': 'move($event.clientX, $event.clientY)',
    '(mouseleave)': 'leave()',
  },
})
export class MarkComponent<M> {
  readonly mark = input.required<M>({ alias: 'ngvz-mark' });
  readonly chart = input.required<NgvzChart<M>>();

  protected readonly title = computed(() => this.chart().title(this.mark()));

  constructor() {
    // Elements that are removed from under the pointer don't get a mouseleave event.
    inject(DestroyRef).onDestroy(() => this.leave());
  }

  protected enter(x: number, y: number): void {
    this.chart().hover.set({ mark: this.mark, x, y });
    this.chart().markHover.emit(this.mark());
  }

  protected move(x: number, y: number): void {
    // Nothing else depends on the position.
    if (this.chart().tooltipSlot()) {
      this.chart().hover.set({ mark: this.mark, x, y });
    }
  }

  protected leave(): void {
    if (this.chart().hover()?.mark === this.mark) {
      this.chart().hover.set(null);
      this.chart().markHover.emit(null);
    }
  }
}
