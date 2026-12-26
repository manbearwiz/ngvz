import { Component, Signal, Type, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ScaleBand, ScaleLinear, ScaleTime } from 'd3-scale';
import { AreaComponent } from './area/area.component';
import { BarComponent } from './bar/bar.component';
import { ColorPipe } from './core/color/color';
import {
  NgvzLabelDirective,
  NgvzMarkDirective,
  NgvzTooltipDirective,
  NgvzXTickDirective,
  NgvzYTickDirective,
} from './core/chart/slots';
import { TickValue } from './core/scale';
import { Bar, TreeNode } from './core/types';
import { GroupedBarComponent } from './grouped-bar/grouped-bar.component';
import { BubbleComponent } from './bubble/bubble.component';
import { ChordComponent } from './chord/chord.component';
import { ForceDirectedComponent } from './force-directed/force-directed.component';
import { HistogramComponent } from './histogram/histogram.component';
import { LineComponent } from './line/line.component';
import { PieComponent, PieSlice } from './pie/pie.component';
import { RadarComponent } from './radar/radar.component';
import { RadialTreeComponent } from './radial-tree/radial-tree.component';
import { ScatterComponent } from './scatter/scatter.component';
import { StackedBarComponent } from './stacked-bar/stacked-bar.component';
import { SunburstComponent } from './sunburst/sunburst.component';
import { TreemapComponent } from './treemap/treemap.component';

