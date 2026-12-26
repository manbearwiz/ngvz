import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ColorPipe } from '../core/color/color';

/**
 * Lists keys with the color that `ngvzColor` gives them. It is a regular HTML list, so put it
 * anywhere and lay it out with CSS.
 */
@Component({
  selector: 'ngvz-legend',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ColorPipe],
  template: `
    <ul>
      @for (key of keys(); track key) {
        <li><span class="swatch" [style.background]="key | ngvzColor"></span>{{ key }}</li>
      }
    </ul>
  `,
  styleUrl: './legend.component.scss',
})
export class LegendComponent {
  readonly keys = input.required<readonly (string | number)[]>();
}
