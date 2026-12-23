import { Type } from '@angular/core';

export interface Recipe {
  /** Path of the source, without its extension. */
  file: string;
  title: string;
  description: string;
  load: () => Promise<Type<unknown>>;
}

const slots = 'Templates for marks, labels and tooltips';
const css = {
  title: 'Theme with CSS',
  description:
    'Custom properties set the colors and the spacing of a chart, or of the whole page. Its size, font and text color are regular CSS. Marks in a slot can use any CSS, such as hover effects.',
};
const update = {
  title: 'Update the data with signals',
  description: 'Charts follow their inputs, so there is no method to call.',
};

/** By the id of the chart. */
export const recipes: Record<string, Recipe[]> = {
  area: [
    {
      file: 'recipes/area.slots',
      title: slots,
      description:
        'Click an area to highlight and label it. The ticks show short years and millions.',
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
  bubble: [
    {
      file: 'recipes/bubble.slots',
      title: slots,
      description: 'Rings around the bubbles, two lines of text, and a tooltip.',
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
      description:
        'The names of the cities as labels. Hovering a city highlights where its people went.',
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
      description: 'Sizes nodes by their number of links, and names them.',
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
        'Rounded bars that can be selected, with their value on top, custom ticks on both axes, and a line at the target.',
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
      description: 'Colors the bins by their range, and lists the values in a tooltip.',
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
        'Hovering a line fades the others and labels its last value. The ticks show short years and percentages, and there is a title above the axis.',
      load: () => import('./recipes/line.slots').then((m) => m.LineSlots),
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
      description:
        'Icons and percentages as labels, a tooltip with the origin of the fruit, and dimming of the other slices while hovering.',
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
  'radial-tree': [
    {
      file: 'recipes/radial-tree.slots',
      title: slots,
      description: 'Tells branches from leaves, and shows the path in a tooltip.',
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
      description: 'Sizes the points, names some of them, and adds units to the axes.',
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
      description:
        'Rounded bars that can be selected, with text inside, and custom ticks on both axes.',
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
      description:
        'Labels where there is room, and a button that zooms out by setting the focus of the chart.',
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
      description: 'Rounded rectangles with two lines of text, and the path in a tooltip.',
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
