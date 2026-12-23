import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { scaleBand, scaleLinear } from 'd3-scale';
import { AxisComponent, AxisPosition, AxisScale, NgvzTickDirective } from './axis.component';

@Component({
  imports: [AxisComponent, NgvzTickDirective],
  template: `
    <svg>
      <g class="plain" ngvz-axis [scale]="scale()" [position]="position()"></g>
      <g class="custom" ngvz-axis [scale]="scale()" position="left">
        <ng-container *ngvzTick="let tick">{{ tick }}%</ng-container>
      </g>
    </svg>
  `,
})
class Host {
  readonly scale = signal<AxisScale>(scaleLinear().domain([0, 0.4]).range([0, 100]));
  readonly position = signal<AxisPosition>('bottom');
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const element: HTMLElement = fixture.nativeElement;
  const all = (selector: string) => Array.from(element.querySelectorAll(selector));
  return { fixture, host: fixture.componentInstance, all };
}

describe('AxisComponent', () => {
  it('formats the ticks of a linear scale', () => {
    const labels = setup()
      .all('.plain .tick')
      .map((e) => e.textContent!.trim());
    expect(labels).toContain('0.30');
  });

  it('centers the ticks of a band scale', () => {
    const { fixture, host, all } = setup();
    host.scale.set(scaleBand().domain(['a', 'b']).range([0, 100]));
    fixture.detectChanges();
    expect(all('.plain .tick').map((e) => e.getAttribute('transform'))).toEqual([
      'translate(25, 0)',
      'translate(75, 0)',
    ]);
  });

  it.each<[AxisPosition, string, string]>([
    ['bottom', 'y', '9'],
    ['top', 'y', '-9'],
    ['left', 'x', '-9'],
    ['right', 'x', '9'],
  ])('puts the labels of a %s axis outside of the chart', (position, attribute, value) => {
    const { fixture, host, all } = setup();
    host.position.set(position);
    fixture.detectChanges();
    expect(all('.plain text')[0].getAttribute(attribute)).toBe(value);
  });

  it('renders custom ticks', () => {
    expect(setup().all('.custom .tick')[0].textContent!.trim()).toBe('0%');
  });
});
