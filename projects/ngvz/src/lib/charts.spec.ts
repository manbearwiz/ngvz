import { Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { curveStep } from 'd3-shape';
import { AreaComponent } from './area/area.component';
import { BubbleComponent } from './bubble/bubble.component';
import { ChordComponent } from './chord/chord.component';
import { ForceDirectedComponent } from './force-directed/force-directed.component';
import { GroupedBarComponent } from './grouped-bar/grouped-bar.component';
import { HistogramComponent } from './histogram/histogram.component';
import { LineComponent } from './line/line.component';
import { PieComponent } from './pie/pie.component';
import { RadialTreeComponent } from './radial-tree/radial-tree.component';
import { ScatterComponent } from './scatter/scatter.component';
import { StackedBarComponent } from './stacked-bar/stacked-bar.component';
import { SunburstComponent } from './sunburst/sunburst.component';
import { TreemapComponent } from './treemap/treemap.component';
import { NGVZ_ORDINAL_COLORS } from './core/color-scale/color-scale';
import { formatCompact } from './core/format-compact';
import { BarDatum, SeriesDatum, TreeNode } from './core/types';

function render<T>(type: Type<T>, inputs: Record<string, unknown>) {
  const fixture = TestBed.createComponent(type);
  const set = (values: Record<string, unknown>) => {
    Object.entries(values).forEach(([name, value]) => fixture.componentRef.setInput(name, value));
    fixture.detectChanges();
  };
  set({ width: 400, height: 300, ...inputs });
  return { fixture, set, all: (selector: string) => all(fixture, selector) };
}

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
const fills = (elements: SVGElement[]) => elements.map((e) => e.style.fill);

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
    ['bubble', BubbleComponent, ['nodes']],
    ['chord', ChordComponent, ['data']],
    ['force-directed', ForceDirectedComponent, ['nodes', 'links']],
    ['grouped-bar', GroupedBarComponent, ['data']],
    ['histogram', HistogramComponent, ['data']],
    ['line', LineComponent, ['data']],
    ['pie', PieComponent, ['data']],
    ['radial-tree', RadialTreeComponent, ['data']],
    ['scatter', ScatterComponent, ['data']],
    ['stacked-bar', StackedBarComponent, ['data']],
    ['sunburst', SunburstComponent, ['data']],
    ['treemap', TreemapComponent, ['nodes']],
  ])('%s renders no marks for null, as emitted by the async pipe', (_name, type, names) => {
    const { all } = render(type, Object.fromEntries(names.map((name) => [name, null])));
    expect(all('path, rect, circle, text')).toEqual([]);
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
    const [a, b, c] = fills(all('circle'));
    expect(a).toBe(b);
    expect(a).not.toBe(c);
  });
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
    const { all } = render(GroupedBarComponent, { data: bars, yLabel: 'People' });
    const heights = attributes(all('rect:has(title)'), 'height').map(Number);
    expect(heights).toEqual([62, 125, 250, 187]);
    expect(text(all('.label'))).toEqual(['People']);
    expect(text(all('.legend'))).toEqual(['old', 'young']);
    expect(text(all('.tick'))).toEqual(expect.arrayContaining(['A', 'B', '0', '40']));
  });

  it('gives legend entries the color of their bars, also after re-rendering', () => {
    const { all, set } = render(GroupedBarComponent, { data: bars });
    const check = () => {
      const [young, old] = fills(all('rect:has(title)'));
      expect(young).not.toBe(old);
      expect(fills(all('.legend rect'))).toEqual([old, young]);
    };
    check();
    set({ width: 500 });
    check();
  });
});

describe('formatCompact', () => {
  it.each([
    [0, '0'],
    [0.1 + 0.2, '0.3'],
    [800, '800'],
    [1500, '1.5k'],
  ])('formats %d as %s', (value, expected) => {
    expect(formatCompact(value)).toBe(expected);
  });
});

