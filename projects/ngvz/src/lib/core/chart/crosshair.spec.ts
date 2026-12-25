import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AreaComponent } from '../../area/area.component';
import { LineComponent } from '../../line/line.component';
import { Domain } from '../scale';
import { NgvzCrosshairDirective, NgvzLabelDirective, NgvzTooltipDirective } from './slots';

interface Month {
  x: number | Date;
  values: Map<string, number | null>;
  /** The template below only compiles if the slot knows the type of the data. */
  note: string;
}

const at = (x: number | Date, a: number | null, b: number, note = ''): Month => ({
  x,
  values: new Map([
    ['a', a],
    ['b', b],
  ]),
  note,
});

@Component({
  imports: [
    AreaComponent,
    LineComponent,
    NgvzCrosshairDirective,
    NgvzLabelDirective,
    NgvzTooltipDirective,
  ],
  template: `
    <ngvz-line
      #line
      [data]="data()"
      [xDomain]="xDomain()"
      [yDomain]="yDomain()"
      [utc]="utc()"
      [crosshair]="crosshair()"
    >
      <ng-container *ngvzLabel="let mark of line">{{ mark.series }}</ng-container>
      <p *ngvzTooltip="let mark of line">{{ mark.series }}</p>
      @if (custom()) {
        <p *ngvzCrosshair="let at of line">
          {{ at.datum.note }}
          @for (point of at.points; track point.series) {
            {{ point.series }}={{ point.value.toFixed(1) }}
          }
        </p>
      }
    </ngvz-line>
    <ngvz-area [data]="data()" [yDomain]="yDomain()" stacked crosshair />
  `,
})
class Host {
  // Not in the order of x.
  readonly data = signal([at(10, 8, 2, 'last'), at(0, 0, 4, 'first'), at(4, null, 6, 'gap')]);
  readonly xDomain = signal<Domain | null>(null);
  readonly yDomain = signal<Domain | null>(null);
  readonly utc = signal(false);
  readonly crosshair = signal(true);
  readonly custom = signal(false);
}

function setup() {
  document.documentElement.style.setProperty('--ngvz-padding', '0px');
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(100);
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(80);
  // jsdom has no geometry. The plots are at the origin of the page.
  vi.stubGlobal(
    'DOMPoint',
    class {
      constructor(
        private readonly x: number,
        private readonly y: number,
      ) {}
      matrixTransform = () => ({ x: this.x, y: this.y });
    },
  );
  Object.assign(SVGElement.prototype, { getScreenCTM: () => null });

  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const chart = (name: string) => {
    const element = (fixture.nativeElement as HTMLElement).querySelector(`ngvz-${name}`)!;
    const send = (type: string, target: Element, clientX = 0) => {
      target.dispatchEvent(new MouseEvent(type, { clientX, bubbles: true }));
      fixture.detectChanges();
    };
    const all = (selector: string) => Array.from(element.querySelectorAll(selector));
    return {
      all,
      point: (x: number) => send('pointermove', element.querySelector('svg')!, x),
      leave: () => send('pointerleave', element.querySelector('svg')!),
      enter: (selector: string) =>
        send('mouseenter', element.querySelector(selector)!.parentElement!),
      dots: () => all('.crosshair circle').map((e) => Math.round(Number(e.getAttribute('cy')))),
      text: () =>
        all('ngvz-tooltip :is(strong, li, p)').map((e) =>
          e.textContent!.trim().replace(/\s+/g, ' '),
        ),
    };
  };
  return { fixture, host: fixture.componentInstance, line: chart('line'), area: chart('area') };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  delete (SVGElement.prototype as Partial<SVGGraphicsElement>).getScreenCTM;
});

describe('crosshair', () => {
  it('shows every series at the closest position, while the pointer is over the chart', () => {
    const { line } = setup();
    expect(line.all('.crosshair, ngvz-tooltip')).toEqual([]);
    line.point(90);
    expect(line.all('.crosshair')[0].getAttribute('transform')).toBe('translate(100, 0)');
    expect(line.dots()).toEqual([0, 60]);
    expect(line.text()).toEqual(['10', 'a 8', 'b 2']);
    line.point(10);
    expect(line.text()).toEqual(['0', 'a 0', 'b 4']);
    line.leave();
    expect(line.all('.crosshair, ngvz-tooltip')).toEqual([]);
  });

  it('leaves out series with a gap', () => {
    const { line } = setup();
    line.point(45);
    expect(line.text()).toEqual(['4', 'b 6']);
  });

  it('is at the top of stacked areas, in the order of the legend', () => {
    const { area } = setup();
    area.point(100);
    expect(area.text()).toEqual(['10', 'b 2', 'a 8']);
    expect(area.dots()).toEqual([0, 16]);
  });

  it('stays inside of the given domains, like the labels of lines', () => {
    const { fixture, host, line, area } = setup();
    const labels = () => line.all('.end').map((e) => e.getAttribute('x'));
    expect(labels()).toEqual(['100', '100']);

    host.xDomain.set([0, 8]);
    fixture.detectChanges();
    expect(labels()).toEqual(['0', '50']);
    // The datum at 10 is closer.
    line.point(100);
    expect(line.text()).toEqual(['4', 'b 6']);
    expect(line.dots()).toEqual([20]);

    host.yDomain.set([0, 5]);
    fixture.detectChanges();
    expect(labels()).toEqual(['0', '0']);
    expect(line.text()).toEqual(['4', 'b 6']);
    expect(line.dots()).toEqual([]);
    area.point(40);
    expect(area.dots()).toEqual([0]);
  });

  it('replaces the text about a single series', () => {
    const { fixture, host, line } = setup();
    line.enter('.line');
    expect(line.text()).toEqual([]);
    host.crosshair.set(false);
    fixture.detectChanges();
    line.point(90);
    expect(line.all('.crosshair')).toEqual([]);
    expect(line.text()).toEqual(['a']);
  });

  it('shows a template, also without the input', () => {
    const { fixture, host, line } = setup();
    host.crosshair.set(false);
    host.custom.set(true);
    fixture.detectChanges();
    line.point(90);
    expect(line.all('.crosshair')).toHaveLength(1);
    expect(line.text()).toEqual(['last a=8.0 b=2.0']);
  });

  it('costs nothing while it is off', () => {
    const { fixture, host, line } = setup();
    const move = (clientX: number) => {
      line.all('svg')[0].dispatchEvent(new MouseEvent('pointermove', { clientX }));
      return fixture.isStable();
    };
    expect(move(90)).toBe(false);
    host.crosshair.set(false);
    fixture.detectChanges();
    expect(move(10)).toBe(true);
  });

  it('has the time of a date only if there is one', () => {
    const { fixture, host, line } = setup();
    host.utc.set(true);
    const start = Date.UTC(2026, 0, 31);
    const show = (hour: number) => {
      host.data.set([at(new Date(start), 1, 2), at(new Date(start + hour * 36e5), 1, 2)]);
      fixture.detectChanges();
      line.point(0);
      // Some versions of ICU have a narrow space in there.
      return line.text()[0];
    };
    expect(show(24)).toBe('Jan 31, 2026');
    expect(show(3)).toBe('Jan 31, 2026, 12:00 AM');
  });

  it('follows new data below a pointer that stands still', () => {
    const { fixture, host, line } = setup();
    line.point(90);
    host.data.update(([last, ...rest]) => [{ ...last, values: new Map([['a', 5]]) }, ...rest]);
    fixture.detectChanges();
    expect(line.text()).toEqual(['10', 'a 5']);
  });
});
