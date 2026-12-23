import { Type } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BubbleComponent } from './bubble/bubble.component';
import { ChordComponent } from './chord/chord.component';
import { ForceDirectedComponent } from './force-directed/force-directed.component';
import { GroupedBarComponent } from './grouped-bar/grouped-bar.component';
import { HistogramComponent } from './histogram/histogram.component';
import { PieComponent } from './pie/pie.component';
import { RadialTreeComponent } from './radial-tree/radial-tree.component';
import { ScatterComponent } from './scatter/scatter.component';
import { StackedBarComponent } from './stacked-bar/stacked-bar.component';
import { SunburstComponent } from './sunburst/sunburst.component';
import { TreemapComponent } from './treemap/treemap.component';
import { formatCompact } from './core/format-compact';
import { BarDatum, TreeNode } from './core/types';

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

describe('without data', () => {
  it.each<[string, Type<unknown>, string[]]>([
    ['bubble', BubbleComponent, ['nodes']],
    ['chord', ChordComponent, ['data']],
    ['force-directed', ForceDirectedComponent, ['nodes', 'links']],
    ['grouped-bar', GroupedBarComponent, ['data']],
    ['histogram', HistogramComponent, ['data']],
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
