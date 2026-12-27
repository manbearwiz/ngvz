import { Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { curveLinear, curveMonotoneX, curveStep, symbolStar } from 'd3-shape';
import { AreaComponent } from './area/area.component';
import { BarComponent } from './bar/bar.component';
import { BubbleComponent } from './bubble/bubble.component';
import { ChordComponent } from './chord/chord.component';
import { ForceDirectedComponent } from './force-directed/force-directed.component';
import { GroupedBarComponent } from './grouped-bar/grouped-bar.component';
import { HistogramComponent } from './histogram/histogram.component';
import { LineComponent } from './line/line.component';
import { PieComponent } from './pie/pie.component';
import { RadarComponent } from './radar/radar.component';
import { RadialTreeComponent } from './radial-tree/radial-tree.component';
import { SCATTER_BATCH_THRESHOLD, ScatterComponent } from './scatter/scatter.component';
import { StackedBarComponent } from './stacked-bar/stacked-bar.component';
import { SunburstComponent } from './sunburst/sunburst.component';
import { TreemapComponent } from './treemap/treemap.component';
import { BarDatum, SeriesDatum, TreeNode } from './core/types';

function render<T>(type: Type<T>, inputs: Record<string, unknown>) {
  const fixture = TestBed.createComponent(type);
  const set = (values: Record<string, unknown>) => {
    Object.entries(values).forEach(([name, value]) => fixture.componentRef.setInput(name, value));
    fixture.detectChanges();
  };
  set(inputs);
  return { fixture, set, all: (selector: string) => all(fixture, selector) };
}

/** Gives plots a size, which jsdom doesn't. */
function resize(width: number, height: number) {
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockImplementation(function (this: Element) {
    // Anything in the plot by now is drawn twice. Charts wait with `@if (plot().ready())`.
    expect.soft(this.children).toHaveLength(0);
    return width;
  });
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(height);
}

beforeEach(() => {
  document.documentElement.style.setProperty('--ngvz-padding', '0px');
  resize(400, 300);
});
afterEach(() => vi.restoreAllMocks());

function all(fixture: ComponentFixture<unknown>, selector: string): SVGElement[] {
  return Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<SVGElement>(selector));
}

const text = (elements: Element[]) => elements.map((e) => e.textContent!.trim());
const attributes = (elements: Element[], name: string) => elements.map((e) => e.getAttribute(name));
/** Position of the marks that the elements belong to. */
const positions = (elements: Element[]) =>
  elements.map((e) =>
    /translate\((.+), (.+)\)/.exec(e.parentElement!.getAttribute('transform')!)!.slice(1),
  );
