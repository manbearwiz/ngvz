import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { scaleBand, scaleLinear, scaleTime, scaleUtc } from 'd3-scale';
import { AxisComponent, AxisPosition, AxisScale, NgvzTickDirective } from './axis.component';

@Component({
  imports: [AxisComponent, NgvzTickDirective],
  template: `
    <svg>
      <g class="plain" ngvz-axis [scale]="scale()" [position]="position()"></g>
      <g class="custom" ngvz-axis [scale]="scale()" position="left">
        <ng-container *ngvzTick="let tick">{{ tick }}%</ng-container>
      </g>
      <g class="formatted" ngvz-axis [scale]="scale()" [tickFormat]="format" position="left"></g>
      <g class="counted" ngvz-axis [scale]="scale()" [tickCount]="2" position="bottom"></g>
    </svg>
  `,
})
class Host {
  readonly scale = signal<AxisScale>(scaleLinear().domain([0, 0.4]).range([0, 100]));
  readonly position = signal<AxisPosition>('bottom');
  readonly format = (value: number) => `#${value}`;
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

  it('formats the ticks of a time scale, in the time zone of the scale', () => {
    const { fixture, host, all } = setup();
    const labels = () => all('.plain .tick').map((e) => e.textContent!.trim());
    const expected = ['2025', 'February', 'March', 'April'];

    host.scale.set(scaleUtc([Date.UTC(2025, 0), Date.UTC(2026, 0)], [0, 100]));
    fixture.detectChanges();
    expect(labels()).toEqual(expect.arrayContaining(expected));

    host.scale.set(scaleTime([new Date(2025, 0), new Date(2026, 0)], [0, 100]));
    fixture.detectChanges();
    expect(labels()).toEqual(expect.arrayContaining(expected));
  });

  it('passes dates to custom ticks', () => {
    const { fixture, host, all } = setup();
    const scale = scaleUtc([Date.UTC(2020, 0), Date.UTC(2025, 0)], [0, 100]);
    host.scale.set(scale);
    fixture.detectChanges();
    expect(all('.custom .tick')[0].textContent!.trim()).toBe(`${scale.ticks()[0]}%`);
  });

  it('formats numbers like asked to, but not dates', () => {
    const { fixture, host, all } = setup();
    const label = () => all('.formatted .tick')[0].textContent!.trim();
    expect(label()).toBe('#0');

    host.scale.set(scaleUtc([Date.UTC(2020, 0), Date.UTC(2025, 0)], [0, 100]));
    fixture.detectChanges();
    expect(label()).toBe('2020');
  });

  it('keeps the elements of dates that are still shown', () => {
    const { fixture, host, all } = setup();
    const domain = [Date.UTC(2020, 0), Date.UTC(2025, 0)];
    host.scale.set(scaleUtc(domain, [0, 100]));
    fixture.detectChanges();
    const before = all('.plain .tick');

    host.scale.set(scaleUtc(domain, [0, 200]));
    fixture.detectChanges();
    expect(all('.plain .tick')).toEqual(before);
  });

  it('draws about as many ticks as asked for', () => {
    const { fixture, host, all } = setup();
    expect(all('.counted .tick')).toHaveLength(3);

    host.scale.set(scaleUtc([Date.UTC(2020, 0), Date.UTC(2024, 0)], [0, 100]));
    fixture.detectChanges();
    expect(all('.counted .tick')).toHaveLength(3);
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
