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
  /** What the data of the example is about. */
  caption: string;
}

const seriesInputs: InputDocs[] = [
  {
    name: 'data',
    type: 'SeriesDatum[]',
    description:
      'Items with an x, either a number or a Date, and a Map of series name to value. A missing value leaves a gap.',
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
];

export const charts: ChartDocs[] = [
  {
    id: 'area',
    title: 'Area',
    component: 'AreaComponent',
    summary: 'Shows how values change, overlaid or stacked to a total.',
    inputs: [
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
    caption: 'Unemployed people in the US by industry',
    load: () => import('./examples/area.example').then((m) => m.AreaExample),
  },
  {
    id: 'bubble',
    title: 'Bubble',
    component: 'BubbleComponent',
    summary: 'Packs circles whose area encodes a value.',
    inputs: [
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
    ],
    mark: { type: 'BubbleMark', fields: ['datum', 'color', 'x', 'y', 'r'] },
    axes: [],
    recipes: recipes['bubble'],
    caption: 'Size of the files in a software project, colored by folder',
    load: () => import('./examples/bubble.example').then((m) => m.BubbleExample),
  },
  {
    id: 'chord',
    title: 'Chord',
    component: 'ChordComponent',
    summary: 'Shows flows between the members of a group.',
    inputs: [
      {
        name: 'data',
        type: 'number[][]',
        description: 'Square matrix, where data[i][j] is the flow from group i to group j.',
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
    caption: 'Flows between four groups',
    load: () => import('./examples/chord.example').then((m) => m.ChordExample),
  },
  {
    id: 'force-directed',
    title: 'Force-directed graph',
    component: 'ForceDirectedComponent',
    summary: 'Lays out a network by simulating physical forces between its nodes.',
    inputs: [
      { name: 'nodes', type: 'GraphNode[]', description: 'Nodes with an id and a group.' },
      {
        name: 'links',
        type: 'GraphLink[]',
        description: 'Links, whose source and target are the ids of nodes.',
      },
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
    caption: 'Characters who appear together in Les Misérables',
    load: () => import('./examples/force-directed.example').then((m) => m.ForceDirectedExample),
  },
  {
    id: 'grouped-bar',
    title: 'Grouped bar',
    component: 'GroupedBarComponent',
    summary: 'Compares several series side by side within each category.',
    inputs: [
      {
        name: 'data',
        type: 'BarDatum[]',
        description: 'Categories with a name and a Map of series name to value.',
      },
    ],
    mark: {
      type: 'Bar',
      fields: ['datum', 'series', 'value', 'color', 'x', 'y', 'width', 'height'],
    },
    axes: ['X', 'Y'],
    recipes: recipes['grouped-bar'],
    caption: 'Population of the six largest US states by age',
    load: () => import('./examples/grouped-bar.example').then((m) => m.GroupedBarExample),
  },
  {
    id: 'histogram',
    title: 'Histogram',
    component: 'HistogramComponent',
    summary: 'Shows the distribution of values by counting them in bins.',
    inputs: [
      { name: 'data', type: 'number[]', description: 'Values to count.' },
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
    caption: 'Unemployment rate of each US county in August 2016, in percent',
    load: () => import('./examples/histogram.example').then((m) => m.HistogramExample),
  },
  {
    id: 'line',
    title: 'Line',
    component: 'LineComponent',
    summary: 'Shows how one or more series change, usually over time.',
    inputs: seriesInputs,
    mark: { type: 'LineMark', fields: ['series', 'color', 'path', 'points', 'dots'] },
    axes: ['X', 'Y'],
    recipes: recipes['line'],
    caption: 'Unemployment rate of four US metropolitan areas, in percent',
    load: () => import('./examples/line.example').then((m) => m.LineExample),
  },
  {
    id: 'pie',
    title: 'Pie',
    component: 'PieComponent',
    summary: 'Shows parts of a whole, as a donut by default.',
    inputs: [
      { name: 'data', type: 'PieDatum[]', description: 'Slices with an id and a value.' },
      {
        name: 'innerRadius',
        type: 'number',
        range: [0, 0.95, 0.05],
        default: '0.6',
        description: 'Radius of the hole, as a fraction of the radius of the chart.',
      },
    ],
    mark: {
      type: 'PieSlice',
      fields: ['datum', 'share', 'color', 'path', 'centroid', 'startAngle', 'endAngle'],
    },
    axes: [],
    recipes: recipes['pie'],
    caption: 'US population by age',
    load: () => import('./examples/pie.example').then((m) => m.PieExample),
  },
  {
    id: 'radial-tree',
    title: 'Radial tree',
    component: 'RadialTreeComponent',
    summary: 'Draws a hierarchy outwards from its root.',
    inputs: [
      {
        name: 'data',
        type: 'RadialTreeDatum[]',
        description: 'Every node of the tree, with its dot-separated path as id.',
      },
    ],
    mark: { type: 'RadialTreeNode', fields: ['datum', 'label', 'leaf', 'color', 'x', 'y'] },
    axes: [],
    recipes: recipes['radial-tree'],
    caption: 'Folders and files of a software project',
    load: () => import('./examples/radial-tree.example').then((m) => m.RadialTreeExample),
  },
  {
    id: 'scatter',
    title: 'Scatter',
    component: 'ScatterComponent',
    summary: 'Plots points by two values.',
    inputs: [
      { name: 'data', type: 'Coordinates[]', description: 'Points with an x and a y.' },
      {
        name: 'symbolType',
        type: 'SymbolType',
        default: 'symbolCircle',
        description: 'Any symbol type of d3-shape.',
      },
    ],
    mark: { type: 'ScatterPoint', fields: ['datum', 'x', 'y'] },
    axes: ['X', 'Y'],
    recipes: recipes['scatter'],
    caption: 'Fuel efficiency in miles per gallon (x) and horsepower (y) of cars from the 1970s',
    load: () => import('./examples/scatter.example').then((m) => m.ScatterExample),
  },
  {
    id: 'stacked-bar',
    title: 'Stacked bar',
    component: 'StackedBarComponent',
    summary: 'Compares totals and their composition, sorted by total.',
    inputs: [
      {
        name: 'data',
        type: 'BarDatum[]',
        description: 'Categories with a name and a Map of series name to value.',
      },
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
    caption: 'Population of the 20 largest US states by age',
    load: () => import('./examples/stacked-bar.example').then((m) => m.StackedBarExample),
  },
  {
    id: 'sunburst',
    title: 'Sunburst',
    component: 'SunburstComponent',
    summary: 'Shows a hierarchy as rings. Click a node to zoom in, and the center to zoom out.',
    inputs: [
      {
        name: 'data',
        type: 'TreeNode',
        description: 'Root of a tree, whose nodes have a name and either children or a size.',
      },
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
    caption: 'Size of the folders and files of a software project',
    load: () => import('./examples/sunburst.example').then((m) => m.SunburstExample),
  },
  {
    id: 'treemap',
    title: 'Treemap',
    component: 'TreemapComponent',
    summary: 'Shows a hierarchy as nested rectangles whose area encodes a value.',
    inputs: [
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
    ],
    mark: {
      type: 'TreemapLeaf',
      fields: ['datum', 'id', 'group', 'value', 'color', 'x', 'y', 'width', 'height'],
    },
    axes: [],
    recipes: recipes['treemap'],
    caption: 'Size of the files in a software project, colored by folder',
    load: () => import('./examples/treemap.example').then((m) => m.TreemapExample),
  },
];
