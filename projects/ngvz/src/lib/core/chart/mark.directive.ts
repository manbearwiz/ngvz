import { Directive, ElementRef, OnDestroy, inject, input } from '@angular/core';
import { NgvzChart } from './chart';

/** Tells the chart which mark an element is, and names it for screen readers. */
@Directive({
  selector: '[ngvzChartMark]',
  host: {
    '[attr.role]': "chart.title ? 'img' : null",
    '[attr.aria-label]': 'chart.title?.(ngvzChartMark())',
  },
})
export class ChartMarkDirective<M> implements OnDestroy {
  readonly ngvzChartMark = input.required<M>();
  protected readonly chart = inject<NgvzChart<M>>(NgvzChart);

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
