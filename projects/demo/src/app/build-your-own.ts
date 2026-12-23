import { Component } from '@angular/core';
import { RecipeView } from './recipe';
import { Recipe } from './recipes';

@Component({
  selector: 'app-build-your-own',
  imports: [RecipeView],
  templateUrl: './build-your-own.html',
})
export class BuildYourOwn {
  protected readonly usage = `<svg ngvzPlot #plot="ngvzPlot" [xScale]="age" [yScale]="score">
  <g ngvzAxis="bottom"></g>
  <g ngvzAxis="left"></g>
  @for (player of players(); track player.id) {
    <circle r="4" [attr.cx]="plot.x(player.age)" [attr.cy]="plot.y(player.score)" />
  }
</svg>`;

  protected readonly scales = `readonly age = scaleLinear().domain([18, 40]);
readonly score = scaleLinear().domain([0, 100]);`;

  protected readonly examples: Recipe[] = [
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
      description:
        'A plot is an element like any other, so it fits in the cells of a regular table.',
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
}