/** The slots of the charts that aren't covered in detail below. */
@Component({
  imports: [
    AreaComponent,
    BarComponent,
    BubbleComponent,
    ChordComponent,
    ForceDirectedComponent,
    HistogramComponent,
    LineComponent,
    NgvzLabelDirective,
    NgvzMarkDirective,
    NgvzTooltipDirective,
    NgvzXTickDirective,
    NgvzYTickDirective,
    RadarComponent,
    RadialTreeComponent,
    ScatterComponent,
    StackedBarComponent,
    SunburstComponent,
    TreemapComponent,
  ],
  template: `
    <ngvz-area #area [data]="months" utc (markClick)="clicked($event)">
      <svg:path *ngvzMark="let mark of area" class="custom" [attr.d]="mark.path" />
      <ng-container *ngvzLabel="let mark of area">{{ mark.points[0].datum.note }}</ng-container>
      <p *ngvzTooltip="let mark of area">{{ mark.series }}</p>
      <ng-container *ngvzXTick="let date of area; let label = label"
        >{{ date.valueOf() }}|{{ label }}</ng-container
      >
      <ng-container *ngvzYTick="let value of area">{{ value.toFixed(3) }}</ng-container>
    </ngvz-area>
    <ngvz-bar #bar [data]="items" (markClick)="clicked($event)">
      <svg:rect *ngvzMark="let mark of bar" class="custom" [attr.width]="mark.width" />
      <ng-container *ngvzLabel="let mark of bar">{{ mark.datum.note }}</ng-container>
      <p *ngvzTooltip="let mark of bar">{{ mark.datum.note }}</p>
      <ng-container *ngvzXTick="let id of bar">id {{ id }}</ng-container>
      <ng-container *ngvzYTick="let value of bar">{{ value }} kg</ng-container>
    </ngvz-bar>
    <ngvz-bubble #bubble [nodes]="items" (markClick)="clicked($event)">
      <svg:circle *ngvzMark="let mark of bubble" class="custom" [attr.r]="mark.r" />
      <ng-container *ngvzLabel="let mark of bubble">{{ mark.datum.note }}</ng-container>
      <p *ngvzTooltip="let mark of bubble">{{ mark.datum.note }}</p>
    </ngvz-bubble>
    <ngvz-chord #chord [data]="flows" (markClick)="clicked($event)">
      <svg:path *ngvzMark="let mark of chord" class="custom" [attr.d]="mark.path" />
      <ng-container *ngvzLabel="let mark of chord">{{ mark.value }}</ng-container>
      <p *ngvzTooltip="let mark of chord">{{ mark.type }}</p>
    </ngvz-chord>
    <ngvz-force-directed
      #force
      [nodes]="items"
      [links]="[]"
      [animate]="false"
      (markClick)="clicked($event)"
    >
      <svg:circle *ngvzMark="let mark of force" class="custom" />
      <ng-container *ngvzLabel="let mark of force">{{ mark.datum.note }}</ng-container>
      <p *ngvzTooltip="let mark of force">{{ mark.datum.note }}</p>
    </ngvz-force-directed>
    <ngvz-histogram #histogram [data]="[1, 1, 2]" [bins]="2" (markClick)="clicked($event)">
      <svg:rect *ngvzMark="let mark of histogram" class="custom" [attr.width]="mark.width" />
      <ng-container *ngvzLabel="let mark of histogram">{{ mark.values.length }}</ng-container>
      <p *ngvzTooltip="let mark of histogram">{{ mark.range[0].toFixed(1) }}</p>
      <ng-container *ngvzXTick="let value of histogram">{{ value.toFixed(3) }}</ng-container>
    </ngvz-histogram>
    <ngvz-line #line [data]="months" utc (markClick)="clicked($event)">
      <svg:path *ngvzMark="let mark of line" class="custom" [attr.d]="mark.path" />
      <ng-container *ngvzLabel="let mark of line">{{ mark.points[0].datum.note }}</ng-container>
      <p *ngvzTooltip="let mark of line">{{ mark.series }}</p>
      <ng-container *ngvzXTick="let date of line; let label = label"
        >{{ date.valueOf() }}|{{ label }}</ng-container
      >
      <ng-container *ngvzYTick="let value of line">{{ value.toFixed(3) }}</ng-container>
    </ngvz-line>
    <ngvz-radar #radar [data]="bars" (markClick)="clicked($event)">
      <svg:path *ngvzMark="let mark of radar" class="custom" [attr.d]="mark.path" />
      <ng-container *ngvzLabel="let mark of radar">{{ mark.points[0].value }}</ng-container>
      <p *ngvzTooltip="let mark of radar">{{ mark.series }}</p>
      <ng-container *ngvzXTick="let name of radar">{{ name.toUpperCase() }}</ng-container>
      <ng-container *ngvzYTick="let value of radar; let label = label"
        >{{ value.toFixed(3) }}|{{ label }}</ng-container
      >
    </ngvz-radar>
    <ngvz-radial-tree #radial [data]="items" (markClick)="clicked($event)">
      <svg:circle *ngvzMark="let mark of radial" class="custom" />
      <ng-container *ngvzLabel="let mark of radial">{{ mark.datum.note }}</ng-container>
      <p *ngvzTooltip="let mark of radial">{{ mark.label }}</p>
    </ngvz-radial-tree>
    <ngvz-scatter #scatter [data]="items" (markClick)="clicked($event)">
      <svg:circle *ngvzMark="let mark of scatter" class="custom" />
      <ng-container *ngvzLabel="let mark of scatter">{{ mark.datum.note }}</ng-container>
      <p *ngvzTooltip="let mark of scatter">{{ mark.datum.note }}</p>
      <ng-container *ngvzXTick="let value of scatter">{{ value.toFixed(3) }}</ng-container>
      <ng-container *ngvzYTick="let value of scatter">{{ value.toFixed(3) }}</ng-container>
    </ngvz-scatter>
    <ngvz-stacked-bar #stacked [data]="bars" (markClick)="clicked($event)">
      <svg:rect *ngvzMark="let mark of stacked" class="custom" [attr.width]="mark.width" />
      <ng-container *ngvzLabel="let mark of stacked">{{ mark.value }}</ng-container>
      <p *ngvzTooltip="let mark of stacked">{{ mark.series }}</p>
      <ng-container *ngvzXTick="let name of stacked">{{ name.toUpperCase() }}</ng-container>
      <ng-container *ngvzYTick="let value of stacked">{{ value.toFixed(3) }}</ng-container>
    </ngvz-stacked-bar>
    <ngvz-sunburst #sunburst [data]="tree" (markClick)="clicked($event)">
      <svg:path *ngvzMark="let mark of sunburst" class="custom" [attr.d]="mark.path" />
      <ng-container *ngvzLabel="let mark of sunburst">{{ mark.datum.name }}</ng-container>
      <p *ngvzTooltip="let mark of sunburst">{{ mark.value }}</p>
    </ngvz-sunburst>
    <ngvz-treemap #treemap [nodes]="tree" (markClick)="clicked($event)">
      <svg:rect *ngvzMark="let mark of treemap" class="custom" [attr.width]="mark.width" />
      <ng-container *ngvzLabel="let mark of treemap">{{ mark.datum.name }}</ng-container>
      <p *ngvzTooltip="let mark of treemap">{{ mark.value }}</p>
    </ngvz-treemap>
  `,
})
class AllHost {
  readonly items = [
    { id: 'a', value: 1, group: 'g', x: 0, y: 1, note: 'one' },
    { id: 'a.b', value: 2, group: 'g', x: 1, y: 0, note: 'two' },
  ];
  readonly flows = [
    [1, 2],
    [3, 4],
  ];
  readonly bars = [{ name: 'one', values: new Map([['a', 2]]) }];
  readonly months = [
    { x: new Date(0), note: 'one', values: new Map([['a', 1]]) },
    {
      x: new Date(1000),
      note: 'two',
      values: new Map([
        ['a', 2],
        ['b', 4],
      ]),
    },
  ];
  readonly tree: TreeNode = { name: 'root', children: [{ name: 'leaf', size: 3 }] };
  readonly clicked = vi.fn();
}