/** Position and size of the rectangles of marks, in whole pixels. */
const box = (e: Element) => {
  const [[x, y]] = positions([e]);
  return [x, y, e.getAttribute('width'), e.getAttribute('height')].map((n) =>
    Math.round(Number(n)),
  );
};
/** Top and height of the rectangles of marks, in whole pixels. */
const spans = (elements: Element[]) => elements.map(box).map(([, y, , height]) => [y, height]);
/** The shapes that clip the elements. */
const clips = (elements: Element[]) =>
  elements.map((e) => {
    const id = /^url\(#(.+)\)$/.exec(e.getAttribute('clip-path')!)![1];
    return e.closest('svg')!.querySelector(`[id="${id}"] > *`)!;
  });
const fills = (elements: SVGElement[]) => elements.map((e) => e.style.fill);
const swatches = (elements: SVGElement[]) => elements.map((e) => e.style.background);

const tree: TreeNode = {
  name: 'root',
  children: [
    {
      name: 'branch',
      children: [
        { name: 'LeafOne', size: 3 },
        { name: 'LeafTwo', size: 1 },
      ],
    },
    { name: 'LeafOne', size: 2 },
  ],
};

const bars: BarDatum[] = [
  {
    name: 'A',
    values: new Map([
      ['young', 10],
      ['old', 20],
    ]),
  },
  {
    name: 'B',
    values: new Map([
      ['young', 40],
      ['old', 30],
    ]),
  },
];

/** One bar or group of bars per row, from the values of each series. */
const rows = (...values: Record<string, number>[]): BarDatum[] =>
  values.map((row, i) => ({ name: 'AB'[i], values: new Map(Object.entries(row)) }));

/** One datum per position, from the values of each series. */
function series(
  xs: (number | Date)[],
  values: Record<string, (number | null | undefined)[]>,
): SeriesDatum[] {
  return xs.map((x, i) => ({
    x,
    values: new Map(Object.entries(values).map(([key, column]) => [key, column[i]])),
  }));
}

describe('without data', () => {
  it.each<[string, Type<unknown>, string[]]>([
    ['area', AreaComponent, ['data']],
    ['bar', BarComponent, ['data']],
    ['bubble', BubbleComponent, ['nodes']],
    ['chord', ChordComponent, ['data']],
    ['force-directed', ForceDirectedComponent, ['nodes', 'links']],
    ['grouped-bar', GroupedBarComponent, ['data']],
    ['histogram', HistogramComponent, ['data']],
    ['line', LineComponent, ['data']],
    ['pie', PieComponent, ['data']],
    ['radar', RadarComponent, ['data']],
    ['radial-tree', RadialTreeComponent, ['data']],
    ['scatter', ScatterComponent, ['data']],
    ['stacked-bar', StackedBarComponent, ['data']],
    ['sunburst', SunburstComponent, ['data']],
    ['treemap', TreemapComponent, ['nodes']],
  ])('%s renders no marks for null, as emitted by the async pipe', (_name, type, names) => {
    const { all } = render(type, Object.fromEntries(names.map((name) => [name, null])));
    expect(all('path[d], rect, circle, text, li')).toEqual([]);
  });
});

describe('BarComponent', () => {
  const data = [
    { id: 'A', value: 20 },
    { id: 'B', value: -10 },
  ];

  it('draws bars up from zero, and down for negative values', () => {
    const { all } = render(BarComponent, { data });
    // Two bars and three gaps of a fifth of a step, on a scale from -10 to 20.
    expect(all('rect').map(box)).toEqual([
      [36, 0, 145, 200],
      [218, 200, 145, 100],
    ]);
    expect(Number(all('.zero')[0].getAttribute('y1'))).toBeCloseTo(200);
    expect(text(all('title'))).toEqual(['A: 20', 'B: -10']);
    expect(text(all('.tick'))).toEqual(expect.arrayContaining(['A', 'B', '-10', '20']));
  });

  it('draws horizontal bars from top to bottom', () => {
    const { all } = render(BarComponent, { data, horizontal: true });
    expect(all('rect').map(box)).toEqual([
      [133, 27, 267, 109],
      [0, 164, 133, 109],
    ]);
    expect(text(all('.left'))).toEqual(['A', 'B']);
  });

  it('includes zero in the axis, also if there is nothing else', () => {
    const { all, set } = render(BarComponent, { data: [{ id: 'A', value: 0 }] });
    expect(all('rect').map(box)).toEqual([[67, 300, 267, 0]]);
    set({ data: [{ id: 'A', value: -5 }] });
    expect(all('rect').map(box)).toEqual([[67, 0, 267, 300]]);
  });

  it('has the given axis, also if horizontal, and stops the bars at its ends', () => {
    const { all, set } = render(BarComponent, { data, min: -5, max: 45 });
    expect(spans(all('rect'))).toEqual([
      [150, 120],
      [270, 30],
    ]);
    set({ horizontal: true });
    expect(all('rect').map((e) => [box(e)[0], box(e)[2]])).toEqual([
      [40, 160],
      [0, 40],
    ]);
    set({ horizontal: false, min: null, max: null });
    expect(spans(all('rect'))).toEqual([
      [0, 200],
      [200, 100],
    ]);
  });
});

describe('BubbleComponent', () => {
  it('draws a labelled circle per node, colored by group', () => {
    const { all } = render(BubbleComponent, {
      nodes: [
        { id: 'a', value: 1, group: 'x', label: 'TwoWords' },
        { id: 'b', value: 4, group: 'x' },
        { id: 'c', value: 1 },
      ],
    });
    const radii = attributes(all('circle:not(clipPath *)'), 'r').map(Number);
    expect(radii).toHaveLength(3);
    expect(radii[1] / radii[0]).toBeGreaterThan(1.5);
    expect(text(all('tspan'))).toEqual(['Two', 'Words', 'b', 'c']);
    const [a, b, c] = fills(all('circle:not(clipPath *)'));
    expect(a).toBe(b);
    expect(a).not.toBe(c);
    expect(attributes(clips(all('text')), 'r').map(Number)).toEqual(radii);
  });
});

it('keeps the arrangement of bubbles at any size', () => {
  const nodes = Array.from({ length: 60 }, (_, i) => ({ id: `${i}`, value: 1 + ((i * 7) % 13) }));
  const centers = (width: number, height: number) => {
    resize(width, height);
    const { all } = render(BubbleComponent, { nodes });
    const size = Math.min(width, height);
    return positions(all('circle:not(clipPath *)')).flatMap(([x, y]) => [
      (Number(x) - width / 2) / size,
      (Number(y) - height / 2) / size,
    ]);
  };
  const large = centers(900, 800);
  centers(150, 300).forEach((center, index) => expect(center).toBeCloseTo(large[index]));
});

describe('ChordComponent', () => {
  const data = [
    [1000, 5000],
    [3000, 2000],
  ];

  it('draws an arc per group and a ribbon per pair', () => {
    const { all } = render(ChordComponent, { data });
    expect(all('g > path')).toHaveLength(2 + 3);
    expect(all('path').every((e) => e.getAttribute('d')!.startsWith('M'))).toBe(true);
  });

  it('labels every fifth tick', () => {
    const { all } = render(ChordComponent, { data, tickStep: 1000 });
    expect(all('.tick')).toHaveLength(6 + 5);
    expect(text(all('.tick text'))).toEqual(['0k', '5k', '0k']);
  });

  it('labels fractions without an SI prefix', () => {
    const { all } = render(ChordComponent, {
      data: [
        [1, 0.5],
        [0, 0],
      ],
      tickStep: 0.1,
    });
    expect(text(all('.tick text'))).toEqual(['0', '0.5', '1']);
  });

  it('does not round labels', () => {
    const { all } = render(ChordComponent, { data, tickStep: 1100 });
    expect(text(all('.tick text'))).toEqual(['0k', '5.5k', '0k']);
  });

  it('keeps the number of ticks bounded for large values', () => {
    const { all } = render(ChordComponent, { data: data.map((row) => row.map((v) => v * 1e9)) });
    expect(all('.tick').length).toBeLessThan(250);
  });
});

describe('ForceDirectedComponent', () => {
  const nodes = [
    { id: 'a', group: 1 },
    { id: 'b', group: 1 },
    { id: 'c', group: 2 },
  ];
  const links = [{ source: 'a', target: 'b' }];

  it('lays out nodes and links without changing the inputs', () => {
    const { all } = render(ForceDirectedComponent, { nodes, links, animate: false });
    expect(all('circle')).toHaveLength(3);
    const [a, b] = positions(all('circle'));
    const [line] = all('line');
    expect(line.getAttribute('x1')).toBe(a[0]);
    expect(line.getAttribute('y2')).toBe(b[1]);
    expect(nodes[0]).toEqual({ id: 'a', group: 1 });
    expect(links[0]).toEqual({ source: 'a', target: 'b' });
  });

  it('moves the nodes while the simulation runs', async () => {
    const { fixture, all } = render(ForceDirectedComponent, { nodes, links });
    const before = positions(all('circle'));
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(positions(all('circle'))).not.toEqual(before);
    });
  });
});

