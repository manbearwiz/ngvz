import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ScaleBand, scaleBand, scaleLinear, scaleUtc } from 'd3-scale';
import { curveStep } from 'd3-shape';
import { NgvzAreaDirective, NgvzLineDirective, PlotExtent, PlotPoint } from './path.directives';
import { PlotComponent } from './plot.component';

@Component({
  imports: [NgvzAreaDirective, NgvzLineDirective, PlotComponent],
  template: `
    <svg ngvzPlot [xScale]="x()" [yScale]="y">
      <path [ngvzLine]="points()" />
      <path [ngvzLine]="points()" [curve]="curve" />
      <path [ngvzArea]="extents()" />
    </svg>
  `,
})
class Paths {
  readonly x = signal<ReturnType<typeof scaleUtc<number, number>> | ScaleBand<string> | null>(
    scaleUtc<number, number>().domain([0, 64]),
  );
  readonly y = scaleLinear().domain([0, 40]);
  readonly curve = curveStep;
  readonly points = signal<PlotPoint[] | null>([
    { x: new Date(0), y: 0 },
    { x: 64, y: 40 },
  ]);
  readonly extents = signal<PlotExtent[] | null>([
    { x: 0, y0: 0, y1: 10 },
    { x: 64, y0: 10, y1: 40 },
  ]);
}

function setup(change: (host: Paths) => void = () => undefined) {
  const fixture = TestBed.createComponent(Paths);
  change(fixture.componentInstance);
  fixture.detectChanges();
  const paths: Element[] = Array.from(fixture.nativeElement.querySelectorAll('path'));
  return paths.map((path) => path.getAttribute('d'));
}

describe('lines and areas of a plot', () => {
  it('are on its scales', () => {
    expect(setup()).toEqual([
      'M0,400L640,0',
      'M0,400L320,400L320,0L640,0',
      'M0,300L640,0L640,300L0,400Z',
    ]);
  });

  it('go through the middle of categories', () => {
    const [line, , area] = setup((host) => {
      host.x.set(scaleBand().domain(['a', 'b']));
      host.points.set([
        { x: 'a', y: 0 },
        { x: 'b', y: 40 },
      ]);
      host.extents.set([
        { x: 'a', y0: 0, y1: 40 },
        { x: 'b', y0: 0, y1: 40 },
      ]);
    });
    expect(line).toBe('M160,400L480,0');
    expect(area).toBe('M160,0L480,0L480,400L160,400Z');
  });

  it.each([null, undefined, NaN])('have a gap where a value is %s', (missing) => {
    const [line, , area] = setup((host) => {
      host.points.set([0, 16, 32, 48, 64].map((x) => ({ x, y: x === 32 ? missing : 0 })));
      host.extents.set([0, 16, 32, 48, 64].map((x) => ({ x, y0: 0, y1: x === 32 ? missing : 40 })));
    });
    expect(line).toBe('M0,400L160,400M480,400L640,400');
    expect(area).toBe('M0,0L160,0L160,400L0,400ZM480,0L640,0L640,400L480,400Z');
  });

  it('are empty without data or a scale', () => {
    const without = setup((host) => {
      host.points.set(null);
      host.extents.set(null);
    });
    expect(without).toEqual([null, null, null]);
    expect(setup((host) => host.x.set(null))).toEqual([null, null, null]);
  });
});