interface Fruit {
  id: string;
  value: number;
  /** Not part of PieDatum: the templates below only compile if slots know the type of the data. */
  note: string;
}

const fruits: Fruit[] = [
  { id: 'apple', value: 1, note: 'crisp' },
  { id: 'pear', value: 3, note: 'soft' },
];

@Component({
  imports: [ColorPipe, NgvzLabelDirective, NgvzMarkDirective, NgvzTooltipDirective, PieComponent],
  template: `
    <ngvz-pie
      #pie
      [data]="data()"
      (markClick)="clicked.set($event)"
      (markHover)="hovered.set($event)"
    >
      @if (customMark()) {
        <svg:g *ngvzMark="let slice of pie" class="custom">
          <path
            [attr.d]="slice.path"
            [style.fill]="slice.color"
            [style.opacity]="hovered() === slice ? 1 : 0.5"
          ></path>
          <circle r="1" [style.fill]="slice.datum.id | ngvzColor"></circle>
        </svg:g>
      }
      @if (customLabel()) {
        <ng-container *ngvzLabel="let slice of pie">
          {{ slice.datum.note.toUpperCase() }}
          <svg:tspan>{{ slice.share.toFixed(2) }}</svg:tspan>
        </ng-container>
      }
      @if (customTooltip()) {
        <div *ngvzTooltip="let slice of pie">
          <b>{{ slice.datum.note }} {{ slice.datum.value }}</b>
          <ngvz-pie #nested class="nested" [data]="fruits">
            <ng-container *ngvzLabel="let inner of nested"
              >nested {{ inner.datum.note }}</ng-container
            >
          </ngvz-pie>
        </div>
      }
    </ngvz-pie>
  `,
})
class PieHost {
  readonly fruits = fruits;
  readonly data = signal(fruits);
  readonly customMark = signal(false);
  readonly customLabel = signal(false);
  readonly customTooltip = signal(false);
  readonly clicked = signal<PieSlice<Fruit> | null>(null);
  readonly hovered = signal<PieSlice<Fruit> | null>(null);
}

@Component({
  imports: [
    GroupedBarComponent,
    NgvzLabelDirective,
    NgvzMarkDirective,
    NgvzXTickDirective,
    NgvzYTickDirective,
  ],
  template: `
    <ngvz-grouped-bar #bars [data]="data" (markClick)="clicked.set($event)">
      <svg:line *ngvzMark="let bar of bars" [attr.y2]="bar.height"></svg:line>
      <ng-container *ngvzLabel="let bar of bars">{{ bar.datum.code }}{{ bar.value }}</ng-container>
      <ng-container *ngvzXTick="let name of bars">{{ name.toUpperCase() }}</ng-container>
      <ng-container *ngvzYTick="let value of bars; let label = label"
        >{{ value.toFixed(1) }}|{{ label }}</ng-container
      >
    </ngvz-grouped-bar>
  `,
})
class BarHost {
  readonly data = [
    { name: 'one', code: '#', values: new Map([['a', 2000]]) },
    { name: 'two', code: '$', values: new Map([['a', 1000]]) },
  ];
  readonly clicked = signal<Bar | null>(null);
}