describe('GroupedBarComponent', () => {
  it('draws the bars, axes and legend', () => {
    const { all } = render(GroupedBarComponent, { data: bars });
    const heights = attributes(all('rect'), 'height').map(Number);
    expect(heights).toEqual([75, 150, 300, 225]);
    expect(text(all('li'))).toEqual(['young', 'old']);
    expect(text(all('.tick'))).toEqual(expect.arrayContaining(['A', 'B', '0', '40']));
  });

  it('gives legend entries the color of their bars, also after new data', () => {
    const { all, set } = render(GroupedBarComponent, { data: bars });
    const check = () => {
      const [young, old] = fills(all('rect'));
      expect(young).not.toBe(old);
      expect(swatches(all('.swatch'))).toEqual([young, old]);
    };
    check();
    set({ data: [...bars].reverse() });
    check();
  });

  it('draws bars up from zero, and down for negative values', () => {
    const { all } = render(GroupedBarComponent, {
      data: rows({ a: 20, b: -10 }, { a: -5, b: 10 }),
    });
    // On a scale from -10 to 20.
    expect(spans(all('rect'))).toEqual([
      [0, 200],
      [200, 100],
      [200, 50],
      [100, 100],
    ]);
    expect(Number(all('.zero')[0].getAttribute('y1'))).toBeCloseTo(200);
    expect(text(all('.tick'))).toEqual(expect.arrayContaining(['-10', '20']));
  });

  it('includes zero in the axis, also if there is nothing else', () => {
    const { all, set } = render(GroupedBarComponent, { data: rows({ a: -5, b: -10 }) });
    expect(spans(all('rect'))).toEqual([
      [0, 150],
      [0, 300],
    ]);
    set({ data: rows({ a: 0, b: 0 }) });
    expect(spans(all('rect'))).toEqual([
      [300, 0],
      [300, 0],
    ]);
    // The axis is the baseline already.
    expect(all('.zero')).toEqual([]);
  });

  it('has the given axis with zero, and stops the bars at its ends', () => {
    const { all } = render(GroupedBarComponent, {
      data: rows({ a: 15, b: 45 }, { a: -10, b: 30 }),
      min: 10,
      max: 30,
    });
    expect(spans(all('rect'))).toEqual([
      [150, 150],
      [0, 300],
      [300, 0],
      [0, 300],
    ]);
  });
});

