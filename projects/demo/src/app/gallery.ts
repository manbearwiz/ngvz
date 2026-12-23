import { ChartDocs, charts } from './charts';
import { Recipe } from './recipes';

/** Something to open in the studio. */
export interface Entry {
  id: string;
  title: string;
  summary: string;
  /** Documentation, if it is a chart of the package. */
  chart?: ChartDocs;
  /** Versions to start from. */
  looks: Recipe[];
}

/** Charts of the package. */
export const packaged: Entry[] = charts.map((chart) => ({
  id: chart.id,
  title: chart.title,
  summary: chart.summary,
  chart,
  looks: [
    {
      file: `examples/${chart.id}.example`,
      title: 'Default',
      description: chart.caption,
      load: chart.load,
    },
    ...chart.recipes,
  ],
}));

const made: Recipe[] = [
  {
    file: 'story/5-own',
    title: 'Solar system',
    description: 'Planets on a logarithmic distance scale, animated with CSS orbits.',
    load: () => import('./story/5-own').then((m) => m.OwnStep),
  },
  {
    file: 'examples/crosshair.example',
    title: 'Crosshair',
    description: 'Move over the lines to compare every city in one month.',
    load: () => import('./examples/crosshair.example').then((m) => m.CrosshairExample),
  },
  {
    file: 'examples/bar-race.example',
    title: 'Bar chart race',
    description:
      'Press play or drag the slider. A signal picks the month, and CSS transitions move the bars.',
    load: () => import('./examples/bar-race.example').then((m) => m.BarRaceExample),
  },
  {
    file: 'examples/drag.example',
    title: 'Draggable line',
    description:
      'Drag the points to change the plan. The line and the total are computed from one signal.',
    load: () => import('./examples/drag.example').then((m) => m.DragExample),
  },
  {
    file: 'examples/activity-rings.example',
    title: 'Activity rings',
    description: 'Three SVG circles bound to range inputs. A CSS transition fills the rings.',
    load: () => import('./examples/activity-rings.example').then((m) => m.ActivityRingsExample),
  },
  {
    file: 'examples/ridgeline.example',
    title: 'Ridgeline plot',
    description:
      'Overlapping areas share one SVG gradient, so a color is the same temperature in every row.',
    load: () => import('./examples/ridgeline.example').then((m) => m.RidgelineExample),
  },
  {
    file: 'examples/bump.example',
    title: 'Bump chart',
    description:
      'Rankings over time with d3-shape bump curves. Hover a team to follow it, with CSS alone.',
    load: () => import('./examples/bump.example').then((m) => m.BumpExample),
  },
  {
    file: 'examples/calendar.example',
    title: 'Calendar heatmap',
    description: 'A year of days in two band scales, for weeks and weekdays.',
    load: () => import('./examples/calendar.example').then((m) => m.CalendarExample),
  },
  {
    file: 'examples/candlestick.example',
    title: 'Candlestick chart',
    description: 'Open, high, low, and close prices. Hollow candles rise, and filled ones fall.',
    load: () => import('./examples/candlestick.example').then((m) => m.CandlestickExample),
  },
  {
    file: 'examples/radar.example',
    title: 'Radar chart',
    description: 'Compares ratings on six axes with d3-shape radial lines.',
    load: () => import('./examples/radar.example').then((m) => m.RadarExample),
  },
  {
    file: 'examples/bar.example',
    title: 'Bar chart',
    description: 'One <rect> and label per item, with a class binding to highlight the leader.',
    load: () => import('./examples/bar.example').then((m) => m.BarExample),
  },
  {
    file: 'examples/sparkline.example',
    title: 'Sparklines in a table',
    description: 'svg[ngvzPlot] embeds directly inside standard HTML table cells.',
    load: () => import('./examples/sparkline.example').then((m) => m.SparklineExample),
  },
  {
    file: 'examples/lollipop.example',
    title: 'Lollipop chart',
    description:
      'Toggle the sort order, and CSS transitions move the points to their new positions.',
    load: () => import('./examples/lollipop.example').then((m) => m.LollipopExample),
  },
  {
    file: 'examples/heatmap.example',
    title: 'Heatmap',
    description: 'Two band scales, a custom tooltip, and automatic axis tick thinning.',
    load: () => import('./examples/heatmap.example').then((m) => m.HeatmapExample),
  },
  {
    file: 'examples/box-plot.example',
    title: 'Box plot',
    description: 'D3 computes quartiles; negative tickSize draws plot-wide grid lines.',
    load: () => import('./examples/box-plot.example').then((m) => m.BoxPlotExample),
  },
  {
    file: 'examples/beeswarm.example',
    title: 'Beeswarm',
    description:
      'Car mpg values spaced by D3 force inside a computed() signal that tracks plot size.',
    load: () => import('./examples/beeswarm.example').then((m) => m.BeeswarmExample),
  },
  {
    file: 'examples/icicle.example',
    title: 'Zoomable icicle',
    description: 'Click a node to zoom by updating scale domains; CSS animates the layout.',
    load: () => import('./examples/icicle.example').then((m) => m.IcicleExample),
  },
];

/** Charts made of the parts of the package, in a template. */
export const composed: Entry[] = made.map((look) => ({
  id: look.file.replace(/^.*\/(.*?)(\.example)?$/, '$1').replace('5-own', 'solar-system'),
  title: look.title,
  summary: look.description,
  looks: [look],
}));

export const gallery: Entry[] = [...packaged, ...composed];
