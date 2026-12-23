import { Type } from '@angular/core';
import { AirPlain } from './air/1-plain';
import { AirCss } from './air/2-css';
import { AirDetails } from './air/3-details';
import { AirMarks } from './air/4-marks';
import { AirPlot } from './air/5-plot';
import { CarbonDioxide } from './air/6-carbon-dioxide';
import { DaylightPlain } from './daylight/1-plain';
import { DaylightCss } from './daylight/2-css';
import { DaylightDetails } from './daylight/3-details';
import { DaylightMarks } from './daylight/4-marks';
import { DaylightPlot } from './daylight/5-plot';
import { Daylight } from './daylight/6-daylight';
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

export const daylight: Story = {
  id: 'daylight',
  title: 'Daylight',
  steps: [
    {
      file: 'story/daylight/6-daylight',
      component: Daylight,
      title: headline,
      text: 'Templates draw marks, CSS handles style, and D3 only does the math. Every column here is one day, from midnight to midnight. Point at a city or a day, and scroll to see how it’s built.',
    },
    {
      file: 'story/daylight/1-plain',
      component: DaylightPlain,
      title: 'Start with one element',
      text: 'Pass your data and get an area chart with axes, tooltips, and automatic resizing. Here are the hours of daylight in Oslo for every day of the year.',
    },
    {
      file: 'story/daylight/2-css',
      component: DaylightCss,
      title: 'Style with CSS',
      text: 'Charts inherit your page’s font, size, and color-scheme. A softer text color and one custom property for the area, and it already looks like daylight.',
    },
    {
      file: 'story/daylight/3-details',
      component: DaylightDetails,
      title: 'Add ticks and a crosshair',
      text: 'Every detail is a typed template slot using standard pipes, @if, and bindings. Move across the year to read any day.',
    },
    {
      file: 'story/daylight/4-marks',
      component: DaylightMarks,
      title: 'Point out what matters',
      text: 'Swap the area for any SVG you like, and write notes right where they belong. Oslo’s longest day has three times the light of its shortest.',
    },
    {
      file: 'story/daylight/5-plot',
      component: DaylightPlot,
      title: 'Swap the chart for a plot',
      text: 'Need more than a chart offers? Use the plot it’s made of. The same hours now run from sunrise to sunset, with noon in the middle and night around them.',
    },
    {
      file: 'story/daylight/6-daylight',
      component: Daylight,
      title: 'Then travel the world',
      text: 'Add three shades of twilight and a few cities. Point at one, and CSS moves the light there: even days in Singapore, and a summer without sunsets in Tromsø.',
    },
  ],
};

export const carbonDioxide: Story = {
  id: 'carbon-dioxide',
  title: 'Carbon dioxide',
  steps: [
    {
      file: 'story/air/6-carbon-dioxide',
      component: CarbonDioxide,
      title: headline,
      text: 'Templates draw marks, CSS handles style, and D3 only does the math. Every line here is one year of carbon dioxide in the air. Point at one to see its year, and scroll to see how it’s built.',
    },
    {
      file: 'story/air/1-plain',
      component: AirPlain,
      title: 'Start with one element',
      text: 'Pass your data and get a line chart with axes, tooltips, and automatic resizing. Here is the carbon dioxide in the air above Hawaii for every month since 1958, from NOAA’s records.',
    },
    {
      file: 'story/air/2-css',
      component: AirCss,
      title: 'Style with CSS',
      text: 'Charts inherit your page’s font, size, and color-scheme. A softer text color and one custom property for the line are enough to set the tone.',
    },
    {
      file: 'story/air/3-details',
      component: AirDetails,
      title: 'Add ticks and a crosshair',
      text: 'Every detail is a typed template slot using standard pipes, @if, and bindings. Move along the line to read any month.',
    },
    {
      file: 'story/air/4-marks',
      component: AirMarks,
      title: 'Point out what matters',
      text: 'Swap the line for any SVG you like, and write notes right where they belong. The small waves are the seasons: plants take in carbon dioxide every summer, and give it back every winter.',
    },
    {
      file: 'story/air/5-plot',
      component: AirPlot,
      title: 'Swap the chart for a plot',
      text: 'Need more than a chart offers? Use the plot it’s made of, and write the @for yourself. Each year now has a line of its own, and they all run from January to December.',
    },
    {
      file: 'story/air/6-carbon-dioxide',
      component: CarbonDioxide,
      title: 'Then let the years add up',
      text: 'Shade the lines from old to new, and let CSS draw them one after another. It’s still the same loop, and now you can watch the air change.',
    },
  ],
};
