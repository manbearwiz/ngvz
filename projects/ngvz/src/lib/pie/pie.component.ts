import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { sum } from 'd3-array';
import { PieArcDatum, arc, pie } from 'd3-shape';
import { NgvzChart } from '../core/chart/chart';
import { ChartMarkDirective } from '../core/chart/mark.directive';
import { MarkTooltipComponent } from '../core/chart/mark-tooltip.component';
import { PlotComponent } from '../plot/plot.component';
import { OrdinalColorScale } from '../core/color/color';

export interface PieDatum {
  id: string;
  value: number;
}

/** A mark of the pie chart. */
export interface PieSlice<T extends PieDatum = PieDatum> {
  datum: T;
  /** Fraction of the total, from 0 to 1. */
  share: number;
  color: string;
  /** Path data of the slice. */
  path: string;
  /** Position of the label. */
  centroid: readonly [x: number, y: number];
  /** Clockwise from 12 o'clock, in radians. */
  startAngle: number;
  endAngle: number;
}

@Component({
  selector: 'ngvz-pie',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ChartMarkDirective, MarkTooltipComponent, NgTemplateOutlet, PlotComponent],
  providers: [OrdinalColorScale, { provide: NgvzChart, useExisting: PieComponent }],
  templateUrl: './pie.component.html',
  styleUrls: ['../core/chart/chart.scss', './pie.component.scss'],
})
export class PieComponent<T extends PieDatum = PieDatum> extends NgvzChart<PieSlice<T>> {
  readonly data = input.required<readonly T[] | null | undefined>();
  /** Radius of the hole, as a fraction of the radius of the chart. */
  readonly innerRadius = input(0.6);

  private readonly colorScale = inject(OrdinalColorScale);

  readonly marks = computed(() => {
    const data = this.data() ?? [];
    const total = sum(data, (d) => d.value);
    const radius = Math.min(this.width(), this.height()) / 2;
    const slice = arc<PieArcDatum<T>>()
      .outerRadius(radius)
      .innerRadius(radius * this.innerRadius());

    return pie<T>()
      .sort(null)
      .value((d) => d.value)([...data])
      .map((d): PieSlice<T> => ({
        datum: d.data,
        share: total ? d.value / total : 0,
        color: this.colorScale.color(d.data.id),
        path: slice(d) ?? '',
        centroid: slice.centroid(d),
        startAngle: d.startAngle,
        endAngle: d.endAngle,
      }));
  });

  override title({ datum }: PieSlice<T>): string {
    return `${datum.id} ${datum.value}`;
  }
}
