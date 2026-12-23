import { Component, computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { scaleBand, scaleLinear, scalePoint, scaleUtc } from 'd3-scale';
import { AxisComponent } from '../axis/axis.component';
import { ColorPipe, OrdinalColorScale } from '../core/color/color';
import { PlotScale } from '../core/scale';
import { LegendComponent } from '../legend/legend.component';
import { LineComponent } from '../line/line.component';
import { TooltipComponent } from '../tooltip/tooltip.component';
import { PlotComponent } from './plot.component';

interface Player {
  name: string;
  team: string;
  points: number;
}

@Component({
  imports: [AxisComponent, ColorPipe, LegendComponent, PlotComponent, TooltipComponent],
  providers: [OrdinalColorScale],
  template: `
    <ngvz-legend [keys]="['Red', 'Blue']" />
    <svg ngvzPlot #plot="ngvzPlot" [xScale]="points()" [yScale]="names()">
      <g ngvzAxis="left"></g>
      @for (player of players(); track player.name) {
        <rect
          [attr.y]="plot.y(player.name)"
          [attr.width]="plot.x(player.points)"
          [attr.height]="plot.bandHeight()"
          [style.fill]="player.team | ngvzColor"
          (mouseenter)="hovered.set(player)"
          (mouseleave)="hovered.set(null)"
        />
      }
    </svg>
    @if (hovered(); as player) {
      <ngvz-tooltip>{{ player.name }}</ngvz-tooltip>
    }
  `,
})
class Bars {
  readonly players = signal<Player[]>([
    { name: 'Mia', team: 'Red', points: 5 },
    { name: 'Noah', team: 'Blue', points: 10 },
  ]);
  readonly points = computed(() =>
    scaleLinear().domain([0, Math.max(...this.players().map((p) => p.points))]),
  );
  readonly names = computed(() => scaleBand().domain(this.players().map((p) => p.name)));
  readonly hovered = signal<Player | null>(null);
}

function setup() {
  const fixture = TestBed.createComponent(Bars);
  fixture.detectChanges();
  const element: HTMLElement = fixture.nativeElement;
  const all = (selector: string) => Array.from(element.querySelectorAll<HTMLElement>(selector));
  const attributes = (selector: string, name: string) =>
    all(selector).map((e) => e.getAttribute(name));
  return { fixture, host: fixture.componentInstance, all, attributes };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('PlotComponent', () => {
  it('has a size before it is measured, such as on the server', () => {
    const { attributes } = setup();
    expect(attributes('svg', 'viewBox')).toEqual(['0 0 640 400']);
    expect(attributes('rect', 'width')).toEqual(['320', '640']);
  });

  it('places categories from top to bottom', () => {
    const { attributes } = setup();
    expect(attributes('rect', 'y')).toEqual(['0', '200']);
    expect(attributes('rect', 'height')).toEqual(['200', '200']);
  });

  it('is as large as its content box, from the first time that it is drawn', () => {
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(230);
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(120);
    vi.spyOn(window, 'getComputedStyle').mockReturnValue({
      paddingLeft: '20px',
      paddingRight: '10px',
      paddingTop: '5px',
      paddingBottom: '15px',
    } as CSSStyleDeclaration);
    const { attributes } = setup();
    expect(attributes('svg', 'viewBox')).toEqual(['0 0 200 100']);
    expect(attributes('rect', 'width')).toEqual(['100', '200']);
  });

  it('follows its size, unless it is hidden, until it is destroyed', () => {
    let notify!: (entries: { contentRect: { width: number; height: number } }[]) => void;
    const disconnect = vi.fn();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        disconnect = disconnect;
        constructor(callback: typeof notify) {
          notify = callback;
        }
      },
    );
    const { fixture, attributes } = setup();
    notify([{ contentRect: { width: 300, height: 100 } }]);
    fixture.detectChanges();
    expect(attributes('rect', 'width')).toEqual(['150', '300']);

    notify([{ contentRect: { width: 0, height: 0 } }]);
    fixture.detectChanges();
    expect(attributes('svg', 'viewBox')).toEqual(['0 0 300 100']);

    fixture.destroy();
    expect(disconnect).toHaveBeenCalledOnce();
  });

  it('does not change the scales that it is given', () => {
    const scale = scaleUtc().domain([0, 10]);
    const plot = TestBed.createComponent(PlotComponent<typeof scale>);
    plot.componentRef.setInput('xScale', scale);
    expect(plot.componentInstance.x(new Date(5))).toBe(320);
    expect(plot.componentInstance.x(10)).toBe(640);
    expect(scale.range()).toEqual([0, 1]);
  });

  describe('values', () => {
    /** A plot that is 100 pixels from the left and top, at half of its size. */
    function create<X extends PlotScale, Y extends PlotScale>(xScale: X | null, yScale: Y | null) {
      // jsdom has no geometry.
      vi.stubGlobal(
        'DOMPoint',
        class {
          constructor(
            private readonly x: number,
            private readonly y: number,
          ) {}
          matrixTransform = (toPlot: (value: number) => number) => ({
            x: toPlot(this.x),
            y: toPlot(this.y),
          });
        },
      );
      const plot = TestBed.createComponent(PlotComponent<X, Y>);
      plot.nativeElement.getScreenCTM = () => ({ inverse: () => (v: number) => (v - 100) * 2 });
      plot.componentRef.setInput('xScale', xScale);
      plot.componentRef.setInput('yScale', yScale);
      return plot;
    }

    function values<X extends PlotScale, Y extends PlotScale>(xScale: X | null, yScale: Y | null) {
      const plot = create(xScale, yScale);
      return (clientX: number, clientY: number) =>
        plot.componentInstance.valueAt(new MouseEvent('pointermove', { clientX, clientY }));
    }

    it('are the opposite of the positions', () => {
      const at = values(scaleUtc().domain([0, 640]), scaleLinear().domain([0, 40]));
      expect(at(110, 150)).toEqual({ x: new Date(20), y: 30 });
    });

    it('stay in the domain', () => {
      const at = values(scaleLinear().domain([5, 10]), scaleLinear().domain([0, 40]));
      expect(at(0, 0)).toEqual({ x: 5, y: 40 });
      expect(at(999, 999)).toEqual({ x: 10, y: 0 });
    });

    it('are the closest categories', () => {
      const at = values(
        scaleBand().domain(['a', 'b']).padding(0.5),
        scalePoint().domain(['c', 'd']),
      );
      expect(at(0, 100)).toEqual({ x: 'a', y: 'c' });
      expect(at(259, 199)).toEqual({ x: 'a', y: 'c' });
      expect(at(261, 201)).toEqual({ x: 'b', y: 'd' });
    });

    it('are undefined without a scale or categories', () => {
      expect(values(null, scaleBand())(110, 150)).toEqual({ x: undefined, y: undefined });
      expect(create(null, null).componentInstance.x(undefined)).toBeNaN();
    });

    it('follow the pointer, for as long as it is over the plot', () => {
      const plot = create(scaleLinear().domain([0, 640]), scaleLinear().domain([0, 40]));
      const { pointer } = plot.componentInstance;
      const send = (type: string, clientX = 0) =>
        plot.nativeElement.dispatchEvent(new MouseEvent(type, { clientX, clientY: 150 }));
      plot.detectChanges();
      expect(pointer()).toBeNull();

      send('pointermove', 110);
      expect(pointer()).toEqual({ x: 20, y: 30 });
      // Also when the scale changes below a pointer that stands still.
      plot.componentRef.setInput('xScale', scaleLinear().domain([0, 1280]));
      expect(pointer()).toEqual({ x: 40, y: 30 });

      send('pointerleave');
      expect(pointer()).toBeNull();
      send('pointerdown', 120);
      expect(pointer()).toEqual({ x: 80, y: 30 });
    });

    it('cause no change detection if nothing reads the pointer', async () => {
      const plot = create(scaleLinear(), scaleLinear());
      plot.autoDetectChanges();
      await plot.whenStable();
      plot.nativeElement.dispatchEvent(new MouseEvent('pointermove', { clientX: 110 }));
      expect(plot.isStable()).toBe(true);
    });
  });
});