/** Gives plots a size, which jsdom doesn't. */
function resize(width: number, height: number) {
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(width);
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(height);
}

beforeEach(() => {
  document.documentElement.style.setProperty('--ngvz-padding', '0px');
  resize(400, 300);
});
afterEach(() => vi.restoreAllMocks());

function setup() {
  const fixture = TestBed.createComponent(PieHost);
  const element: HTMLElement = fixture.nativeElement;
  fixture.detectChanges();
  const all = (selector: string) => Array.from(element.querySelectorAll<SVGElement>(selector));
  return {
    fixture,
    host: fixture.componentInstance,
    all,
    text: (selector: string) =>
      all(selector).map((e) => e.textContent!.trim().replace(/\s+/g, ' ')),
    fire: (target: Element, event: Event) => {
      target.dispatchEvent(event);
      fixture.detectChanges();
    },
  };
}

const enter = () => new MouseEvent('mouseover', { bubbles: true });
const point = (clientX: number, clientY: number) =>
  document.dispatchEvent(new MouseEvent('pointermove', { clientX, clientY }));
const leave = () => new MouseEvent('mouseleave');

describe('slots', () => {
  it('leave the defaults alone when there are none', () => {
    const { all, text } = setup();
    expect(all('.custom, ngvz-tooltip')).toEqual([]);
    expect(text('text')).toEqual(['apple', 'pear']);
    expect(text('title')).toEqual(['apple 1', 'pear 3']);
  });

  it('replace the shapes, but keep the labels and titles', () => {
    const { fixture, host, all, text } = setup();
    host.customMark.set(true);
    fixture.detectChanges();
    expect(all('path')).toHaveLength(2);
    expect(all('.custom path')).toHaveLength(2);
    expect(all('.custom *').every((e) => e.namespaceURI === 'http://www.w3.org/2000/svg')).toBe(
      true,
    );
    expect(text('text')).toEqual(['apple', 'pear']);
    expect(text('title')).toEqual(['apple 1', 'pear 3']);

    host.customMark.set(false);
    fixture.detectChanges();
    expect(all('path')).toHaveLength(2);
    expect(all('.custom')).toEqual([]);
  });

  it('share the colors of the chart', () => {
    const { fixture, host, all } = setup();
    host.customMark.set(true);
    fixture.detectChanges();
    const fills = all('.custom path').map((e) => e.style.fill);
    expect(new Set(fills).size).toBe(2);
    expect(all('.custom circle').map((e) => e.style.fill)).toEqual(fills);
  });

  it('fill the labels', () => {
    const { fixture, host, text } = setup();
    host.customLabel.set(true);
    fixture.detectChanges();
    expect(text('text')).toEqual(['CRISP 0.25', 'SOFT 0.75']);
  });

  it('replace the axis ticks of a chart, and add labels to bars', () => {
    const fixture = TestBed.createComponent(BarHost);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    const text = (selector: string) =>
      Array.from(element.querySelectorAll(selector), (e) => e.textContent!.trim());
    expect(text('.tick')).toEqual(expect.arrayContaining(['ONE', 'TWO', '0.0|0', '2000.0|2,000']));
    expect(text('.value')).toEqual(['#2000', '$1000']);
    expect(element.querySelectorAll('line[y2="300"]')).toHaveLength(1);

    element
      .querySelector('line[y2="300"]')!
      .dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(fixture.componentInstance.clicked()).toMatchObject({ series: 'a', value: 2000 });
  });
});