describe('RadarComponent', () => {
  const rounded = (path: string | null) =>
    path!.replace(/-?[\d.]+(e-\d+)?/g, (n) => `${Math.round(Number(n)) || 0}`);
  const data = ['Top', 'Right', 'Bottom', 'Left'].map((name, i) => ({
    name,
    values: new Map([
      ['a', 10 * (i + 1)],
      ['b', 20],
    ]),
  }));

  it('draws a shape per series, clockwise from the top', () => {
    const { all } = render(RadarComponent, { data });
    // The radius is half of the height.
    expect(all('.shape').map((e) => rounded(e.getAttribute('d')))).toEqual([
      'M0,-37L75,0L0,113L-150,0Z',
      'M0,-75L75,0L0,75L-75,0Z',
    ]);
    expect(all('circle')).toHaveLength(8);
    expect(text(all('.name'))).toEqual(['Top', 'Right', 'Bottom', 'Left']);
    expect(all('.name').map((e) => e.style.textAnchor)).toEqual([
      'middle',
      'start',
      'middle',
      'end',
    ]);
    expect(text(all('.ring'))).toEqual(['10', '20', '30', '40']);
    expect(text(all('li'))).toEqual(['a', 'b']);
    expect(text(all('title'))[0]).toBe('a: Top 10, Right 20, Bottom 30, Left 40');
  });

  it('ends at the given value', () => {
    const { all } = render(RadarComponent, { data, max: 50 });
    expect(rounded(all('.shape')[1].getAttribute('d'))).toBe('M0,-60L60,0L0,60L-60,0Z');
    expect(text(all('.ring')).at(-1)).toBe('50');
  });

  it('draws missing and negative values at the center', () => {
    const { all } = render(RadarComponent, {
      data: [
        { name: 'x', values: new Map([['a', 4]]) },
        { name: 'y', values: new Map() },
        { name: 'z', values: new Map([['a', -2]]) },
      ],
    });
    expect(rounded(all('.shape')[0].getAttribute('d'))).toBe('M0,-150L0,0L0,0Z');
  });
});

describe('StackedBarComponent', () => {
  it('sorts by total and stacks the series', () => {
    const { all } = render(StackedBarComponent, { data: bars });
    expect(text(all('title'))).toEqual([
      'B, young: 40',
      'A, young: 10',
      'B, old: 30',
      'A, old: 20',
    ]);
    const [bottom, , top] = all('rect');
    const [[, bottomY], [, topY]] = positions([bottom, top]);
    expect(Number(topY) + Number(top.getAttribute('height'))).toBe(Number(bottomY));
    expect(text(all('.tick'))).toContain('70');
  });

  it('gives legend entries the color of their bars', () => {
    const { all } = render(StackedBarComponent, { data: bars });
    const [young, , old] = fills(all('rect'));
    expect(swatches(all('.swatch'))).toEqual([old, young]);
  });

  it('stacks negative values down from zero', () => {
    const { all } = render(StackedBarComponent, {
      data: rows({ a: 10, b: -5, c: 10, d: -5 }, { a: -10, b: 5, c: 0, d: 0 }),
    });
    const titles = text(all('title'));
    // On a scale from -10 to 20.
    expect(spans(all('rect')).map((span, i) => [titles[i], ...span])).toEqual([
      ['A, a: 10', 100, 100],
      ['B, a: -10', 200, 100],
      ['A, b: -5', 200, 50],
      ['B, b: 5', 150, 50],
      ['A, c: 10', 0, 100],
      ['B, c: 0', 200, 0],
      ['A, d: -5', 250, 50],
      ['B, d: 0', 200, 0],
    ]);
    expect(Number(all('.zero')[0].getAttribute('y1'))).toBeCloseTo(200);
  });

  it('includes zero in the axis, also if there is nothing else', () => {
    const { all, set } = render(StackedBarComponent, { data: rows({ a: -5, b: -5 }) });
    expect(spans(all('rect'))).toEqual([
      [0, 150],
      [150, 150],
    ]);
    set({ data: rows({ a: 0, b: 0 }) });
    expect(spans(all('rect'))).toEqual([
      [300, 0],
      [300, 0],
    ]);
    expect(all('.zero')).toEqual([]);
  });

  it('has the given end, and stops the bars at it', () => {
    const { all } = render(StackedBarComponent, {
      data: rows({ a: 20, b: 20, c: 20 }),
      max: 30,
    });
    expect(spans(all('rect'))).toEqual([
      [100, 200],
      [0, 100],
      [0, 0],
    ]);
  });
});

