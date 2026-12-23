import { Type } from '@angular/core';
import { Recipe, recipes } from './recipes';

export interface InputDocs {
  name: string;
  type: string;
  /** Left out for required inputs. */
  default?: string;
  description: string;
  /** Limits and step of the control of a number. */
  range?: readonly [min: number, max: number, step: number];
}

export interface MarkDocs {
  /** Name of the type exported by ngvz. */
  type: string;
  fields: string[];
}

export interface ChartDocs {
  id: string;
  title: string;
  /** Name of the component exported by ngvz. */
  component: string;
  summary: string;
  inputs: InputDocs[];
  mark: MarkDocs;
  /** Axes with a slot for their ticks. */
  axes: readonly ('X' | 'Y')[];
  recipes: Recipe[];
  /** Loads the example. */
  load: () => Promise<Type<unknown>>;
  /** Attributes of the chart in the example. */
  attributes: Record<string, unknown>;
  /** What the example binds to its chart. */
  bindings: (example: unknown) => Record<string, unknown>;
}

/** Ties the bindings of an example to its type. */
function example<T>(
  load: () => Promise<Type<T>>,
  bindings: (example: T) => Record<string, unknown>,
): Pick<ChartDocs, 'load' | 'bindings'> {
  return { load, bindings: (example) => bindings(example as T) };
}

const size: InputDocs[] = [
  {
    name: 'width',
    type: 'number',
    description: 'Width of the chart in SVG user units.',
    range: [200, 1200, 10],
  },
  {
    name: 'height',
    type: 'number',
    description: 'Height of the chart in SVG user units.',
    range: [200, 1200, 10],
  },
];

const colors: InputDocs = {
  name: 'colors',
  type: 'string[]',
  default: 'NGVZ_ORDINAL_COLORS',
  description: 'Categorical palette.',
};

function margin(top: number, right: number, bottom: number, left: number): InputDocs {
  return {
    name: 'margin',
    type: 'Margin',
    default: `{ top: ${top}, right: ${right}, bottom: ${bottom}, left: ${left} }`,
    description: 'Space around the plotting area, for the axes.',
  };
}

const barInputs: InputDocs[] = [
  margin(20, 20, 30, 40),
  { ...colors, default: 'YlOrBr', description: 'One color per series.' },
  { name: 'yLabel', type: 'string', default: "''", description: 'Title of the value axis.' },
  {
    name: 'tickFormat',
    type: '(value: number) => string',
    default: '1500 as 1.5k',
    description: 'Formats the labels of the value axis.',
  },
];

const seriesInputs: InputDocs[] = [
  {
    name: 'data',
    type: 'SeriesDatum[]',
    description:
      'Items with an x, either a number or a Date, and a Map of series name to value. A missing value leaves a gap.',
  },
  {
    ...margin(20, 100, 30, 40),
    description: 'Space around the plotting area, for the axes and the legend on the right.',
  },
  {
    ...colors,
    default: 'NGVZ_ORDINAL_COLORS if provided, or else Dark2',
    description: 'One color per series.',
  },
  {
    name: 'curve',
    type: 'CurveFactory',
    default: 'curveLinear',
    description: 'Any curve of d3-shape.',
  },
  {
    name: 'utc',
    type: 'boolean',
    default: 'false',
    description: 'Whether to show dates in UTC instead of local time.',
  },
  { name: 'yLabel', type: 'string', default: "''", description: 'Title of the value axis.' },
  {
    name: 'tickFormat',
    type: '(value: number) => string',
    default: '1500 as 1.5k',
    description: 'Formats the labels of the value axis.',
  },
];

