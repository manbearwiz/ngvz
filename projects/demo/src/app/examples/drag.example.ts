import { DecimalPipe } from '@angular/common';
import { Component, computed, signal, viewChild } from '@angular/core';
import { sum } from 'd3-array';
import { scaleLinear, scalePoint } from 'd3-scale';
import { curveMonotoneX, line } from 'd3-shape';
import { AxisComponent, PlotComponent } from 'ngvz';

/** Visitors that a museum plans for, next to those of last year. */
@Component({
  selector: 'app-drag-example',
  imports: [AxisComponent, DecimalPipe, PlotComponent],
  template: `
    <p>
      Plan: <strong>{{ total() | number }}</strong> visitors, {{ change() | number: '1.0-0' }}%
      {{ change() < 0 ? 'below' : 'above' }} last year
    </p>

    <svg ngvzPlot #plot="ngvzPlot" [xScale]="months" [yScale]="visitors">
      <g ngvzAxis="left" class="no-domain" [tickSize]="-plot.width()"></g>
      <g ngvzAxis="bottom"></g>
      <path class="before" [attr.d]="path(lastYear)" />
      <path [attr.d]="path(plan())" />
      @for (value of plan(); track $index) {
        <circle
          #handle
          r="8"
          tabindex="0"
          role="slider"
          aria-valuemin="0"
          [attr.aria-valuemax]="max"
          [attr.aria-valuenow]="value"
          [attr.aria-label]="months.domain()[$index]"
          [attr.cx]="plot.x(months.domain()[$index])"
          [attr.cy]="plot.y(value)"
          (pointerdown)="handle.setPointerCapture($event.pointerId)"
          (pointermove)="drag($event, $index)"
          (keydown.arrowUp)="set($index, value + 50); $event.preventDefault()"
          (keydown.arrowDown)="set($index, value - 50); $event.preventDefault()"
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
  private readonly plot = viewChild.required(PlotComponent);

  readonly max = 1500;
  readonly months = scalePoint()
    .domain(['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'])
    .padding(0.3);
  readonly visitors = scaleLinear().domain([0, this.max]);

  readonly lastYear = [420, 460, 580, 700, 820, 960, 1120, 1080, 840, 690, 520, 610];
  readonly plan = signal([450, 500, 650, 760, 900, 1050, 1300, 1240, 930, 760, 560, 700]);
  readonly total = computed(() => sum(this.plan()));
  readonly change = computed(() => (this.total() / sum(this.lastYear) - 1) * 100);

  path(values: number[]): string | null {
    const plot = this.plot();
    return line<number>()
      .x((_, i) => plot.x(this.months.domain()[i]))
      .y((value) => plot.y(value))
      .curve(curveMonotoneX)(values);
  }

  drag(event: PointerEvent, month: number): void {
    const handle = event.target as SVGCircleElement;
    if (handle.hasPointerCapture(event.pointerId)) {
      // From the screen to the coordinates of the plot.
      const { y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(
        handle.getScreenCTM()?.inverse(),
      );
      this.set(month, this.max * (1 - y / this.plot().height()));
    }
  }

  set(month: number, value: number): void {
    const visitors = Math.round(Math.min(Math.max(value, 0), this.max) / 10) * 10;
    this.plan.update((plan) => plan.map((old, i) => (i === month ? visitors : old)));
  }
}