describe('HistogramComponent', () => {
  it('counts values outside of 0 to 1', () => {
    const { all } = render(HistogramComponent, { data: [100, 101, 119, 200], bins: 5 });
    expect(text(all('.bar text'))).toEqual(['3', '1']);
    expect(
      attributes(all('.bar rect'), 'width')
        .map(Number)
        .every((w) => w > 0),
    ).toBe(true);
  });

  it('restricts the bins to the given axis', () => {
    const { all, set } = render(HistogramComponent, { data: [1, 2, 50], min: 0, max: 10 });
    expect(text(all('.bar text'))).toEqual(['1', '1']);
    set({ min: 2, max: null });
    expect(text(all('.bar title'))).toEqual(['2 to 4: 1', '48 to 50: 1']);
  });

  it('draws a single distinct value', () => {
    const { all } = render(HistogramComponent, { data: [5, 5] });
    expect(text(all('.bar text'))).toEqual(['2']);
  });

  it('leaves out counts that do not fit', () => {
    const data = [...Array.from({ length: 99 }, () => 1), 9];
    const { all } = render(HistogramComponent, { data, bins: 2 });
    expect(text(all('.bar text'))).toEqual(['99']);
    expect(text(all('.bar title'))).toEqual(['0 to 5: 99', '5 to 10: 1']);
  });
});

