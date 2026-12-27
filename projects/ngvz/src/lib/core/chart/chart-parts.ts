import { NgTemplateOutlet } from '@angular/common';
import { PlotComponent } from '../../plot/plot.component';
import { MarkTooltipComponent } from './mark-tooltip.component';
import { ChartMarkDirective } from './mark.directive';

/** What the templates of all charts use. */
export const CHART_PARTS = [
  ChartMarkDirective,
  MarkTooltipComponent,
  NgTemplateOutlet,
  PlotComponent,
];
