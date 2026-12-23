import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { scaleBand, scaleLinear, scaleLog, scaleTime, scaleUtc } from 'd3-scale';
import { NgvzXTickDirective, NgvzYTickDirective } from '../core/chart/slots';
import { PlotScale } from '../core/scale';
import { PlotComponent } from '../plot/plot.component';
import { AxisComponent, AxisPosition } from './axis.component';

// The plotting area is 640 by 400, because jsdom has no layout.
@Component({
  imports: [AxisComponent, NgvzXTickDirective, NgvzYTickDirective, PlotComponent],
  template: `
    <svg ngvzPlot #plot="ngvzPlot" [xScale]="scale()" [yScale]="scale()">
      <g class="plain" [ngvzAxis]="position()"></g>
      <g class="custom" ngvzAxis="bottom">
        <ng-container *ngvzXTick="let tick of plot">{{ tick }}%</ng-container>
      </g>
      <g class="custom-y" ngvzAxis="left">
        <ng-container *ngvzYTick="let tick of plot; let label = label">{{ label }}!</ng-container>
      </g>
      <g class="counted" ngvzAxis="bottom" [tickCount]="2"></g>
    </svg>
  `,
})
class Host {
  readonly scale = signal<PlotScale | null>(scaleLinear().domain([0, 0.4]));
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
    host.scale.set(scaleBand().domain(['a', 'b']));
    fixture.detectChanges();
    expect(all('.plain .tick').map((e) => e.getAttribute('transform'))).toEqual([
      'translate(160, 0)',
      'translate(480, 0)',
    ]);
  });

  it('formats the ticks of a time scale, in the time zone of the scale', () => {
    const { fixture, host, all } = setup();
    const labels = () => all('.plain .tick').map((e) => e.textContent!.trim());
    const expected = ['2025', 'February', 'March', 'April'];

    host.scale.set(scaleUtc().domain([Date.UTC(2025, 0), Date.UTC(2026, 0)]));
    fixture.detectChanges();
    expect(labels()).toEqual(expect.arrayContaining(expected));

    host.scale.set(scaleTime().domain([new Date(2025, 0), new Date(2026, 0)]));
    fixture.detectChanges();
    expect(labels()).toEqual(expect.arrayContaining(expected));
  });

  it('passes dates to custom ticks', () => {
    const { fixture, host, all } = setup();
    const scale = scaleUtc().domain([Date.UTC(2020, 0), Date.UTC(2025, 0)]);
    host.scale.set(scale);
    fixture.detectChanges();
    expect(all('.custom .tick')[0].textContent!.trim()).toBe(`${scale.ticks(8)[0]}%`);
  });

  it('keeps the elements of dates that are still shown', () => {
    const { fixture, host, all } = setup();
    const domain = [Date.UTC(2020, 0), Date.UTC(2025, 0)];
    host.scale.set(scaleUtc().domain(domain));
    fixture.detectChanges();
    const before = all('.plain .tick');

    host.scale.set(scaleUtc().domain([domain[0], domain[1] + 1000]));
    fixture.detectChanges();
    expect(all('.plain .tick')).toEqual(before);
  });

  it('draws about as many ticks as asked for', () => {
    const { fixture, host, all } = setup();
    expect(all('.counted .tick')).toHaveLength(3);

    host.scale.set(scaleUtc().domain([Date.UTC(2020, 0), Date.UTC(2024, 0)]));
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
    const { all } = setup();
    expect(all('.custom .tick')[0].textContent!.trim()).toBe('0%');
    expect(all('.custom-y .tick')[0].textContent!.trim()).toBe('0.00!');
  });

  it('is on its side of the plot', () => {
    const { fixture, host, all } = setup();
    const transform = () => all('.plain')[0].getAttribute('transform');
    expect(transform()).toBe('translate(0, 400)');
    host.position.set('right');
    fixture.detectChanges();
    expect(transform()).toBe('translate(640, 0)');
    host.position.set('left');
    fixture.detectChanges();
    expect(transform()).toBeNull();
  });

  it('leaves out categories whose labels would overlap', () => {
    const { fixture, host, all } = setup();
    const names = Array.from({ length: 100 }, (_, i) => `name ${i}`);
    host.scale.set(scaleBand().domain(names));
    fixture.detectChanges();
    const shown = all('.plain .tick').map((e) => e.textContent!.trim());
    expect(shown.length).toBeLessThan(15);
    expect(shown.slice(0, 2)).toEqual(['name 0', 'name 9']);
  });

  it('supports other continuous scales, and none at all', () => {
    const { fixture, host, all } = setup();
    host.scale.set(scaleLog().domain([1, 1000]));
    fixture.detectChanges();
    expect(all('.plain .tick').length).toBeGreaterThan(3);
    host.scale.set(null);
    fixture.detectChanges();
    expect(all('.tick, path[d]')).toEqual([]);
  });
});