describe('LineComponent', () => {
  beforeEach(() => resize(200, 100));

  const paths = (elements: Element[]) => attributes(elements, 'd');

  it('draws a line per series, in the order of x', () => {
    const { all } = render(LineComponent, {
      data: series([2, 0, 1], { a: [10, 0, 5], b: [0, 10, 10] }),
    });
    expect(paths(all('.line'))).toEqual(['M0,100L100,50L200,0', 'M0,0L100,0L200,100']);
    expect(text(all('title'))).toEqual(['a', 'b']);
  });

  it.each([null, undefined, NaN])('leaves a gap for %s', (missing) => {
    const { all } = render(LineComponent, {
      data: series([0, 1, 2, 3, 4], { a: [0, 10, missing, 10, 0] }),
    });
    expect(paths(all('.line'))).toEqual(['M0,100L50,0M150,0L200,100']);
  });

  it('draws a dot for a point between two gaps', () => {
    const { all } = render(LineComponent, {
      data: series([0, 1, 2, 3, 4], { a: [0, 0, null, 10, null] }),
    });
    expect(attributes(all('circle'), 'cx')).toEqual(['150']);
    expect(attributes(all('circle'), 'cy')).toEqual(['0']);
    expect(fills(all('circle'))).toEqual(all('.line').map((e) => e.style.stroke));
  });

  it('leaves a gap where a series is absent, even from the first datum', () => {
    const { all } = render(LineComponent, {
      data: [
        { x: 0, values: new Map([['a', 0]]) },
        {
          x: 1,
          values: new Map([
            ['a', 10],
            ['b', 0],
          ]),
        },
        { x: 2, values: new Map([['b', 10]]) },
      ],
    });
    expect(paths(all('.line'))).toEqual(['M0,100L100,0', 'M100,100L200,0']);
  });

  it('leaves out points that are too close together to see, but not from the marks', () => {
    // On a chart that is 200 pixels wide.
    const ys = Array.from({ length: 10_000 }, (_, i) => i % 7);
    const data = series([...ys.keys()], { a: ys });
    const { fixture, all, set } = render(LineComponent, { data });
    const count = () => paths(all('.line'))[0]!.split('L').length;
    expect(count()).toBeLessThan(1000);
    expect(fixture.componentInstance.marks()[0].points).toHaveLength(10_000);

    // Other curves depend on all of their points.
    set({ curve: curveMonotoneX });
    expect(paths(all('.line'))[0]!.split('C')).toHaveLength(10_000);
  });

  it('labels dates, in UTC if asked to', () => {
    const dates = [2023, 2024, 2025].map((year) => new Date(Date.UTC(year, 0)));
    const { all } = render(LineComponent, {
      data: series(dates, { a: [1, 2, 3] }),
      utc: true,
    });
    const ticks = all('.tick').map((e) => e.textContent!.trim());
    expect(ticks).toEqual(expect.arrayContaining(['2023', '2024', '2025']));
  });

  it('draws a single point, a constant and only gaps', () => {
    const draw = (ys: (number | null)[]) =>
      paths(
        render(LineComponent, {
          data: series([...ys.keys()], { a: ys }),
        }).all('.line'),
      );
    expect(draw([5])).toEqual(['M100,50Z']);
    expect(draw([5, 5])).toEqual(['M0,50L200,50']);
    expect(draw([null, null])).toEqual([null]);
  });

  it('gives legend entries the color of their lines, and has none for a single series', () => {
    const { all, set } = render(LineComponent, { data: series([0, 1], { a: [1, 2], b: [2, 1] }) });
    const strokes = all('.line').map((e) => e.style.stroke);
    expect(strokes[0]).not.toBe(strokes[1]);
    expect(swatches(all('.swatch'))).toEqual(strokes);
    expect(text(all('li'))).toEqual(['a', 'b']);

    set({ data: series([0, 1], { a: [1, 2] }) });
    expect(all('ngvz-legend')).toEqual([]);
  });

  it('draws the given curve', () => {
    const { all } = render(LineComponent, {
      data: series([0, 1], { a: [0, 1] }),
      curve: curveStep,
    });
    expect(paths(all('.line'))).toEqual(['M0,100L100,100L100,0L200,0']);
  });

  it('has the given axes, and clips the lines', () => {
    const data = series([0, 1, 2], { a: [1, 2, 7] });
    const { all, set } = render(LineComponent, { data });
    expect(all('.clipped')).toEqual([]);

    set({ xMin: 0, xMax: 4, yMin: 0, yMax: 5 });
    expect(paths(all('.clipped .line'))).toEqual(['M0,80L50,60L100,-40']);
    set({ xMin: null, xMax: null, yMin: null, yMax: null });
    expect(all('.clipped')).toEqual([]);
  });

  it('fits and rounds the end that is not given', () => {
    const { all, set } = render(LineComponent, { data: series([0, 1], { a: [40, 97] }), yMin: 0 });
    expect(paths(all('.line'))).toEqual(['M0,60L200,3']);
    set({ yMin: null, yMax: 98 });
    // Down to 40.
    expect(paths(all('.line'))).toEqual(['M0,100L200,1.724']);
  });

  it('keeps its direction if all values are beyond the given end', () => {
    const { all, set } = render(LineComponent, { data: series([0, 1], { a: [0, 0] }), yMin: 0 });
    expect(paths(all('.line'))).toEqual(['M0,100L200,100']);
    set({ yMin: 50 });
    expect(text(all('.left'))[0]).toBe('50');
    expect(paths(all('.line'))).toEqual(['M0,5100L200,5100']);
  });

  it('takes dates for the horizontal axis', () => {
    const day = (n: number) => new Date(2026, 0, n);
    const { all } = render(LineComponent, {
      data: series([day(2), day(3)], { a: [0, 1] }),
      xMin: day(1),
      xMax: day(5),
    });
    expect(paths(all('.line'))).toEqual(['M50,100L100,0']);
  });
});

