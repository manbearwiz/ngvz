import { Component, signal } from '@angular/core';
import { ColorPipe, OrdinalColorScale } from 'ngvz';

/** Progress towards the goals of a day, in percent. */
@Component({
  selector: 'app-activity-rings-example',
  imports: [ColorPipe],
  providers: [OrdinalColorScale],
  template: `
    <svg viewBox="-60 -60 120 120" role="img" aria-label="Activity of today">
      @for (goal of goals; track goal.name) {
        <g [style.stroke]="goal.name | ngvzColor">
          <circle class="track" [attr.r]="52 - 13 * $index" />
          <!-- With a length of 100, the dashes are percentages. -->
          <circle
            pathLength="100"
            [attr.r]="52 - 13 * $index"
            [style.stroke-dasharray]="goal.percent() + ' 100'"
          />
        </g>
      }
    </svg>

    <div>
      @for (goal of goals; track goal.name) {
        <label [style.border-color]="goal.name | ngvzColor">
          {{ goal.name }} <strong>{{ goal.percent() }}%</strong>
          <input
            #slider
            type="range"
            [value]="goal.percent()"
            (input)="goal.percent.set(slider.valueAsNumber)"
          />
        </label>
      }
    </div>
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 1rem 3rem;
    }

    svg {
      display: block;
      width: clamp(8rem, 35vw, 17rem);
      margin: auto 0;
    }

    circle {
      fill: none;
      stroke-width: 11;
      stroke-linecap: round;
      rotate: -90deg;
      transition: stroke-dasharray 0.4s;
    }

    .track {
      stroke-opacity: 0.2;
    }

    label {
      display: block;
      margin-block: 0.75rem;
      padding-left: 0.75rem;
      border-left: 4px solid;
    }

    input {
      display: block;
      width: 12rem;
    }
  `,
})
export class ActivityRingsExample {
  readonly goals = [
    { name: 'Move', percent: signal(82) },
    { name: 'Exercise', percent: signal(64) },
    { name: 'Stand', percent: signal(91) },
  ];
}
