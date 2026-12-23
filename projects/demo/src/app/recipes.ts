import { Type } from '@angular/core';

export interface Recipe {
  /** Name of the file in `recipes`, without its extension. */
  file: string;
  title: string;
  description: string;
  load: () => Promise<Type<unknown>>;
}

const slots = 'Templates for marks, labels and tooltips';
const css = {
  title: 'Theme with CSS',
  description:
    'Colors are inherited from the page or set through a custom property. Marks in a slot can use any CSS, such as hover effects.',
};
const palette = 'Provide a palette';
const providePalette =
  'Every chart below the provider uses the colors. Provide them in your application config to theme the whole site.';
const bindPalette = 'This chart has its own default colors, so bind the provided ones to it.';
const fillPalette =
  'This chart draws all marks in the same color. A mark slot can use the provided ones.';
const update = {
  title: 'Update the data with signals',
  description: 'Charts follow their inputs, so there is no method to call.',
};

/** By the id of the chart. */
export const recipes: Record<string, Recipe[]> = {
  area: [
    {
      file: 'area.slots',
      title: slots,
      description:
        'Click an area to highlight and label it. The ticks show short years and millions.',
      load: () => import('./recipes/area.slots').then((m) => m.AreaSlots),
    },
    {
      file: 'area.css',
      ...css,
      load: () => import('./recipes/area.css').then((m) => m.AreaCss),
    },
    {
      file: 'area.palette',
      title: palette,
      description: providePalette,
      load: () => import('./recipes/area.palette').then((m) => m.AreaPalette),
    },
    {
      file: 'area.update',
      ...update,
      load: () => import('./recipes/area.update').then((m) => m.AreaUpdate),
    },
  ],
  bubble: [
    {
      file: 'bubble.slots',
      title: slots,
      description: 'Rings around the bubbles, two lines of text, and a tooltip.',
      load: () => import('./recipes/bubble.slots').then((m) => m.BubbleSlots),
    },
    {
      file: 'bubble.css',
      ...css,
      load: () => import('./recipes/bubble.css').then((m) => m.BubbleCss),
    },
    {
      file: 'bubble.palette',
      title: palette,
      description: providePalette,
      load: () => import('./recipes/bubble.palette').then((m) => m.BubblePalette),
    },
    {
      file: 'bubble.update',
      ...update,
      load: () => import('./recipes/bubble.update').then((m) => m.BubbleUpdate),
    },
  ],
  chord: [
    {
      file: 'chord.slots',
      title: slots,
      description:
        'The names of the cities as labels. Hovering a city highlights where its people went.',
      load: () => import('./recipes/chord.slots').then((m) => m.ChordSlots),
    },
    {
      file: 'chord.css',
      ...css,
      load: () => import('./recipes/chord.css').then((m) => m.ChordCss),
    },
    {
      file: 'chord.palette',
      title: palette,
      description: bindPalette,
      load: () => import('./recipes/chord.palette').then((m) => m.ChordPalette),
    },
    {
      file: 'chord.update',
      ...update,
      load: () => import('./recipes/chord.update').then((m) => m.ChordUpdate),
    },
  ],
  'force-directed': [
    {
      file: 'force-directed.slots',
      title: slots,
      description: 'Sizes nodes by their number of links, and names them.',
      load: () => import('./recipes/force-directed.slots').then((m) => m.ForceDirectedSlots),
    },
    {
      file: 'force-directed.css',
      ...css,
      load: () => import('./recipes/force-directed.css').then((m) => m.ForceDirectedCss),
    },
    {
      file: 'force-directed.palette',
      title: palette,
      description: providePalette,
      load: () => import('./recipes/force-directed.palette').then((m) => m.ForceDirectedPalette),
    },
    {
      file: 'force-directed.update',
      ...update,
      load: () => import('./recipes/force-directed.update').then((m) => m.ForceDirectedUpdate),
    },
  ],
  'grouped-bar': [
    {
      file: 'grouped-bar.slots',
      title: slots,
      description:
        'Rounded bars that can be selected, with their value on top, and custom ticks on both axes.',
      load: () => import('./recipes/grouped-bar.slots').then((m) => m.GroupedBarSlots),
    },
    {
      file: 'grouped-bar.css',
      ...css,
      load: () => import('./recipes/grouped-bar.css').then((m) => m.GroupedBarCss),
    },
    {
      file: 'grouped-bar.palette',
      title: palette,
      description: bindPalette,
      load: () => import('./recipes/grouped-bar.palette').then((m) => m.GroupedBarPalette),
    },
    {
      file: 'grouped-bar.update',
      ...update,
      load: () => import('./recipes/grouped-bar.update').then((m) => m.GroupedBarUpdate),
    },
  ],
  histogram: [
    {
      file: 'histogram.slots',
      title: slots,
      description: 'Colors the bins by their range, and lists the values in a tooltip.',
      load: () => import('./recipes/histogram.slots').then((m) => m.HistogramSlots),
    },
    {
      file: 'histogram.css',
      ...css,
      load: () => import('./recipes/histogram.css').then((m) => m.HistogramCss),
    },
    {
      file: 'histogram.palette',
      title: palette,
      description: fillPalette,
      load: () => import('./recipes/histogram.palette').then((m) => m.HistogramPalette),
    },
    {
      file: 'histogram.update',
      ...update,
      load: () => import('./recipes/histogram.update').then((m) => m.HistogramUpdate),
    },
  ],
  line: [
    {
      file: 'line.slots',
      title: slots,
      description:
        'Hovering a line fades the others and labels its last value. The ticks show short years and percentages.',
      load: () => import('./recipes/line.slots').then((m) => m.LineSlots),
    },
    {
      file: 'line.css',
      ...css,
      load: () => import('./recipes/line.css').then((m) => m.LineCss),
    },
    {
      file: 'line.palette',
      title: palette,
      description: providePalette,
      load: () => import('./recipes/line.palette').then((m) => m.LinePalette),
    },
    {
      file: 'line.update',
      ...update,
      load: () => import('./recipes/line.update').then((m) => m.LineUpdate),
    },
  ],
  pie: [
    {
      file: 'pie.slots',
      title: slots,
      description:
        'Icons and percentages as labels, a tooltip with the origin of the fruit, and dimming of the other slices while hovering.',
      load: () => import('./recipes/pie.slots').then((m) => m.PieSlots),
    },
    { file: 'pie.css', ...css, load: () => import('./recipes/pie.css').then((m) => m.PieCss) },
    {
      file: 'pie.palette',
      title: palette,
      description: providePalette,
      load: () => import('./recipes/pie.palette').then((m) => m.PiePalette),
    },
    {
      file: 'pie.update',
      ...update,
      load: () => import('./recipes/pie.update').then((m) => m.PieUpdate),
    },
  ],
  'radial-tree': [
    {
      file: 'radial-tree.slots',
      title: slots,
      description: 'Tells branches from leaves, and shows the path in a tooltip.',
      load: () => import('./recipes/radial-tree.slots').then((m) => m.RadialTreeSlots),
    },
    {
      file: 'radial-tree.css',
      ...css,
      load: () => import('./recipes/radial-tree.css').then((m) => m.RadialTreeCss),
    },
    {
      file: 'radial-tree.palette',
      title: palette,
      description: providePalette,
      load: () => import('./recipes/radial-tree.palette').then((m) => m.RadialTreePalette),
    },
    {
      file: 'radial-tree.update',
      ...update,
      load: () => import('./recipes/radial-tree.update').then((m) => m.RadialTreeUpdate),
    },
  ],
  scatter: [
    {
      file: 'scatter.slots',
      title: slots,
      description: 'Sizes the points, names some of them, and adds units to the axes.',
      load: () => import('./recipes/scatter.slots').then((m) => m.ScatterSlots),
    },
    {
      file: 'scatter.css',
      ...css,
      load: () => import('./recipes/scatter.css').then((m) => m.ScatterCss),
    },
    {
      file: 'scatter.palette',
      title: palette,
      description: fillPalette,
      load: () => import('./recipes/scatter.palette').then((m) => m.ScatterPalette),
    },
    {
      file: 'scatter.update',
      ...update,
      load: () => import('./recipes/scatter.update').then((m) => m.ScatterUpdate),
    },
  ],
  'stacked-bar': [
    {
      file: 'stacked-bar.slots',
      title: slots,
      description:
        'Rounded bars that can be selected, with text inside, and custom ticks on both axes.',
      load: () => import('./recipes/stacked-bar.slots').then((m) => m.StackedBarSlots),
    },
    {
      file: 'stacked-bar.css',
      ...css,
      load: () => import('./recipes/stacked-bar.css').then((m) => m.StackedBarCss),
    },
    {
      file: 'stacked-bar.palette',
      title: palette,
      description: bindPalette,
      load: () => import('./recipes/stacked-bar.palette').then((m) => m.StackedBarPalette),
    },
    {
      file: 'stacked-bar.update',
      ...update,
      load: () => import('./recipes/stacked-bar.update').then((m) => m.StackedBarUpdate),
    },
  ],
  sunburst: [
    {
      file: 'sunburst.slots',
      title: slots,
      description:
        'Labels where there is room, and a button that zooms out by setting the focus of the chart.',
      load: () => import('./recipes/sunburst.slots').then((m) => m.SunburstSlots),
    },
    {
      file: 'sunburst.css',
      ...css,
      load: () => import('./recipes/sunburst.css').then((m) => m.SunburstCss),
    },
    {
      file: 'sunburst.palette',
      title: palette,
      description: providePalette,
      load: () => import('./recipes/sunburst.palette').then((m) => m.SunburstPalette),
    },
    {
      file: 'sunburst.update',
      ...update,
      load: () => import('./recipes/sunburst.update').then((m) => m.SunburstUpdate),
    },
  ],
  treemap: [
    {
      file: 'treemap.slots',
      title: slots,
      description: 'Rounded rectangles with two lines of text, and the path in a tooltip.',
      load: () => import('./recipes/treemap.slots').then((m) => m.TreemapSlots),
    },
    {
      file: 'treemap.css',
      ...css,
      load: () => import('./recipes/treemap.css').then((m) => m.TreemapCss),
    },
    {
      file: 'treemap.palette',
      title: palette,
      description: providePalette,
      load: () => import('./recipes/treemap.palette').then((m) => m.TreemapPalette),
    },
    {
      file: 'treemap.update',
      ...update,
      load: () => import('./recipes/treemap.update').then((m) => m.TreemapUpdate),
    },
  ],
};
