import { ChartDocs, charts } from './charts';
import { Recipe, recipe, recipesOf } from './recipes';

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
    recipe(`examples/${chart.id}.example`, 'Default', chart.caption, chart.load),
    ...recipesOf(chart.id),
  ],
}));

const made: Recipe[] = [
  recipe(
    'story/planets/6-solar-system',
    'Solar system',
    'Planets on a logarithmic distance scale, animated with CSS orbits.',
    () => import('./story/planets/6-solar-system'),
  ),
  recipe(
    'story/daylight/6-daylight',
    'Daylight',
    'Day, twilight, and night for every day of the year, from the Arctic to the equator.',
    () => import('./story/daylight/6-daylight'),
  ),
  recipe(
    'story/air/6-carbon-dioxide',
    'Carbon dioxide',
    'One line for each year since 1958. CSS shades them by age and draws them in order.',
    () => import('./story/air/6-carbon-dioxide'),
  ),
  recipe(
    'examples/bar-race.example',
    'Bar chart race',
    'Press play or drag the slider. A signal picks the month, and CSS transitions move the bars.',
    () => import('./examples/bar-race.example'),
  ),
  recipe(
    'examples/drag.example',
    'Draggable line',
    'Drag the points to change the plan. The line and the total are computed from one signal.',
    () => import('./examples/drag.example'),
  ),
  recipe(
    'examples/activity-rings.example',
    'Activity rings',
    'Three SVG circles bound to range inputs. A CSS transition fills the rings.',
    () => import('./examples/activity-rings.example'),
  ),
  recipe(
    'examples/ridgeline.example',
    'Ridgeline plot',
    'Overlapping areas share one SVG gradient, so a color is the same temperature in every row.',
    () => import('./examples/ridgeline.example'),
  ),
  recipe(
    'examples/bump.example',
    'Bump chart',
    'Rankings over time with d3-shape bump curves. Hover a team to follow it, with CSS alone.',
    () => import('./examples/bump.example'),
  ),
  recipe(
    'examples/calendar.example',
    'Calendar heatmap',
    'A year of days in two band scales, for weeks and weekdays.',
    () => import('./examples/calendar.example'),
  ),
  recipe(
    'examples/candlestick.example',
    'Candlestick chart',
    'Open, high, low, and close prices. Hollow candles rise, and filled ones fall.',
    () => import('./examples/candlestick.example'),
  ),
  recipe(
    'examples/sparkline.example',
    'Sparklines in a table',
    'svg[ngvzPlot] embeds directly inside standard HTML table cells.',
    () => import('./examples/sparkline.example'),
  ),
  recipe(
    'examples/lollipop.example',
    'Lollipop chart',
    'Toggle the sort order, and CSS transitions move the points to their new positions.',
    () => import('./examples/lollipop.example'),
  ),
  recipe(
    'examples/heatmap.example',
    'Heatmap',
    'Two band scales, a custom tooltip, and automatic axis tick thinning.',
    () => import('./examples/heatmap.example'),
  ),
  recipe(
    'examples/box-plot.example',
    'Box plot',
    'D3 computes quartiles; negative tickSize draws plot-wide grid lines.',
    () => import('./examples/box-plot.example'),
  ),
  recipe(
    'examples/beeswarm.example',
    'Beeswarm',
    'Car mpg values spaced by D3 force inside a computed() signal that tracks plot size.',
    () => import('./examples/beeswarm.example'),
  ),
  recipe(
    'examples/icicle.example',
    'Zoomable icicle',
    'Click a node to zoom by updating scale domains; CSS animates the layout.',
    () => import('./examples/icicle.example'),
  ),
];

/** Charts made of the parts of the package, in a template. */
export const composed: Entry[] = made.map((look) => ({
  id: look.file.replace(/^.*\/(?:\d-)?(.*?)(\.example)?$/, '$1'),
  title: look.title,
  summary: look.description,
  looks: [look],
}));

export const gallery: Entry[] = [...packaged, ...composed];
