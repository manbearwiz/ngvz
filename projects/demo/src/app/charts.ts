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
      '{ x, values } items where x is a number or Date and values is a Map<string, number>. Missing keys leave gaps.',
  },
  {
    name: 'xMin',
    type: 'number | Date',
    default: 'first x',
    description: 'Start of the horizontal axis.',
  },
  {
    name: 'xMax',
    type: 'number | Date',
    default: 'last x',
    description: 'End of the horizontal axis.',
  },
  {
    name: 'yMin',
    type: 'number',
    default: 'fits the data',
    description: 'Start of the vertical axis, at most zero for areas.',
  },
  {
    name: 'yMax',
    type: 'number',
    default: 'fits the data',
    description: 'End of the vertical axis, at least zero for areas.',
  },
  {
    name: 'curve',
    type: 'CurveFactory',
    default: 'curveLinear',
    description: 'Any d3-shape curve factory.',
  },
  {
    name: 'utc',
    type: 'boolean',
    default: 'false',
    description: 'Format dates in UTC instead of local time.',
  },
  {
    name: 'crosshair',
    type: 'boolean',
    default: 'false',
    description: 'Show the values of all series at the position closest to the pointer.',
  },
];

export const charts: ChartDocs[] = [
  {
    id: 'area',
    title: 'Area',
    component: 'AreaComponent',
    summary: 'Show how values, and their total, change over time.',
    inputs: [
      ...seriesInputs,
      {
        name: 'stacked',
        type: 'boolean',
        default: 'false',
        description: 'Stack series instead of overlaying them.',
      },
    ],
    mark: { type: 'AreaMark', fields: ['series', 'color', 'path', 'points', 'centroid'] },
    axes: ['X', 'Y'],
    recipes: recipes['area'],
    caption: 'US unemployment by industry',
    load: () => import('./examples/area.example').then((m) => m.AreaExample),
  },
  {
    id: 'bar',
    title: 'Bar',
    component: 'BarComponent',
    summary: 'Compare values with one bar each.',
    inputs: [
      {
        name: 'data',
        type: 'BarItem[]',
        description: '{ id, value } items, the same as for a pie.',
      },
      {
        name: 'min',
        type: 'number',
        default: 'fits the data',
        description: 'Start of the axis of the values, at most zero.',
      },
      {
        name: 'max',
        type: 'number',
        default: 'fits the data',
        description: 'End of the axis of the values, at least zero.',
      },
      {
        name: 'horizontal',
        type: 'boolean',
        default: 'false',
        description: 'Draw bars from left to right, with more space for long names.',
      },
    ],
    mark: { type: 'BarMark', fields: ['datum', 'value', 'color', 'x', 'y', 'width', 'height'] },
    axes: ['X', 'Y'],
    recipes: recipes['bar'],
    caption: 'Votes for the lunch of a team',
    load: () => import('./examples/bar.example').then((m) => m.BarExample),
  },
  {
    id: 'bubble',
    title: 'Bubble',
    component: 'BubbleComponent',
    summary: 'Compare values by the size of their circles.',
    inputs: [
      {
        name: 'nodes',
        type: 'BubbleDatum[]',
        description: '{ id, value, label?, group? } items.',
      },
      {
        name: 'bubblePadding',
        type: 'number',
        range: [0, 20, 0.5],
        default: '1.5',
        description: 'Gap between circles (px).',
      },
    ],
    mark: { type: 'BubbleMark', fields: ['datum', 'color', 'x', 'y', 'r'] },
    axes: [],
    recipes: recipes['bubble'],
    caption: 'Software project file sizes, colored by folder',
    load: () => import('./examples/bubble.example').then((m) => m.BubbleExample),
  },
  {
    id: 'chord',
    title: 'Chord',
    component: 'ChordComponent',
    summary: 'Show how things move between groups.',
    inputs: [
      {
        name: 'data',
        type: 'number[][]',
        description: 'Square matrix where data[i][j] is flow from group i to j.',
      },
      {
        name: 'tickStep',
        type: 'number',
        range: [500, 10000, 500],
        default: '~100 ticks',
        description: 'Step between ticks; every 5th tick is labeled.',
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
    summary: 'Show how things are connected.',
    inputs: [
      { name: 'nodes', type: 'GraphNode[]', description: '{ id, group } nodes.' },
      {
        name: 'links',
        type: 'GraphLink[]',
        description: '{ source, target } links matching node IDs.',
      },
      {
        name: 'animate',
        type: 'boolean',
        default: 'true',
        description: 'Animate the simulation live, or render the settled layout.',
      },
    ],
    mark: { type: 'ForceNode', fields: ['datum', 'color', 'x', 'y'] },
    axes: [],
    recipes: recipes['force-directed'],
    caption: 'Character co-occurrences in Les Misérables',
    load: () => import('./examples/force-directed.example').then((m) => m.ForceDirectedExample),
  },
  {
    id: 'grouped-bar',
    title: 'Grouped bar',
    component: 'GroupedBarComponent',
    summary: 'Compare series side by side in each category.',
    inputs: [
      {
        name: 'data',
        type: 'BarDatum[]',
        description: '{ name, values } categories with values as Map<string, number>.',
      },
      {
        name: 'min',
        type: 'number',
        default: 'fits the data',
        description: 'Start of the axis of the values, at most zero.',
      },
      {
        name: 'max',
        type: 'number',
        default: 'fits the data',
        description: 'End of the axis of the values, at least zero.',
      },
    ],
    mark: {
      type: 'Bar',
      fields: ['datum', 'series', 'value', 'color', 'x', 'y', 'width', 'height'],
    },
    axes: ['X', 'Y'],
    recipes: recipes['grouped-bar'],
    caption: 'Age breakdown in the 6 largest US states',
    load: () => import('./examples/grouped-bar.example').then((m) => m.GroupedBarExample),
  },
  {
    id: 'histogram',
    title: 'Histogram',
    component: 'HistogramComponent',
    summary: 'See how your values are spread out.',
    inputs: [
      { name: 'data', type: 'number[]', description: 'Numeric values to bin.' },
      {
        name: 'min',
        type: 'number',
        default: 'fits the data',
        description: 'Start of the first bin, without the values below.',
      },
      {
        name: 'max',
        type: 'number',
        default: 'fits the data',
        description: 'End of the last bin, without the values above.',
      },
      {
        name: 'bins',
        type: 'number',
        range: [2, 80, 1],
        default: '20',
        description: 'Target bin count.',
      },
    ],
    mark: { type: 'HistogramBin', fields: ['range', 'values', 'x', 'y', 'width', 'height'] },
    axes: ['X'],
    recipes: recipes['histogram'],
    caption: 'US county unemployment rates (Aug 2016, %)',
    load: () => import('./examples/histogram.example').then((m) => m.HistogramExample),
  },
  {
    id: 'line',
    title: 'Line',
    component: 'LineComponent',
    summary: 'Follow one or more trends over time.',
    inputs: seriesInputs,
    mark: { type: 'LineMark', fields: ['series', 'color', 'path', 'points', 'dots'] },
    axes: ['X', 'Y'],
    recipes: recipes['line'],
    caption: 'Unemployment rate in 4 US metro areas (%)',
    load: () => import('./examples/line.example').then((m) => m.LineExample),
  },
  {
    id: 'pie',
    title: 'Pie',
    component: 'PieComponent',
    summary: 'Show parts of a whole, as a donut or a pie.',
    inputs: [
      { name: 'data', type: 'PieDatum[]', description: '{ id, value } slices.' },
      {
        name: 'innerRadius',
        type: 'number',
        range: [0, 0.95, 0.05],
        default: '0.6',
        description: 'Hole radius as a fraction of chart radius (0 = full pie).',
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
    id: 'radar',
    title: 'Radar',
    component: 'RadarComponent',
    summary: 'Compare the strengths and weaknesses of a few series.',
    inputs: [
      {
        name: 'data',
        type: 'BarDatum[]',
        description:
          '{ name, values } spokes with values as Map<string, number>, the same as for a grouped bar.',
      },
      {
        name: 'max',
        type: 'number',
        range: [10, 20, 1],
        default: 'highest value',
        description: 'Value at the outer ring.',
      },
    ],
    mark: { type: 'RadarMark', fields: ['series', 'color', 'path', 'points'] },
    axes: ['X', 'Y'],
    recipes: recipes['radar'],
    caption: 'Ratings of two phones, from 0 to 10',
    load: () => import('./examples/radar.example').then((m) => m.RadarExample),
  },
  {
    id: 'radial-tree',
    title: 'Radial tree',
    component: 'RadialTreeComponent',
    summary: 'Show a hierarchy branching out from the center.',
    inputs: [
      {
        name: 'data',
        type: 'RadialTreeDatum[]',
        description: 'Flat list of nodes with dot-separated id paths.',
      },
    ],
    mark: { type: 'RadialTreeNode', fields: ['datum', 'label', 'leaf', 'color', 'x', 'y'] },
    axes: [],
    recipes: recipes['radial-tree'],
    caption: 'Software project folder tree',
    load: () => import('./examples/radial-tree.example').then((m) => m.RadialTreeExample),
  },
  {
    id: 'scatter',
    title: 'Scatter',
    component: 'ScatterComponent',
    summary: 'See how two values relate.',
    inputs: [
      { name: 'data', type: 'Coordinates[]', description: '{ x, y } coordinates.' },
      {
        name: 'xMin',
        type: 'number',
        default: 'fits the data',
        description: 'Start of the horizontal axis, without the points outside.',
      },
      {
        name: 'xMax',
        type: 'number',
        default: 'fits the data',
        description: 'End of the horizontal axis, without the points outside.',
      },
      {
        name: 'yMin',
        type: 'number',
        default: 'fits the data',
        description: 'Start of the vertical axis, without the points outside.',
      },
      {
        name: 'yMax',
        type: 'number',
        default: 'fits the data',
        description: 'End of the vertical axis, without the points outside.',
      },
      {
        name: 'symbolType',
        type: 'SymbolType',
        default: 'symbolCircle',
        description: 'Any d3-shape symbol type.',
      },
      {
        name: 'batchThreshold',
        type: 'number',
        default: '500',
        description:
          'With more plain circles than this, they are drawn as a few paths, which is much faster.',
      },
    ],
    mark: { type: 'ScatterPoint', fields: ['datum', 'x', 'y'] },
    axes: ['X', 'Y'],
    recipes: recipes['scatter'],
    caption: '1970s cars: mpg (x) vs. horsepower (y)',
    load: () => import('./examples/scatter.example').then((m) => m.ScatterExample),
  },
  {
    id: 'stacked-bar',
    title: 'Stacked bar',
    component: 'StackedBarComponent',
    summary: 'Compare totals and what they’re made of.',
    inputs: [
      {
        name: 'data',
        type: 'BarDatum[]',
        description: '{ name, values } categories with values as Map<string, number>.',
      },
      {
        name: 'min',
        type: 'number',
        default: 'fits the data',
        description: 'Start of the axis of the values, at most zero.',
      },
      {
        name: 'max',
        type: 'number',
        default: 'fits the data',
        description: 'End of the axis of the values, at least zero.',
      },
      {
        name: 'barPadding',
        type: 'number',
        range: [0, 0.9, 0.05],
        default: '0.05',
        description: 'Gap between bars as a fraction of bar width.',
      },
    ],
    mark: {
      type: 'Bar',
      fields: ['datum', 'series', 'value', 'color', 'x', 'y', 'width', 'height'],
    },
    axes: ['X', 'Y'],
    recipes: recipes['stacked-bar'],
    caption: 'Age breakdown in the 20 largest US states',
    load: () => import('./examples/stacked-bar.example').then((m) => m.StackedBarExample),
  },
  {
    id: 'sunburst',
    title: 'Sunburst',
    component: 'SunburstComponent',
    summary: 'Explore a hierarchy ring by ring. Click to zoom in, or click the center to zoom out.',
    inputs: [
      {
        name: 'data',
        type: 'TreeNode',
        description: 'Tree root where each node has a name and either children or a size.',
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
    caption: 'Software project folder and file sizes',
    load: () => import('./examples/sunburst.example').then((m) => m.SunburstExample),
  },
  {
    id: 'treemap',
    title: 'Treemap',
    component: 'TreemapComponent',
    summary: 'See what takes up the most space in a hierarchy.',
    inputs: [
      {
        name: 'nodes',
        type: 'TreeNode',
        description: 'Tree root where each node has a name and either children or a size.',
      },
      {
        name: 'innerPadding',
        type: 'number',
        range: [0, 20, 1],
        default: '1',
        description: 'Gap between rectangles (px).',
      },
    ],
    mark: {
      type: 'TreemapLeaf',
      fields: ['datum', 'id', 'group', 'value', 'color', 'x', 'y', 'width', 'height'],
    },
    axes: [],
    recipes: recipes['treemap'],
    caption: 'Software project file sizes, colored by folder',
    load: () => import('./examples/treemap.example').then((m) => m.TreemapExample),
  },
];
