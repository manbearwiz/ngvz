import { NgTemplateOutlet } from '@angular/common';
import { Component, ElementRef, afterNextRender, computed, inject, input } from '@angular/core';
import { NgvzChart } from './chart';

/** Distance to the pointer. */
const OFFSET = 12;

/** Renders the tooltip slot of a chart next to the pointer. */
@Component({
  selector: 'ngvz-tooltip',
  imports: [NgTemplateOutlet],
  template: `
    @if (chart().tooltipSlot(); as slot) {
      @if (chart().hover(); as hover) {
        <ng-container
          [ngTemplateOutlet]="slot.template"
          [ngTemplateOutletContext]="{ $implicit: hover.mark() }"
        />
      }
    }
  `,
  styleUrl: './tooltip.component.scss',
  host: {
    role: 'tooltip',
    // The top layer, where no ancestor of the chart can clip the tooltip.
    popover: 'manual',
    '[style.left.px]': 'position()?.x',
    '[style.top.px]': 'position()?.y',
    '[style.translate]': 'position()?.translate',
  },
})
export class TooltipComponent<M> {
  readonly chart = input.required<NgvzChart<M>>();

  /** Points to the center of the viewport, to stay inside of it. */
  protected readonly position = computed(() => {
    const hover = this.chart().hover();
    if (!hover) {
      return null;
    }
    const toLeft = hover.x > window.innerWidth / 2;
    const toTop = hover.y > window.innerHeight / 2;
    return {
      x: hover.x + (toLeft ? -OFFSET : OFFSET),
      y: hover.y + (toTop ? -OFFSET : OFFSET),
      translate: `${toLeft ? '-100%' : '0'} ${toTop ? '-100%' : '0'}`,
    };
  });

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    // Browsers without popovers still show the element, just not in the top layer.
    afterNextRender({ write: () => element.showPopover?.() });
  }
}
