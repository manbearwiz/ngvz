import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  LOCALE_ID,
  TemplateRef,
  computed,
  inject,
  input,
} from '@angular/core';
import { TooltipComponent } from '../../tooltip/tooltip.component';
import type { Crosshair } from './series-chart';
import type { MarkContext } from './slots';

/** The text at the crosshair of a line or area chart, next to the pointer. */
@Component({
  selector: 'ngvz-crosshair',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, TooltipComponent],
  template: `
    <ngvz-tooltip>
      @if (template(); as template) {
        <ng-container
          [ngTemplateOutlet]="template"
          [ngTemplateOutletContext]="{ $implicit: at() }"
        />
      } @else {
        <strong>{{ title() }}</strong>
        <ul>
          @for (point of at().points; track point.series) {
            <li>
              <span class="swatch" [style.background]="point.color"></span>
              {{ point.series }}
              <span class="value">{{ format(point.value) }}</span>
            </li>
          }
        </ul>
      }
    </ngvz-tooltip>
  `,
  styleUrl: './crosshair.component.scss',
})
export class CrosshairComponent {
  readonly at = input.required<Crosshair>();
  /** Shown instead of the default text. */
  readonly template = input<TemplateRef<MarkContext<Crosshair>>>();
  readonly utc = input(false);
  /** Whether dates have a time of day. */
  readonly times = input(false);

  private readonly locale = inject(LOCALE_ID);

  protected readonly title = computed(() => {
    const { x } = this.at().datum;
    return x instanceof Date
      ? x.toLocaleString(this.locale, {
          dateStyle: 'medium',
          timeStyle: this.times() ? 'short' : undefined,
          timeZone: this.utc() ? 'UTC' : undefined,
        })
      : // Without separators, because it could be a year.
        `${x}`;
  });

  protected format(value: number): string {
    // Without the noise of a sum of fractions.
    return value.toLocaleString(this.locale, { maximumSignificantDigits: 12 });
  }
}
