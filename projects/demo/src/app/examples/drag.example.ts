import { DecimalPipe } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { sum } from 'd3-array';
import { scaleLinear, scalePoint } from 'd3-scale';
import { curveMonotoneX } from 'd3-shape';
import { AxisComponent, NgvzLineDirective, PlotComponent } from 'ngvz';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const monthly = (visitors: number[]) => visitors.map((y, i) => ({ x: months[i], y }));

/** Visitors that a museum plans for, next to those of last year. */
@Component({
  selector: 'app-drag-example',
  imports: [AxisComponent, DecimalPipe, NgvzLineDirective, PlotComponent],
  template: `
    <p>
      Plan: <strong>{{ total() | number }}</strong> visitors, {{ change() | number: '1.0-0' }}%
      {{ change() < 0 ? 'below' : 'above' }} last year
    </p>

    <svg ngvzPlot #plot="ngvzPlot" [xScale]="months" [yScale]="visitors">
      <g ngvzAxis="left" class="no-domain" [tickSize]="-plot.width()"></g>
      <g ngvzAxis="bottom"></g>
      <path class="before" [ngvzLine]="lastYear" [curve]="curve" />
      <path [ngvzLine]="plan()" [curve]="curve" />
      @for (month of plan(); track month.x) {
        <circle
          #handle
          r="8"
          tabindex="0"
          role="slider"
          aria-valuemin="0"
          [attr.aria-valuemax]="max"
          [attr.aria-valuenow]="month.y"
          [attr.aria-label]="month.x"
          [attr.cx]="plot.x(month.x)"
          [attr.cy]="plot.y(month.y)"
          (pointerdown)="handle.setPointerCapture($event.pointerId)"
          (pointermove)="
            handle.hasPointerCapture($event.pointerId) && set(month.x, plot.valueAt($event).y ?? 0)
          "
          (keydown.arrowUp)="set(month.x, month.y + 50); $event.preventDefault()"
          (keydown.arrowDown)="set(month.x, month.y - 50); $event.preventDefault()"
        />
      }
    </svg>
  `,
  styles: `
    p {
      margin: 0;
    }

    svg {
      aspect-ratio: 5 / 2;
      min-height: 14rem;
      --accent-line: light-dark(#257de0, #6aa4ea);
    }

    path {
      fill: none;
      stroke: var(--accent-line);
      stroke-width: 3;
    }

    .before {
      stroke: currentColor;
      stroke-width: 1.5;
      stroke-dasharray: 4;
      stroke-opacity: 0.5;
    }

    circle {
      fill: var(--accent-line);
      stroke: var(--ngvz-background, Canvas);
      stroke-width: 2;
      cursor: ns-resize;
      touch-action: none;
    }

    circle:hover,
    circle:focus-visible {
      outline: none;
      stroke: currentColor;
    }
  `,
})
export class DragExample {
  readonly curve = curveMonotoneX;

  readonly max = 1500;
  readonly months = scalePoint().domain(months).padding(0.3);
  readonly visitors = scaleLinear().domain([0, this.max]);

  readonly lastYear = monthly([420, 460, 580, 700, 820, 960, 1120, 1080, 840, 690, 520, 610]);
  readonly plan = signal(monthly([450, 500, 650, 760, 900, 1050, 1300, 1240, 930, 760, 560, 700]));
  readonly total = computed(() => sum(this.plan(), ({ y }) => y));
  readonly change = computed(() => (this.total() / sum(this.lastYear, ({ y }) => y) - 1) * 100);

  set(x: string, visitors: number): void {
    const y = Math.round(Math.min(Math.max(visitors, 0), this.max) / 10) * 10;
    this.plan.update((plan) => plan.map((month) => (month.x === x ? { x, y } : month)));
  }
}
