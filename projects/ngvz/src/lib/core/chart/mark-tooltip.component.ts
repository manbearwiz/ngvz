import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, TemplateRef, inject, input } from '@angular/core';
import { TooltipComponent } from '../../tooltip/tooltip.component';
import { NgvzChart } from './chart';
import type { MarkContext } from './slots';

/**
 * The tooltip of the mark under the pointer.
 *
 * A component of its own, because Angular checks all marks again when the template of the chart
 * reads what is hovered.
 */
@Component({
  selector: 'ngvz-mark-tooltip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, TooltipComponent],
  template: `
    @if (template(); as template) {
      @if (chart.hovered(); as mark) {
        <ngvz-tooltip>
          <ng-container
            [ngTemplateOutlet]="template"
            [ngTemplateOutletContext]="{ $implicit: mark() }"
          />
        </ngvz-tooltip>
      }
    }
  `,
  // Or else it would take up space next to the plot.
  styles: ':host { display: contents; }',
})
export class MarkTooltipComponent<M> {
  readonly template = input<TemplateRef<MarkContext<M>>>();
  protected readonly chart = inject<NgvzChart<M>>(NgvzChart);
}