describe('StackedBarComponent', () => {
  it('sorts by total and stacks the series', () => {
    const { all } = render(StackedBarComponent, { data: bars, tickFormat: (v: number) => `${v}!` });
    expect(text(all('rect title'))).toEqual(['B, young', 'A, young', 'B, old', 'A, old']);
    const [bottom, , top] = all('rect:has(title)');
    const [[, bottomY], [, topY]] = positions([bottom, top]);
    expect(Number(topY) + Number(top.getAttribute('height'))).toBe(Number(bottomY));
    expect(text(all('.tick'))).toContain('70!');
  });

  it('gives legend entries the color of their bars', () => {
    const { all } = render(StackedBarComponent, { data: bars });
    const [young, , old] = fills(all('rect:has(title)'));
    expect(fills(all('.legend rect'))).toEqual([old, young]);
  });
});

describe('HistogramComponent', () => {
  it('counts values outside of 0 to 1', () => {
    const { all } = render(HistogramComponent, { data: [100, 101, 119, 200], bins: 5 });
    expect(text(all('.bar'))).toEqual(['3', '1']);
    expect(
      attributes(all('.bar rect'), 'width')
        .map(Number)
        .every((w) => w > 0),
    ).toBe(true);
  });

  it('restricts the bins to the given domain', () => {
    const { all } = render(HistogramComponent, { data: [1, 2, 50], domain: [0, 10] });
    expect(text(all('.bar'))).toEqual(['1', '1']);
  });

  it('draws a single distinct value', () => {
    const { all } = render(HistogramComponent, { data: [5, 5] });
    expect(text(all('.bar'))).toEqual(['2']);
  });
});

// The plotting area is 200 by 100.
const seriesSize = {
  width: 220,
  height: 120,
  margin: { top: 10, right: 10, bottom: 10, left: 10 },
};

