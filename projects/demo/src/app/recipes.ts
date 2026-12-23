import { Type } from '@angular/core';

export interface Recipe {
  /** Path of the source, without its extension. */
  file: string;
  title: string;
  description: string;
  load: () => Promise<Type<unknown>>;
}

const slots = 'Custom templates';
const css = {
  title: 'CSS theme',
  description:
    'Set colors and spacing with custom properties, size and font with regular CSS, and hover states directly on marks.',
};
const update = {
  title: 'Live data',
  description:
    'Charts update automatically when their signal inputs change, with no imperative calls.',
};

/** By the id of the chart. */
export const recipes: Record<string, Recipe[]> = {
  area: [
    {
      file: 'recipes/area.slots',
      title: slots,
      description: 'Click to highlight and label an area, with short year and million ticks.',
      load: () => import('./recipes/area.slots').then((m) => m.AreaSlots),
    },
    {
      file: 'recipes/area.css',
      ...css,
      load: () => import('./recipes/area.css').then((m) => m.AreaCss),
    },
    {
      file: 'recipes/area.update',
      ...update,
      load: () => import('./recipes/area.update').then((m) => m.AreaUpdate),
    },
  ],
  bar: [
    {
      file: 'recipes/bar.slots',
      title: slots,
      description:
        'Horizontal bars with a class to highlight a group, value labels, and a button to sort.',
      load: () => import('./recipes/bar.slots').then((m) => m.BarSlots),
    },
    {
      file: 'recipes/bar.css',
      ...css,
      load: () => import('./recipes/bar.css').then((m) => m.BarCss),
    },
    {
      file: 'recipes/bar.update',
      ...update,
      load: () => import('./recipes/bar.update').then((m) => m.BarUpdate),
    },
  ],
  bubble: [
    {
      file: 'recipes/bubble.slots',
      title: slots,
      description: 'Outer rings, two-line labels, and custom tooltips.',
      load: () => import('./recipes/bubble.slots').then((m) => m.BubbleSlots),
    },
    {
      file: 'recipes/bubble.css',
      ...css,
      load: () => import('./recipes/bubble.css').then((m) => m.BubbleCss),
    },
    {
      file: 'recipes/bubble.update',
      ...update,
      load: () => import('./recipes/bubble.update').then((m) => m.BubbleUpdate),
    },
  ],
  chord: [
    {
      file: 'recipes/chord.slots',
      title: slots,
      description: 'City labels with hover highlighting for outgoing flows.',
      load: () => import('./recipes/chord.slots').then((m) => m.ChordSlots),
    },
    {
      file: 'recipes/chord.css',
      ...css,
      load: () => import('./recipes/chord.css').then((m) => m.ChordCss),
    },
    {
      file: 'recipes/chord.update',
      ...update,
      load: () => import('./recipes/chord.update').then((m) => m.ChordUpdate),
    },
  ],
  'force-directed': [
    {
      file: 'recipes/force-directed.slots',
      title: slots,
      description: 'Node size scaled by link count, with name labels.',
      load: () => import('./recipes/force-directed.slots').then((m) => m.ForceDirectedSlots),
    },
    {
      file: 'recipes/force-directed.css',
      ...css,
      load: () => import('./recipes/force-directed.css').then((m) => m.ForceDirectedCss),
    },
    {
      file: 'recipes/force-directed.update',
      ...update,
      load: () => import('./recipes/force-directed.update').then((m) => m.ForceDirectedUpdate),
    },
  ],
  'grouped-bar': [
    {
      file: 'recipes/grouped-bar.slots',
      title: slots,
      description:
        'Selectable rounded bars, value labels, custom ticks, and a target reference line.',
      load: () => import('./recipes/grouped-bar.slots').then((m) => m.GroupedBarSlots),
    },
    {
      file: 'recipes/grouped-bar.css',
      ...css,
      load: () => import('./recipes/grouped-bar.css').then((m) => m.GroupedBarCss),
    },
    {
      file: 'recipes/grouped-bar.update',
      ...update,
      load: () => import('./recipes/grouped-bar.update').then((m) => m.GroupedBarUpdate),
    },
  ],
  histogram: [
    {
      file: 'recipes/histogram.slots',
      title: slots,
      description: 'Bins colored by range, with value lists in tooltips.',
      load: () => import('./recipes/histogram.slots').then((m) => m.HistogramSlots),
    },
    {
      file: 'recipes/histogram.css',
      ...css,
      load: () => import('./recipes/histogram.css').then((m) => m.HistogramCss),
    },
    {
      file: 'recipes/histogram.update',
      ...update,
      load: () => import('./recipes/histogram.update').then((m) => m.HistogramUpdate),
    },
  ],
  line: [
    {
      file: 'recipes/line.slots',
      title: slots,
      description:
        'Hover dims other series and labels the end value. Includes formatted ticks and a chart title.',
      load: () => import('./recipes/line.slots').then((m) => m.LineSlots),
    },
    {
      file: 'recipes/line.crosshair',
      title: 'Crosshair',
      description: 'Move over the lines to compare every city in one month, with HTML of your own.',
      load: () => import('./recipes/line.crosshair').then((m) => m.LineCrosshair),
    },
    {
      file: 'recipes/line.css',
      ...css,
      load: () => import('./recipes/line.css').then((m) => m.LineCss),
    },
    {
      file: 'recipes/line.update',
      ...update,
      load: () => import('./recipes/line.update').then((m) => m.LineUpdate),
    },
  ],
  pie: [
    {
      file: 'recipes/pie.slots',
      title: slots,
      description: 'Icon and percent labels, origin tooltips, and hover dimming.',
      load: () => import('./recipes/pie.slots').then((m) => m.PieSlots),
    },
    {
      file: 'recipes/pie.css',
      ...css,
      load: () => import('./recipes/pie.css').then((m) => m.PieCss),
    },
    {
      file: 'recipes/pie.update',
      ...update,
      load: () => import('./recipes/pie.update').then((m) => m.PieUpdate),
    },
  ],
  radar: [
    {
      file: 'recipes/radar.slots',
      title: slots,
      description:
        'Hover dims the other shape and names its best side. Includes icons and fewer ring labels.',
      load: () => import('./recipes/radar.slots').then((m) => m.RadarSlots),
    },
    {
      file: 'recipes/radar.css',
      ...css,
      load: () => import('./recipes/radar.css').then((m) => m.RadarCss),
    },
    {
      file: 'recipes/radar.update',
      ...update,
      load: () => import('./recipes/radar.update').then((m) => m.RadarUpdate),
    },
  ],
  'radial-tree': [
    {
      file: 'recipes/radial-tree.slots',
      title: slots,
      description: 'Distinguishes branches from leaves, with full path tooltips.',
      load: () => import('./recipes/radial-tree.slots').then((m) => m.RadialTreeSlots),
    },
    {
      file: 'recipes/radial-tree.css',
      ...css,
      load: () => import('./recipes/radial-tree.css').then((m) => m.RadialTreeCss),
    },
    {
      file: 'recipes/radial-tree.update',
      ...update,
      load: () => import('./recipes/radial-tree.update').then((m) => m.RadialTreeUpdate),
    },
  ],
  scatter: [
    {
      file: 'recipes/scatter.slots',
      title: slots,
      description: 'Variable point sizes, selective labels, and axis units.',
      load: () => import('./recipes/scatter.slots').then((m) => m.ScatterSlots),
    },
    {
      file: 'recipes/scatter.css',
      ...css,
      load: () => import('./recipes/scatter.css').then((m) => m.ScatterCss),
    },
    {
      file: 'recipes/scatter.update',
      ...update,
      load: () => import('./recipes/scatter.update').then((m) => m.ScatterUpdate),
    },
  ],
  'stacked-bar': [
    {
      file: 'recipes/stacked-bar.slots',
      title: slots,
      description: 'Selectable rounded bars with inner labels and custom axis ticks.',
      load: () => import('./recipes/stacked-bar.slots').then((m) => m.StackedBarSlots),
    },
    {
      file: 'recipes/stacked-bar.css',
      ...css,
      load: () => import('./recipes/stacked-bar.css').then((m) => m.StackedBarCss),
    },
    {
      file: 'recipes/stacked-bar.update',
      ...update,
      load: () => import('./recipes/stacked-bar.update').then((m) => m.StackedBarUpdate),
    },
  ],
  sunburst: [
    {
      file: 'recipes/sunburst.slots',
      title: slots,
      description: 'Conditional labels based on arc width, plus a zoom-out button.',
      load: () => import('./recipes/sunburst.slots').then((m) => m.SunburstSlots),
    },
    {
      file: 'recipes/sunburst.css',
      ...css,
      load: () => import('./recipes/sunburst.css').then((m) => m.SunburstCss),
    },
    {
      file: 'recipes/sunburst.update',
      ...update,
      load: () => import('./recipes/sunburst.update').then((m) => m.SunburstUpdate),
    },
  ],
  treemap: [
    {
      file: 'recipes/treemap.slots',
      title: slots,
      description: 'Rounded tiles with two-line labels and path tooltips.',
      load: () => import('./recipes/treemap.slots').then((m) => m.TreemapSlots),
    },
    {
      file: 'recipes/treemap.css',
      ...css,
      load: () => import('./recipes/treemap.css').then((m) => m.TreemapCss),
    },
    {
      file: 'recipes/treemap.update',
      ...update,
      load: () => import('./recipes/treemap.update').then((m) => m.TreemapUpdate),
    },
  ],
};