describe('every other chart', () => {
  it.each([
    ['area', ['one', 'two', '1000|:01', '2.000'], 2, 'a'],
    ['bar', ['one', 'two', 'id a', '2 kg'], 2, 'one'],
    ['bubble', ['one', 'two'], 2, 'one'],
    // Two arcs with a label, and three ribbons without.
    ['chord', ['3', '7'], 5, 'arc'],
    ['force-directed', ['one', 'two'], 2, 'one'],
    ['histogram', ['2', '1', '1.000'], 2, '1.0'],
    ['line', ['one', 'two', '1000|:01', '2.000'], 2, 'a'],
    ['radar', ['2', 'ONE', '2.000|2'], 1, 'a'],
    ['radial-tree', ['one', 'two'], 2, 'a'],
    ['scatter', ['one', 'two', '0.200'], 2, 'one'],
    ['stacked-bar', ['2', 'ONE', '2.000'], 1, 'a'],
    ['sunburst', ['root', 'leaf'], 2, '3'],
    ['treemap', ['leaf'], 1, '3'],
  ])('%s has slots and events', (name, labels, marks, tooltip) => {
    const fixture = TestBed.createComponent(AllHost);
    fixture.detectChanges();
    const chart = (fixture.nativeElement as HTMLElement).querySelector(`ngvz-${name}`)!;
    const text = Array.from(chart.querySelectorAll('text'), (e) => e.textContent!.trim());
    expect(text).toEqual(expect.arrayContaining(labels));
    expect(chart.querySelector('title, [clip-path]')).toBeNull();
    const custom = chart.querySelectorAll('.custom');
    expect(custom).toHaveLength(marks);

    custom[0].dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(fixture.componentInstance.clicked).toHaveBeenCalledOnce();

    custom[0].dispatchEvent(enter());
    fixture.detectChanges();
    expect(chart.querySelector('ngvz-tooltip')!.textContent!.trim()).toBe(tooltip);
  });
});

describe('marks of a series', () => {
  function marks<M>(chart: Type<{ marks: Signal<readonly M[]> }>, inputs = {}) {
    const fixture = TestBed.createComponent(chart);
    const data = [
      { x: 2, values: new Map([['a', 4]]) },
      { x: 0, values: new Map([['a', 2]]) },
      { x: 1, values: new Map([['b', null]]) },
    ];
    Object.entries({ data, ...inputs }).forEach(([name, value]) =>
      fixture.componentRef.setInput(name, value),
    );
    resize(200, 100);
    fixture.detectChanges();
    return fixture.componentInstance.marks();
  }

  it('have the points of a line from left to right, without the gaps', () => {
    const [a, b] = marks(LineComponent);
    const points = [
      { value: 2, x: 0, y: 100 },
      { value: 4, x: 200, y: 0 },
    ];
    expect(a).toMatchObject({ series: 'a', points, dots: points });
    expect(b).toMatchObject({ series: 'b', path: null, points: [], dots: [] });
  });

  it('have the extent of an area, and the middle of its thickest part', () => {
    const [a, b] = marks(AreaComponent, { stacked: true });
    expect(a).toMatchObject({
      points: [
        { value: 2, x: 0, y0: 100, y1: 50 },
        { value: 4, x: 200, y0: 100, y1: 0 },
      ],
      centroid: [200, 50],
    });
    expect(b).toMatchObject({ path: null, points: [], centroid: null });
  });
});

describe('labels of negative bars', () => {
  @Component({
    imports: [BarComponent, NgvzLabelDirective],
    template: `
      <ngvz-bar #bars [data]="data" [horizontal]="horizontal()">
        <ng-container *ngvzLabel="let bar of bars">{{ bar.value }}</ng-container>
      </ngvz-bar>
    `,
  })
  class NegativeHost {
    readonly data = [
      { id: 'a', value: -3 },
      { id: 'b', value: 1 },
    ];
    readonly horizontal = signal(false);
  }

  it('are across the zero line, away from the names', () => {
    const fixture = TestBed.createComponent(NegativeHost);
    const label = (name: string) => {
      fixture.detectChanges();
      const [mark] = (fixture.nativeElement as HTMLElement).querySelectorAll('g[role="img"]');
      return Number(mark.querySelector('text')!.getAttribute(name));
    };
    expect(label('y')).toBe(-4);
    fixture.componentInstance.horizontal.set(true);
    // The bar is three quarters of the width.
    expect(label('x')).toBeCloseTo(304);
  });
});

describe('labels of areas', () => {
  it('are on top of all areas, and point away from the edges', () => {
    const fixture = TestBed.createComponent(AllHost);
    fixture.detectChanges();
    const area = (fixture.nativeElement as HTMLElement).querySelector('ngvz-area')!;
    const labels = Array.from(area.querySelectorAll<SVGElement>('.value'));
    // Both areas are the thickest at the right edge.
    expect(labels.map((e) => e.style.textAnchor)).toEqual(['end', 'end']);
    const last = Array.from(area.querySelectorAll('.custom')).at(-1)!;
    expect(last.compareDocumentPosition(labels[0])).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });
});