describe('LineComponent', () => {
  const paths = (elements: Element[]) => attributes(elements, 'd');

  it('draws a line per series, in the order of x', () => {
    const { all } = render(LineComponent, {
      ...seriesSize,
      data: series([2, 0, 1], { a: [10, 0, 5], b: [0, 10, 10] }),
    });
    expect(paths(all('.line'))).toEqual(['M0,100L100,50L200,0', 'M0,0L100,0L200,100']);
    expect(text(all('.line title'))).toEqual(['a', 'b']);
  });

  it.each([null, undefined, NaN])('leaves a gap for %s', (missing) => {
    const { all } = render(LineComponent, {
      ...seriesSize,
      data: series([0, 1, 2, 3, 4], { a: [0, 10, missing, 10, 0] }),
    });
    expect(paths(all('.line'))).toEqual(['M0,100L50,0M150,0L200,100']);
  });

  it('draws a dot for a point between two gaps', () => {
    const { all } = render(LineComponent, {
      ...seriesSize,
      data: series([0, 1, 2, 3, 4], { a: [0, 0, null, 10, null] }),
    });
    expect(attributes(all('circle'), 'cx')).toEqual(['150']);
    expect(attributes(all('circle'), 'cy')).toEqual(['0']);
    expect(fills(all('circle'))).toEqual(all('.line').map((e) => e.style.stroke));
  });

  it('leaves a gap where a series is absent, even from the first datum', () => {
    const { all } = render(LineComponent, {
      ...seriesSize,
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

  it('labels dates, in UTC if asked to', () => {
    const dates = [2023, 2024, 2025].map((year) => new Date(Date.UTC(year, 0)));
    const { all } = render(LineComponent, {
      data: series(dates, { a: [1, 2, 3] }),
      width: 340,
      utc: true,
    });
    const ticks = all('.tick').map((e) => e.textContent!.trim());
    expect(ticks).toEqual(expect.arrayContaining(['2023', '2024', '2025']));
  });

  it('draws a single point, a constant and only gaps', () => {
    const draw = (ys: (number | null)[]) =>
      paths(
        render(LineComponent, {
          ...seriesSize,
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
    expect(fills(all('.legend rect'))).toEqual(strokes);
    expect(text(all('.legend'))).toEqual(['a', 'b']);

    set({ data: series([0, 1], { a: [1, 2] }) });
    expect(all('.legend')).toEqual([]);
  });

  it('uses the provided palette, unless given colors', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: NGVZ_ORDINAL_COLORS, useValue: ['red'] }],
    });
    const { all, set } = render(LineComponent, { data: series([0, 1], { a: [1, 2] }) });
    expect(all('.line')[0].style.stroke).toBe('red');
    set({ colors: ['blue'] });
    expect(all('.line')[0].style.stroke).toBe('blue');
  });

  it('draws the given curve', () => {
    const { all } = render(LineComponent, {
      ...seriesSize,
      data: series([0, 1], { a: [0, 1] }),
      curve: curveStep,
    });
    expect(paths(all('.line'))).toEqual(['M0,100L100,100L100,0L200,0']);
  });
});

describe('AreaComponent', () => {
  const paths = (elements: Element[]) => attributes(elements, 'd');

  it('overlays the series from zero', () => {
    const { all } = render(AreaComponent, {
      ...seriesSize,
      data: series([0, 1], { a: [5, 10], b: [10, 5] }),
    });
    expect(paths(all('.area'))).toEqual([
      'M0,50L200,0L200,100L0,100Z',
      'M0,0L200,50L200,100L0,100Z',
    ]);
    expect(all('.overlaid')).toHaveLength(2);
    expect(text(all('.legend'))).toEqual(['a', 'b']);
  });

  it('stacks the series, with the legend in the same order', () => {
    const { all } = render(AreaComponent, {
      ...seriesSize,
      data: series([0, 1], { a: [5, 4], b: [5, 6] }),
      stacked: true,
    });
    expect(paths(all('.area'))).toEqual(['M0,50L200,60L200,100L0,100Z', 'M0,0L200,0L200,60L0,50Z']);
    expect(all('.overlaid')).toEqual([]);
    expect(text(all('.legend'))).toEqual(['b', 'a']);
    expect(fills(all('.legend rect'))).toEqual(fills(all('.area')).reverse());
  });

  it('leaves a gap in a stacked series, and rests the others on what is left', () => {
    const { all } = render(AreaComponent, {
      ...seriesSize,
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
      ...seriesSize,
      data: series([0, 1], { a: [-10, -5] }),
    });
    expect(paths(all('.area'))).toEqual(['M0,100L200,50L200,0L0,0Z']);
  });
});

describe('PieComponent', () => {
  it('draws labelled slices in the order of the data', () => {
    const { all } = render(PieComponent, {
      data: [
        { id: 'a', value: 1 },
        { id: 'b', value: 2 },
      ],
      colors: ['red', 'blue'],
    });
    expect(text(all('text'))).toEqual(['a', 'b']);
    expect(fills(all('path'))).toEqual(['red', 'blue']);
  });
});

describe('RadialTreeComponent', () => {
  it('draws nodes and links inside the chart', () => {
    const { all } = render(RadialTreeComponent, {
      data: [{ id: 'root' }, { id: 'root.a' }, { id: 'root.b' }, { id: 'root.b.c' }],
      labelMargin: 50,
    });
    expect(text(all('text'))).toEqual(['root', 'a', 'b', 'c']);
    expect(all('path')).toHaveLength(3);
  });
});

describe('ScatterComponent', () => {
  it('positions a symbol per point', () => {
    const { all } = render(ScatterComponent, {
      data: [
        { x: 0, y: 0 },
        { x: 10, y: 10 },
      ],
    });
    expect(positions(all('.point'))).toEqual([
      ['0', '250'],
      ['340', '0'],
    ]);
    expect(all('.point')[0].getAttribute('d')).toMatch(/^M/);
  });
});

describe('SunburstComponent', () => {
  it('zooms to the clicked node, and back out with new data', () => {
    const { fixture, all, set } = render(SunburstComponent, { data: tree });
    const paths = () => attributes(all('path'), 'd');
    const initial = paths();
    expect(initial).toHaveLength(5);

    all('path')
      .find((e) => e.textContent!.startsWith('branch'))!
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
    const areas = all('rect').map(
      (e) => Number(e.getAttribute('width')) * Number(e.getAttribute('height')),
    );
    expect(areas).toHaveLength(3);
    expect(areas.reduce((a, b) => a + b)).toBe(400 * 300);
    expect(text(all('title'))).toEqual(
      expect.arrayContaining(['root.branch.LeafOne 3', 'root.branch.LeafTwo 1', 'root.LeafOne 2']),
    );
    expect(tree).toEqual(before);
  });
});

it('scales with its container through a viewBox', () => {
  const { all } = render(PieComponent, { data: [], width: '400' });
  expect(all('svg')[0].getAttribute('viewBox')).toBe('0 0 400 300');
});
