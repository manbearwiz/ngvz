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
      title: 'Example',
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
    description:
      'Planets by their distance from the sun, on a logarithmic scale. CSS moves them around it.',
    load: () => import('./story/5-own').then((m) => m.OwnStep),
  },
  {
    file: 'examples/bar.example',
    title: 'Bar chart',
    description:
      'A rectangle and a label per item. A class highlights the winner, like anywhere else in Angular.',
    load: () => import('./examples/bar.example').then((m) => m.BarExample),
  },
  {
    file: 'examples/sparkline.example',
    title: 'Sparklines in a table',
    description: 'A plot is an element like any other, so it fits in the cells of a regular table.',
    load: () => import('./examples/sparkline.example').then((m) => m.SparklineExample),
  },
  {
    file: 'examples/lollipop.example',
    title: 'Lollipop chart',
    description:
      'The checkbox sorts the players. The template only knows where they are, and a CSS transition moves them there.',
    load: () => import('./examples/lollipop.example').then((m) => m.LollipopExample),
  },
  {
    file: 'examples/heatmap.example',
    title: 'Heatmap',
    description: 'Two band scales and a tooltip. The axis leaves out hours that do not fit.',
    load: () => import('./examples/heatmap.example').then((m) => m.HeatmapExample),
  },
  {
    file: 'examples/box-plot.example',
    title: 'Box plot',
    description: 'D3 calculates the quartiles, and ticks as long as the plot make a grid.',
    load: () => import('./examples/box-plot.example').then((m) => m.BoxPlotExample),
  },
  {
    file: 'examples/beeswarm.example',
    title: 'Beeswarm',
    description:
      'Cars by miles per gallon. D3 pushes the dots apart, and the layout is a computed signal, so it follows the size of the plot.',
    load: () => import('./examples/beeswarm.example').then((m) => m.BeeswarmExample),
  },
  {
    file: 'examples/icicle.example',
    title: 'Zoomable icicle',
    description:
      'Click a folder to zoom in, and again to zoom out. That only changes the domains of the scales, and CSS animates the rest.',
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
