import { Directive, ElementRef, OnDestroy, computed, inject, input } from '@angular/core';
import { NgvzChart } from './chart';

/** Tells the chart which mark an element is, and names it for screen readers. */
@Directive({
  selector: '[ngvzChartMark]',
  host: {
    '[attr.role]': "title() ? 'img' : null",
    '[attr.aria-label]': 'title()',
  },
})
export class ChartMarkDirective<M> implements OnDestroy {
  readonly ngvzChartMark = input.required<M>();
  protected readonly chart = inject<NgvzChart<M>>(NgvzChart);
  // Computed, because Angular checks all marks again when the pointer moves to another one.
  protected readonly title = computed(() => this.chart.title?.(this.ngvzChartMark()));

  constructor() {
    this.chart.elements.set(
      inject<ElementRef<Element>>(ElementRef).nativeElement,
      this.ngvzChartMark,
    );
  }

  ngOnDestroy(): void {
    if (this.chart.hovered() === this.ngvzChartMark) {
      this.chart.hover(null);
    }
  }
}