describe('LegendComponent', () => {
  it('has the colors of the marks', () => {
    const { all } = setup();
    expect(all('li').map((e) => e.textContent)).toEqual(['Red', 'Blue']);
    expect(all('.swatch').map((e) => e.style.background)).toEqual(
      all('rect').map((e) => e.style.fill),
    );
  });
});

describe('TooltipComponent', () => {
  it('is next to the pointer from the start, and stays inside of the window', () => {
    const { fixture, all } = setup();
    const point = (clientX: number, clientY: number) =>
      document.dispatchEvent(new MouseEvent('pointermove', { clientX, clientY }));
    point(10, 20);
    all('rect')[1].dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();
    const [tooltip] = all('ngvz-tooltip');
    expect(tooltip.textContent).toBe('Noah');
    expect([tooltip.style.left, tooltip.style.top]).toEqual(['22px', '32px']);

    point(window.innerWidth - 10, 20);
    expect(tooltip.style.left).toBe(`${window.innerWidth - 22}px`);
    expect(tooltip.style.translate).toContain('-100%');

    all('rect')[1].dispatchEvent(new MouseEvent('mouseleave'));
    fixture.detectChanges();
    expect(all('ngvz-tooltip')).toEqual([]);
  });
});

@Component({
  imports: [LegendComponent, LineComponent],
  template: `
    <ngvz-line #chart [data]="data">
      @if (custom()) {
        <ng-container ngProjectAs="ngvz-legend">
          <ngvz-legend class="mine" [keys]="chart.legend()" />
        </ng-container>
      }
      <svg:line
        class="target"
        [attr.x2]="chart.width()"
        [attr.y1]="chart.y(5)"
        [attr.y2]="chart.y(5)"
      />
    </ngvz-line>
  `,
})
class Annotated {
  readonly data = [0, 1].map((x) => ({
    x,
    values: new Map([
      ['a', 10 * x],
      ['b', 10 - 10 * x],
    ]),
  }));
  readonly custom = signal(true);
}

describe('content of a chart', () => {
  it('is drawn in the plot, with its scales', () => {
    const fixture = TestBed.createComponent(Annotated);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    const target = element.querySelector('svg > .target')!;
    expect(target.namespaceURI).toBe('http://www.w3.org/2000/svg');
    expect(target.getAttribute('x2')).toBe('640');
    expect(target.getAttribute('y1')).toBe('200');
  });

  it('can replace the legend, in the same colors', () => {
    const fixture = TestBed.createComponent(Annotated);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelectorAll('ngvz-legend')).toHaveLength(1);
    const swatches = element.querySelectorAll<HTMLElement>('.mine .swatch');
    expect(Array.from(swatches, (e) => e.style.background)).toEqual(
      Array.from(element.querySelectorAll<SVGElement>('path.line'), (e) => e.style.stroke),
    );
  });
});
