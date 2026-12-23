import { Type } from '@angular/core';

export interface InputDocs {
  name: string;
  type: string;
  /** Left out for required inputs. */
  default?: string;
  description: string;
}

export interface ChartDocs {
  id: string;
  title: string;
  /** Name of the component exported by ngvz. */
  component: string;
  summary: string;
  inputs: InputDocs[];
  load: () => Promise<Type<unknown>>;
}

const size: InputDocs[] = [
  { name: 'width', type: 'number', description: 'Width of the chart in SVG user units.' },
  { name: 'height', type: 'number', description: 'Height of the chart in SVG user units.' },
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
    load: () => import('./examples/area.example').then((m) => m.AreaExample),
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
        default: '1.5',
        description: 'Space between circles.',
      },
      colors,
    ],
    load: () => import('./examples/bubble.example').then((m) => m.BubbleExample),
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
        default: 'about 100 ticks',
        description: 'Value between two ticks. Every fifth tick has a label.',
      },
    ],
    load: () => import('./examples/chord.example').then((m) => m.ChordExample),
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
    load: () => import('./examples/force-directed.example').then((m) => m.ForceDirectedExample),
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
    load: () => import('./examples/grouped-bar.example').then((m) => m.GroupedBarExample),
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
      { name: 'bins', type: 'number', default: '20', description: 'Approximate number of bins.' },
    ],
    load: () => import('./examples/histogram.example').then((m) => m.HistogramExample),
  },
  {
    id: 'line',
    title: 'Line',
    component: 'LineComponent',
    summary: 'Shows how one or more series change, usually over time.',
    inputs: [...size, ...seriesInputs],
    load: () => import('./examples/line.example').then((m) => m.LineExample),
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
        default: '10',
        description: 'Distance from the edge of the chart to the outer radius.',
      },
      {
        name: 'innerPadding',
        type: 'number',
        default: '100',
        description: 'Distance from the edge of the chart to the inner radius.',
      },
      colors,
    ],
    load: () => import('./examples/pie.example').then((m) => m.PieExample),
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
        default: '120',
        description: 'Space around the tree for the labels of the outermost nodes.',
      },
      colors,
    ],
    load: () => import('./examples/radial-tree.example').then((m) => m.RadialTreeExample),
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
    load: () => import('./examples/scatter.example').then((m) => m.ScatterExample),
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
        default: '0.05',
        description: 'Space between bars, as a fraction of their width.',
      },
    ],
    load: () => import('./examples/stacked-bar.example').then((m) => m.StackedBarExample),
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
    load: () => import('./examples/sunburst.example').then((m) => m.SunburstExample),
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
        default: '1',
        description: 'Space between rectangles.',
      },
      colors,
    ],
    load: () => import('./examples/treemap.example').then((m) => m.TreemapExample),
  },
];