describe('AreaComponent', () => {
  beforeEach(() => resize(200, 100));

  const paths = (elements: Element[]) => attributes(elements, 'd');

  it('overlays the series from zero', () => {
    const { all } = render(AreaComponent, {
      data: series([0, 1], { a: [5, 10], b: [10, 5] }),
    });
    expect(paths(all('.area'))).toEqual([
      'M0,50L200,0L200,100L0,100Z',
      'M0,0L200,50L200,100L0,100Z',
    ]);
    expect(all('.overlaid')).toHaveLength(2);
    expect(text(all('li'))).toEqual(['a', 'b']);
  });

  it('stacks the series, with the legend in the same order', () => {
    const { all } = render(AreaComponent, {
      data: series([0, 1], { a: [5, 4], b: [5, 6] }),
      stacked: true,
    });
    expect(paths(all('.area'))).toEqual(['M0,50L200,60L200,100L0,100Z', 'M0,0L200,0L200,60L0,50Z']);
    expect(all('.overlaid')).toEqual([]);
    expect(text(all('li'))).toEqual(['b', 'a']);
    expect(swatches(all('.swatch'))).toEqual(fills(all('.area')).reverse());
  });

  it('leaves a gap in a stacked series, and rests the others on what is left', () => {
    const { all } = render(AreaComponent, {
      data: series([0, 1, 2, 3, 4], { a: [5, 5, null, 5, 5], b: [5, 5, 5, 5, 5] }),
      stacked: true,
    });
    expect(paths(all('.area'))).toEqual([
      'M0,50L50,50L50,100L0,100ZM150,50L200,50L200,100L150,100Z',
      'M0,0L50,0L100,50L150,0L200,0L200,50L150,50L100,100L50,50L0,50Z',
    ]);
  });

  it('includes zero for negative values', () => {
    const { all } = render(AreaComponent, {
      data: series([0, 1], { a: [-10, -5] }),
    });
    expect(paths(all('.area'))).toEqual(['M0,100L200,50L200,0L0,0Z']);
  });

  it('has the given axes with zero, and clips the areas', () => {
    const { all } = render(AreaComponent, {
      data: series([0, 1, 2], { a: [5, 20, 5] }),
      xMax: 4,
      yMin: 5,
      yMax: 10,
    });
    expect(paths(all('.clipped .area'))).toEqual(['M0,50L50,-100L100,50L100,100L50,100L0,100Z']);
    expect(text(all('.left'))).toContain('0');
  });
});

describe('PieComponent', () => {
  it('draws labelled slices in the order of the data', () => {
    const { all } = render(PieComponent, {
      data: [
        { id: 'a', value: 1 },
        { id: 'b', value: 2 },
      ],
    });
    expect(text(all('text'))).toEqual(['a', 'b']);
    const [a, b] = fills(all('path'));
    expect(a).toContain('--ngvz-color-1');
    expect(b).toContain('--ngvz-color-2');
  });
});

describe('RadialTreeComponent', () => {
  it('draws nodes and links inside the chart', () => {
    const { all } = render(RadialTreeComponent, {
      data: [{ id: 'root' }, { id: 'root.a' }, { id: 'root.b' }, { id: 'root.b.c' }],
    });
    expect(text(all('text'))).toEqual(['root', 'a', 'b', 'c']);
    expect(all('path')).toHaveLength(3);
  });
});

describe('ScatterComponent', () => {
  const centers = (elements: Element[]) =>
    elements.map((e) => [e.getAttribute('cx'), e.getAttribute('cy')].map(Number));

  it('draws a circle per point', () => {
    const { all } = render(ScatterComponent, {
      data: [
        { x: 0, y: 0 },
        { x: 0.25, y: 1 },
        { x: 1, y: 1 },
      ],
    });
    expect(centers(all('.point *'))).toEqual([
      [0, 300],
      [100, 0],
      [400, 0],
    ]);
  });

  it('draws other symbols', () => {
    const { all } = render(ScatterComponent, {
      data: [
        { x: 0, y: 0 },
        { x: 10, y: 10 },
      ],
      symbolType: symbolStar,
    });
    expect(all('circle')).toEqual([]);
    expect(positions(all('.point'))).toEqual([
      ['0', '300'],
      ['400', '0'],
    ]);
    expect(all('.point')[0].getAttribute('d')).toMatch(/^M/);
  });

  it('has the given axes, without the points outside', () => {
    const data = [0, 5, 10].map((n) => ({ x: n, y: n }));
    const { all, set } = render(ScatterComponent, { data, xMax: 20, yMin: 5 });
    expect(centers(all('.point *'))).toEqual([
      [100, 300],
      [200, 0],
    ]);
    set({ xMax: null, yMin: null });
    expect(all('.point *')).toHaveLength(3);
  });
});