export const charts: ChartDocs[] = [
  {
    id: 'area',
    title: 'Area',
    component: 'AreaComponent',
    summary: 'Shows how values change, overlaid or stacked to a total.',
    inputs: [
      ...size,
      ...seriesInputs,
      {
        name: 'stacked',
        type: 'boolean',
        default: 'false',
        description: 'Whether to stack the series instead of overlaying them.',
      },
    ],
    mark: { type: 'AreaMark', fields: ['series', 'color', 'path', 'points', 'centroid'] },
    axes: ['X', 'Y'],
    recipes: recipes['area'],
    attributes: {
      width: 960,
      height: 500,
      margin: { top: 20, right: 170, bottom: 30, left: 40 },
      yLabel: 'Unemployed people',
      stacked: true,
      utc: true,
    },
    ...example(
      () => import('./examples/area.example').then((m) => m.AreaExample),
      (e) => ({ data: e.unemployed.value() }),
    ),
  },
  {
    id: 'bubble',
    title: 'Bubble',
    component: 'BubbleComponent',
    summary: 'Packs circles whose area encodes a value.',
    inputs: [
      ...size,
      {
        name: 'nodes',
        type: 'BubbleDatum[]',
        description: 'Items with an id, a value, and optionally a label and a group.',
      },
      {
        name: 'bubblePadding',
        type: 'number',
        range: [0, 20, 0.5],
        default: '1.5',
        description: 'Space between circles.',
      },
      colors,
    ],
    mark: { type: 'BubbleMark', fields: ['datum', 'color', 'x', 'y', 'r'] },
    axes: [],
    recipes: recipes['bubble'],
    attributes: { width: 960, height: 960 },
    ...example(
      () => import('./examples/bubble.example').then((m) => m.BubbleExample),
      (e) => ({ nodes: e.nodes.value() }),
    ),
  },
  {
    id: 'chord',
    title: 'Chord',
    component: 'ChordComponent',
    summary: 'Shows flows between the members of a group.',
    inputs: [
      ...size,
      {
        name: 'data',
        type: 'number[][]',
        description: 'Square matrix, where data[i][j] is the flow from group i to group j.',
      },
      {
        ...colors,
        default: "['#000000', '#FFDD89', '#957244', '#F26223']",
        description: 'One color per group.',
      },
      {
        name: 'tickStep',
        type: 'number',
        range: [500, 10000, 500],
        default: 'about 100 ticks',
        description: 'Value between two ticks. Every fifth tick has a label.',
      },
    ],
    mark: {
      type: 'ChordMark',
      fields: ['type', 'index', 'source', 'target', 'value', 'color', 'path', 'centroid'],
    },
    axes: [],
    recipes: recipes['chord'],
    attributes: { width: 960, height: 960 },
    ...example(
      () => import('./examples/chord.example').then((m) => m.ChordExample),
      (e) => ({ data: e.data }),
    ),
  },
  {
    id: 'force-directed',
    title: 'Force-directed graph',
    component: 'ForceDirectedComponent',
    summary: 'Lays out a network by simulating physical forces between its nodes.',
    inputs: [
      ...size,
      { name: 'nodes', type: 'GraphNode[]', description: 'Nodes with an id and a group.' },
      {
        name: 'links',
        type: 'GraphLink[]',
        description: 'Links, whose source and target are the ids of nodes.',
      },
      colors,
      {
        name: 'animate',
        type: 'boolean',
        default: 'true',
        description: 'Whether to show the simulation, or just the settled layout.',
      },
    ],
    mark: { type: 'ForceNode', fields: ['datum', 'color', 'x', 'y'] },
    axes: [],
    recipes: recipes['force-directed'],
    attributes: { width: 960, height: 600 },
    ...example(
      () => import('./examples/force-directed.example').then((m) => m.ForceDirectedExample),
      (e) => ({ nodes: e.graph.value()?.nodes, links: e.graph.value()?.links }),
    ),
  },
  {
    id: 'grouped-bar',
    title: 'Grouped bar',
    component: 'GroupedBarComponent',
    summary: 'Compares several series side by side within each category.',
    inputs: [
      ...size,
      {
        name: 'data',
        type: 'BarDatum[]',
        description: 'Categories with a name and a Map of series name to value.',
      },
      ...barInputs,
    ],
    mark: {
      type: 'Bar',
      fields: ['datum', 'series', 'value', 'color', 'x', 'y', 'width', 'height'],
    },
    axes: ['X', 'Y'],
    recipes: recipes['grouped-bar'],
    attributes: { width: 960, height: 500, yLabel: 'Population' },
    ...example(
      () => import('./examples/grouped-bar.example').then((m) => m.GroupedBarExample),
      (e) => ({ data: e.data.value() }),
    ),
  },
  {
    id: 'histogram',
    title: 'Histogram',
    component: 'HistogramComponent',
    summary: 'Shows the distribution of values by counting them in bins.',
    inputs: [
      ...size,
      { name: 'data', type: 'number[]', description: 'Values to count.' },
      margin(10, 30, 30, 30),
      {
        name: 'domain',
        type: '[number, number]',
        default: 'extent of the data',
        description: 'Range of values covered by the bins.',
      },
      {
        name: 'bins',
        type: 'number',
        range: [2, 80, 1],
        default: '20',
        description: 'Approximate number of bins.',
      },
    ],
    mark: { type: 'HistogramBin', fields: ['range', 'values', 'x', 'y', 'width', 'height'] },
    axes: ['X'],
    recipes: recipes['histogram'],
    attributes: { width: 960, height: 500 },
    ...example(
      () => import('./examples/histogram.example').then((m) => m.HistogramExample),
      (e) => ({ data: e.rates.value() }),
    ),
  },
  {
    id: 'line',
    title: 'Line',
    component: 'LineComponent',
    summary: 'Shows how one or more series change, usually over time.',
    inputs: [...size, ...seriesInputs],
    mark: { type: 'LineMark', fields: ['series', 'color', 'path', 'points', 'dots'] },
    axes: ['X', 'Y'],
    recipes: recipes['line'],
    attributes: { width: 960, height: 500, yLabel: 'Unemployment (%)', utc: true },
    ...example(
      () => import('./examples/line.example').then((m) => m.LineExample),
      (e) => ({ data: e.rates.value() }),
    ),
  },
  {
    id: 'pie',
    title: 'Pie',
    component: 'PieComponent',
    summary: 'Shows parts of a whole, as a donut by default.',
    inputs: [
      ...size,
      { name: 'data', type: 'PieDatum[]', description: 'Slices with an id and a value.' },
      {
        name: 'outerPadding',
        type: 'number',
        range: [0, 150, 1],
        default: '10',
        description: 'Distance from the edge of the chart to the outer radius.',
      },
      {
        name: 'innerPadding',
        type: 'number',
        range: [0, 250, 1],
        default: '100',
        description: 'Distance from the edge of the chart to the inner radius.',
      },
      colors,
    ],
    mark: {
      type: 'PieSlice',
      fields: ['datum', 'share', 'color', 'path', 'centroid', 'startAngle', 'endAngle'],
    },
    axes: [],
    recipes: recipes['pie'],
    attributes: { width: 960, height: 500 },
    ...example(
      () => import('./examples/pie.example').then((m) => m.PieExample),
      (e) => ({ data: e.data.value() }),
    ),
  },
  {
    id: 'radial-tree',
    title: 'Radial tree',
    component: 'RadialTreeComponent',
    summary: 'Draws a hierarchy outwards from its root.',
    inputs: [
      ...size,
      {
        name: 'data',
        type: 'RadialTreeDatum[]',
        description: 'Every node of the tree, with its dot-separated path as id.',
      },
      {
        name: 'labelMargin',
        type: 'number',
        range: [0, 300, 5],
        default: '120',
        description: 'Space around the tree for the labels of the outermost nodes.',
      },
      colors,
    ],
    mark: { type: 'RadialTreeNode', fields: ['datum', 'label', 'leaf', 'color', 'x', 'y'] },
    axes: [],
    recipes: recipes['radial-tree'],
    attributes: { width: 960, height: 960 },
    ...example(
      () => import('./examples/radial-tree.example').then((m) => m.RadialTreeExample),
      (e) => ({ data: e.data.value() }),
    ),
  },
  {
    id: 'scatter',
    title: 'Scatter',
    component: 'ScatterComponent',
    summary: 'Plots points by two values.',
    inputs: [
      ...size,
      { name: 'data', type: 'Coordinates[]', description: 'Points with an x and a y.' },
      margin(20, 20, 30, 40),
      {
        name: 'symbolType',
        type: 'SymbolType',
        default: 'symbolCross',
        description: 'Any symbol type of d3-shape.',
      },
    ],
    mark: { type: 'ScatterPoint', fields: ['datum', 'x', 'y'] },
    axes: ['X', 'Y'],
    recipes: recipes['scatter'],
    attributes: { width: 960, height: 500 },
    ...example(
      () => import('./examples/scatter.example').then((m) => m.ScatterExample),
      (e) => ({ data: e.cars.value(), symbolType: e.symbol }),
    ),
  },
  {
    id: 'stacked-bar',
    title: 'Stacked bar',
    component: 'StackedBarComponent',
    summary: 'Compares totals and their composition, sorted by total.',
    inputs: [
      ...size,
      {
        name: 'data',
        type: 'BarDatum[]',
        description: 'Categories with a name and a Map of series name to value.',
      },
      ...barInputs,
      {
        name: 'barPadding',
        type: 'number',
        range: [0, 0.9, 0.05],
        default: '0.05',
        description: 'Space between bars, as a fraction of their width.',
      },
    ],
    mark: {
      type: 'Bar',
      fields: ['datum', 'series', 'value', 'color', 'x', 'y', 'width', 'height'],
    },
    axes: ['X', 'Y'],
    recipes: recipes['stacked-bar'],
    attributes: { width: 960, height: 500, yLabel: 'Population' },
    ...example(
      () => import('./examples/stacked-bar.example').then((m) => m.StackedBarExample),
      (e) => ({ data: e.data.value() }),
    ),
  },
  {
    id: 'sunburst',
    title: 'Sunburst',
    component: 'SunburstComponent',
    summary: 'Shows a hierarchy as rings. Click a node to zoom in, and the center to zoom out.',
    inputs: [
      ...size,
      {
        name: 'data',
        type: 'TreeNode',
        description: 'Root of a tree, whose nodes have a name and either children or a size.',
      },
      colors,
    ],
    mark: {
      type: 'SunburstArc',
      fields: [
        'datum',
        'node',
        'value',
        'color',
        'path',
        'centroid',
        'startAngle',
        'endAngle',
        'innerRadius',
        'outerRadius',
      ],
    },
    axes: [],
    recipes: recipes['sunburst'],
    attributes: { width: 960, height: 700 },
    ...example(
      () => import('./examples/sunburst.example').then((m) => m.SunburstExample),
      (e) => ({ data: e.data.value() }),
    ),
  },
  {
    id: 'treemap',
    title: 'Treemap',
    component: 'TreemapComponent',
    summary: 'Shows a hierarchy as nested rectangles whose area encodes a value.',
    inputs: [
      ...size,
      {
        name: 'nodes',
        type: 'TreeNode',
        description: 'Root of a tree, whose nodes have a name and either children or a size.',
      },
      {
        name: 'innerPadding',
        type: 'number',
        range: [0, 20, 1],
        default: '1',
        description: 'Space between rectangles.',
      },
      colors,
    ],
    mark: {
      type: 'TreemapLeaf',
      fields: ['datum', 'id', 'group', 'value', 'color', 'x', 'y', 'width', 'height'],
    },
    axes: [],
    recipes: recipes['treemap'],
    attributes: { width: 960, height: 570 },
    ...example(
      () => import('./examples/treemap.example').then((m) => m.TreemapExample),
      (e) => ({ nodes: e.data.value() }),
    ),
  },
];