describe('ticks', () => {
  it('have the type of their scale', () => {
    expectTypeOf<TickValue<ScaleBand<string>>>().toEqualTypeOf<string>();
    expectTypeOf<TickValue<ScaleLinear<number, number>>>().toEqualTypeOf<number>();
    expectTypeOf<TickValue<ScaleTime<number, number>>>().toEqualTypeOf<Date>();
  });
});

describe('outputs', () => {
  it('report the clicked mark', () => {
    const { host, all, fire } = setup();
    fire(all('path')[1], new MouseEvent('click', { bubbles: true }));
    expect(host.clicked()?.datum.note).toBe('soft');
  });

  it('report the hovered mark, and null after leaving it', () => {
    const { fixture, host, all, fire } = setup();
    host.customMark.set(true);
    fixture.detectChanges();
    const mark = all('.custom')[0].parentElement!;
    fire(mark, enter());
    expect(host.hovered()?.datum.id).toBe('apple');
    expect(all('.custom path').map((e) => e.style.opacity)).toEqual(['1', '0.5']);
    // The plot next to the mark.
    fire(all('svg')[0], enter());
    expect(host.hovered()).toBeNull();
  });

  it('report null when the hovered mark disappears', () => {
    const { fixture, host, all, fire } = setup();
    host.customMark.set(true);
    fixture.detectChanges();
    fire(all('.custom')[0].parentElement!, enter());
    host.data.set([fruits[1]]);
    fixture.detectChanges();
    expect(host.hovered()).toBeNull();
  });

  it('do not emit after the chart is gone', () => {
    const { fixture, all, fire } = setup();
    fire(all('path')[0].parentElement!, enter());
    expect(() => fixture.destroy()).not.toThrow();
  });
});

describe('tooltip', () => {
  function withTooltip() {
    const result = setup();
    result.host.customTooltip.set(true);
    result.fixture.detectChanges();
    return result;
  }

  it('replaces the title, and follows the pointer', () => {
    const { all, text, fire } = withTooltip();
    expect(all('title, ngvz-tooltip')).toEqual([]);

    const mark = all('path')[0].parentElement!;
    point(10, 20);
    fire(mark, enter());
    expect(text('ngvz-tooltip b')).toEqual(['crisp 1']);
    expect(all('ngvz-tooltip')[0].style.left).toBe('22px');

    point(30, 20);
    expect(all('ngvz-tooltip')[0].style.left).toBe('42px');

    fire(all('ngvz-pie')[0], leave());
    expect(all('ngvz-tooltip')).toEqual([]);
  });

  // Listeners to markHover do, because Angular checks a component again when it has an output event.
  it('does not check the marks again', () => {
    const fixture = TestBed.createComponent(AllHost);
    fixture.detectChanges();
    const chart = (fixture.nativeElement as HTMLElement).querySelector('ngvz-scatter')!;
    const title = vi.spyOn(ScatterComponent.prototype, 'title');
    chart.querySelector('.custom')!.dispatchEvent(enter());
    fixture.detectChanges();
    expect(chart.querySelector('ngvz-tooltip')).not.toBeNull();
    expect(title).not.toHaveBeenCalled();
  });

  it('follows the data', () => {
    const { fixture, host, all, text, fire } = withTooltip();
    fire(all('path')[0].parentElement!, enter());
    host.data.set([{ ...fruits[0], value: 7 }, fruits[1]]);
    fixture.detectChanges();
    expect(text('ngvz-tooltip b')).toEqual(['crisp 7']);
  });

  it('does not listen to focus, which would make marks focusable in Chrome', () => {
    const listen = vi.spyOn(SVGElement.prototype, 'addEventListener');
    withTooltip();
    const types = listen.mock.calls.map(([type]) => type);
    expect(types).toContain('pointermove');
    expect(types.filter((type) => type.startsWith('focus'))).toEqual([]);
  });

  it('keeps the slots of a nested chart apart', () => {
    const { all, text, fire } = withTooltip();
    fire(all('path')[0].parentElement!, enter());
    expect(text('.nested text')).toEqual(['nested crisp', 'nested soft']);
    expect(text('text')).toEqual(expect.arrayContaining(['apple', 'pear']));
  });
});