describe('ScatterComponent with many points', () => {
  /** Points in a row, one pixel apart, so that neighbors overlap. */
  const row = (length: number) => Array.from({ length }, (_, x) => ({ x, y: 0 }));
  const inputs = { xMin: 0, xMax: 1000, yMin: -1, yMax: 1 };

  function renderMany(length: number, more = {}) {
    resize(1000, 200);
    // jsdom has no geometry. The plot is at the top left corner of the window here.
    vi.stubGlobal(
      'DOMPoint',
      class {
        constructor(
          readonly x: number,
          readonly y: number,
        ) {}
        matrixTransform = () => this;
      },
    );
    Object.assign(SVGElement.prototype, { getScreenCTM: () => null });
    const chart = render(ScatterComponent, { data: row(length), ...inputs, ...more });
    const hovered: unknown[] = [];
    const clicked: unknown[] = [];
    const { markHover, markClick } = chart.fixture.componentInstance;
    markHover.subscribe((mark) => hovered.push(mark && mark.datum.x));
    markClick.subscribe((mark) => clicked.push(mark.datum.x));
    const send = (type: string, target: Element, clientX: number, clientY = 100) =>
      target.dispatchEvent(new MouseEvent(type, { clientX, clientY, bubbles: true }));
    return { ...chart, hovered, clicked, send };
  }

  afterEach(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(SVGElement.prototype, 'getScreenCTM');
  });

  it('draws them as a few paths, without two in the same path that overlap', () => {
    const { all, set } = renderMany(501);
    expect(all('circle')).toEqual([]);
    const paths = attributes(all('.dot'), 'd') as string[];
    expect(attributes(all('.outline'), 'd')).toEqual(paths);
    const points = paths.map((d) => Array.from(d.matchAll(/M(\d+),1000h0/g), ([, x]) => +x / 10));
    expect(points.flat().sort((a, b) => a - b)).toEqual(row(501).map(({ x }) => x));
    for (const xs of points) {
      expect(Math.min(...xs.slice(1).map((x, i) => x - xs[i]))).toBeGreaterThanOrEqual(10);
    }

    set({ data: row(500) });
    expect(all('circle')).toHaveLength(500);
    expect(all('.dot')).toEqual([]);
  });

  it('has a threshold that can be changed for one chart, or for all', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: SCATTER_BATCH_THRESHOLD, useValue: 10 }],
    });
    const { all, set } = renderMany(11);
    expect(all('circle')).toEqual([]);

    set({ batchThreshold: 'Infinity' });
    expect(all('circle')).toHaveLength(11);
    set({ batchThreshold: 0, data: row(1) });
    expect(all('circle')).toEqual([]);
    expect(all('.dot')).toHaveLength(1);
  });

  it('finds the one on top under the pointer', () => {
    const { all, set, fixture, hovered, clicked, send } = renderMany(501);
    const [path] = all('.dot');
    send('mouseover', path, 100);
    send('mousemove', path, 100);
    send('mousemove', path, 101);
    send('click', path, 101);
    // The points up to five pixels to the right are above it.
    expect(hovered).toEqual([105, 106]);
    expect(clicked).toEqual([106]);

    set({ data: row(1000).map(({ x, y }) => ({ x: x / 2, y })) });
    expect(fixture.componentInstance.hovered()!().datum.x).toBe(53);

    send('mouseover', all('svg')[0], 100, 20);
    expect(hovered).toEqual([105, 106, null]);
  });
});

describe('SunburstComponent', () => {
  it('zooms to the clicked node, and back out with new data', () => {
    const { fixture, all, set } = render(SunburstComponent, { data: tree });
    const paths = () => attributes(all('path'), 'd');
    const initial = paths();
    expect(initial).toHaveLength(5);

    all('path')
      .find((e) => e.parentElement!.textContent!.trim().startsWith('branch'))!
      .dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();
    expect(paths()).not.toEqual(initial);

    set({ data: { ...tree } });
    expect(paths()).toEqual(initial);
  });
});

describe('TreemapComponent', () => {
  it('draws leaves with area proportional to size, without changing the input', () => {
    const before = structuredClone(tree);
    const { all } = render(TreemapComponent, { nodes: tree, innerPadding: 0 });
    const areas = all('rect:not(clipPath *)').map(
      (e) => Number(e.getAttribute('width')) * Number(e.getAttribute('height')),
    );
    expect(areas).toHaveLength(3);
    expect(areas.reduce((a, b) => a + b)).toBe(400 * 300);
    expect(text(all('title'))).toEqual(
      expect.arrayContaining(['root.branch.LeafOne 3', 'root.branch.LeafTwo 1', 'root.LeafOne 2']),
    );
    expect(attributes(clips(all('text')), 'width')).toEqual(
      attributes(all('rect:not(clipPath *)'), 'width'),
    );
    expect(tree).toEqual(before);
  });
});

it('names the marks for screen readers, also without a visible title', () => {
  const { all } = render(ScatterComponent, { data: [{ x: 1, y: 2 }] });
  expect(attributes(all('[role=img]'), 'aria-label')).toEqual(['1, 2']);
});

it('draws the marks once, when the size of the plot is known', () => {
  const curve = vi.fn(curveLinear);
  const { all } = render(LineComponent, { data: series([0, 1], { a: [0, 1] }), curve });
  expect(attributes(all('.line'), 'd')).toEqual(['M0,300L400,0']);
  expect(curve).toHaveBeenCalledOnce();
});
