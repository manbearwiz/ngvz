import { Type } from '@angular/core';

export interface Recipe {
  /** Path of the source, without its extension. */
  file: string;
  title: string;
  description: string;
  load: () => Promise<Type<unknown>>;
}

/** Imports a file, whose only export is a component. */
export type Load = () => Promise<Record<string, Type<unknown>>>;

interface Files {
  /** What the one with custom templates shows. */
  description: string;
  slots: Load;
  crosshair?: Load;
  css: Load;
  update: Load;
}

/** By the id of the chart. */
const files: Record<string, Files> = {
  area: {
    description: 'Click to highlight and label an area, with short year and million ticks.',
    slots: () => import('./recipes/area.slots'),
    css: () => import('./recipes/area.css'),
    update: () => import('./recipes/area.update'),
  },
  bar: {
    description:
      'Horizontal bars with a class to highlight a group, value labels, and a button to sort.',
    slots: () => import('./recipes/bar.slots'),
    css: () => import('./recipes/bar.css'),
    update: () => import('./recipes/bar.update'),
  },
  bubble: {
    description: 'Outer rings, two-line labels, and custom tooltips.',
    slots: () => import('./recipes/bubble.slots'),
    css: () => import('./recipes/bubble.css'),
    update: () => import('./recipes/bubble.update'),
  },
  chord: {
    description: 'City labels with hover highlighting for outgoing flows.',
    slots: () => import('./recipes/chord.slots'),
    css: () => import('./recipes/chord.css'),
    update: () => import('./recipes/chord.update'),
  },
  'force-directed': {
    description: 'Node size scaled by link count, with name labels.',
    slots: () => import('./recipes/force-directed.slots'),
    css: () => import('./recipes/force-directed.css'),
    update: () => import('./recipes/force-directed.update'),
  },
  'grouped-bar': {
    description:
      'Selectable rounded bars, value labels, custom ticks, and a target reference line.',
    slots: () => import('./recipes/grouped-bar.slots'),
    css: () => import('./recipes/grouped-bar.css'),
    update: () => import('./recipes/grouped-bar.update'),
  },
  histogram: {
    description: 'Bins colored by range, with value lists in tooltips.',
    slots: () => import('./recipes/histogram.slots'),
    css: () => import('./recipes/histogram.css'),
    update: () => import('./recipes/histogram.update'),
  },
  line: {
    description:
      'Hover dims other series and labels the end value. Includes formatted ticks and a chart title.',
    slots: () => import('./recipes/line.slots'),
    crosshair: () => import('./recipes/line.crosshair'),
    css: () => import('./recipes/line.css'),
    update: () => import('./recipes/line.update'),
  },
  pie: {
    description: 'Icon and percent labels, origin tooltips, and hover dimming.',
    slots: () => import('./recipes/pie.slots'),
    css: () => import('./recipes/pie.css'),
    update: () => import('./recipes/pie.update'),
  },
  radar: {
    description:
      'Hover dims the other shape and names its best side. Includes icons and fewer ring labels.',
    slots: () => import('./recipes/radar.slots'),
    css: () => import('./recipes/radar.css'),
    update: () => import('./recipes/radar.update'),
  },
  'radial-tree': {
    description: 'Distinguishes branches from leaves, with full path tooltips.',
    slots: () => import('./recipes/radial-tree.slots'),
    css: () => import('./recipes/radial-tree.css'),
    update: () => import('./recipes/radial-tree.update'),
  },
  scatter: {
    description: 'Variable point sizes, selective labels, and axis units.',
    slots: () => import('./recipes/scatter.slots'),
    css: () => import('./recipes/scatter.css'),
    update: () => import('./recipes/scatter.update'),
  },
  'stacked-bar': {
    description: 'Selectable rounded bars with inner labels and custom axis ticks.',
    slots: () => import('./recipes/stacked-bar.slots'),
    css: () => import('./recipes/stacked-bar.css'),
    update: () => import('./recipes/stacked-bar.update'),
  },
  sunburst: {
    description: 'Conditional labels based on arc width, plus a zoom-out button.',
    slots: () => import('./recipes/sunburst.slots'),
    css: () => import('./recipes/sunburst.css'),
    update: () => import('./recipes/sunburst.update'),
  },
  treemap: {
    description: 'Rounded tiles with two-line labels and path tooltips.',
    slots: () => import('./recipes/treemap.slots'),
    css: () => import('./recipes/treemap.css'),
    update: () => import('./recipes/treemap.update'),
  },
};

export function recipe(file: string, title: string, description: string, load: Load): Recipe {
  return { file, title, description, load: async () => Object.values(await load())[0] };
}

/** Other versions of the example of a chart. */
export function recipesOf(id: string): Recipe[] {
  const { description, slots, crosshair, css, update } = files[id];
  const file = `recipes/${id}`;
  return [
    recipe(`${file}.slots`, 'Custom templates', description, slots),
    ...(crosshair
      ? [
          recipe(
            `${file}.crosshair`,
            'Crosshair',
            'Move over the lines to compare every city in one month, with HTML of your own.',
            crosshair,
          ),
        ]
      : []),
    recipe(
      `${file}.css`,
      'CSS theme',
      'Set colors and spacing with custom properties, size and font with regular CSS, and hover states directly on marks.',
      css,
    ),
    recipe(
      `${file}.update`,
      'Live data',
      'Charts update automatically when their signal inputs change, with no imperative calls.',
      update,
    ),
  ];
}
