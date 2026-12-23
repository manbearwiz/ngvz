import { Type } from '@angular/core';
import { HikePlain } from './hike/1-plain';
import { HikeCss } from './hike/2-css';
import { HikeDetails } from './hike/3-details';
import { HikeMarks } from './hike/4-marks';
import { HikePlot } from './hike/5-plot';
import { MountainDay } from './hike/6-mountain-day';
import { PlainStep } from './planets/1-plain';
import { CssStep } from './planets/2-css';
import { MarksStep } from './planets/3-marks';
import { DetailsStep } from './planets/4-details';
import { PlotStep } from './planets/5-plot';
import { SolarSystem } from './planets/6-solar-system';

export interface Step {
  /** Path of the source, without its extension. */
  file: string;
  component: Type<unknown>;
  title: string;
  text: string;
}

/** Goes from the result back to a chart of one line, and then builds up to it. */
export interface Story {
  /** Where the result is in the studio. */
  id: string;
  title: string;
  steps: Step[];
}

const headline = 'Data visualizations that feel like Angular';

export const planets: Story = {
  id: 'solar-system',
  title: 'Solar system',
  steps: [
    {
      file: 'story/planets/6-solar-system',
      component: SolarSystem,
      title: headline,
      text: 'Templates draw marks, CSS handles style, and D3 only does the math. No options objects. This solar system is one short template. Scroll to see how it’s built.',
    },
    {
      file: 'story/planets/1-plain',
      component: PlainStep,
      title: 'Start with one element',
      text: 'Pass your data and get a scatter chart with axes, tooltips, and automatic resizing. Here are the planets plotted by distance from the sun and diameter.',
    },
    {
      file: 'story/planets/2-css',
      component: CssStep,
      title: 'Style with CSS',
      text: 'Charts inherit your page’s font, size, and color-scheme. A few CSS custom properties handle the palette and spacing.',
    },
    {
      file: 'story/planets/3-marks',
      component: MarksStep,
      title: 'Draw it your way',
      text: 'Swap the dots for any SVG you like. It’s fully typed, so you get autocomplete and errors as you write.',
    },
    {
      file: 'story/planets/4-details',
      component: DetailsStep,
      title: 'Add labels, ticks, and tooltips',
      text: 'Every detail is a typed template slot using standard pipes, @if, and bindings. Hover a planet to try the tooltip.',
    },
    {
      file: 'story/planets/5-plot',
      component: PlotStep,
      title: 'Swap the chart for a plot',
      text: 'Need more than a chart offers? Use the plot it’s made of, and write the @for yourself. A D3 log scale spreads the planets out from the sun, and each orbit is just a circle.',
    },
    {
      file: 'story/planets/6-solar-system',
      component: SolarSystem,
      title: 'Then invent your own',
      text: 'Move the sun to the middle and let CSS spin the planets. It’s still the same scale and the same loop, and now it’s a solar system.',
    },
  ],
};

export const hike: Story = {
  id: 'mountain-day',
  title: 'Mountain day',
  steps: [
    {
      file: 'story/hike/6-mountain-day',
      component: MountainDay,
      title: headline,
      text: 'Templates draw marks, CSS handles style, and D3 only does the math. This mountain is a chart of a hike. Point at it to change the time of day, and scroll to see how it’s built.',
    },
    {
      file: 'story/hike/1-plain',
      component: HikePlain,
      title: 'Start with one element',
      text: 'Pass your data and get an area chart with axes, tooltips, and automatic resizing. Here’s how high a hiker is at every hour of the day.',
    },
    {
      file: 'story/hike/2-css',
      component: HikeCss,
      title: 'Style with CSS',
      text: 'Nothing changed in the template. With a sunset behind it and a darker color, the chart already looks like the mountain it’s about.',
    },
    {
      file: 'story/hike/3-details',
      component: HikeDetails,
      title: 'Add ticks and a crosshair',
      text: 'Every detail is a typed template slot using standard pipes, @if, and bindings. Move along the ridge to follow the hike.',
    },
    {
      file: 'story/hike/4-marks',
      component: HikeMarks,
      title: 'Draw it your way',
      text: 'Swap the area for any SVG you like, such as a gradient with snow. Anything else you put in the chart can use its scales, like the flag and the tent.',
    },
    {
      file: 'story/hike/5-plot',
      component: HikePlot,
      title: 'Swap the chart for a plot',
      text: 'Need more than a chart offers? Use the plot it’s made of, and draw as many ridges as you like. The hiker follows your pointer with one signal.',
    },
    {
      file: 'story/hike/6-mountain-day',
      component: MountainDay,
      title: 'Then step inside',
      text: 'That signal is the time of day. It sets one CSS variable, the height of the sun, and CSS does the rest: the sky, the stars, the hills, and the headlamp.',
    },
  ],
};
