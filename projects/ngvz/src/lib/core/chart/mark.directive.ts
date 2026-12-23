import { DestroyRef, Directive, computed, inject, input } from '@angular/core';
import { NgvzChart } from './chart';

/** Reports clicks on and hovering of a mark to its chart, and names it for screen readers. */
@Directive({
  selector: '[ngvzChartMark]',
  // No focus events: Chrome makes SVG elements that listen to them focusable.
  host: {
    '[attr.role]': "title() ? 'img' : null",
    '[attr.aria-label]': 'title()',
    '(click)': 'chart.markClick.emit(ngvzChartMark())',
    '(mouseenter)': 'enter()',
    '(mouseleave)': 'leave()',
  },
})
export class ChartMarkDirective<M> {
  readonly ngvzChartMark = input.required<M>();
  protected readonly chart = inject<NgvzChart<M>>(NgvzChart);
  protected readonly title = computed(() => this.chart.title(this.ngvzChartMark()));

  constructor() {
    // Elements that are removed from under the pointer don't get a mouseleave event.
    inject(DestroyRef).onDestroy(() => this.leave());
  }

  protected enter(): void {
    this.chart.hovered.set(this.ngvzChartMark);
    this.chart.markHover.emit(this.ngvzChartMark());
  }

  protected leave(): void {
    if (this.chart.hovered() === this.ngvzChartMark) {
      this.chart.hovered.set(null);
      this.chart.markHover.emit(null);
    }
  }
}
