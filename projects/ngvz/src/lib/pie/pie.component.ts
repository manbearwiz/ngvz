import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, input, numberAttribute } from '@angular/core';
import { sum } from 'd3-array';
import { PieArcDatum, arc, pie } from 'd3-shape';
import { NgvzChart } from '../core/chart/chart';
import { MarkComponent } from '../core/chart/mark.component';
import { TooltipComponent } from '../core/chart/tooltip.component';
import { OrdinalColorScale } from '../core/color-scale/color-scale';
import { TransformDirective } from '../core/transform/transform.directive';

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

/** Distance from the edge of the chart to the slice labels. */
const LABEL_INSET = 40;

@Component({
  selector: 'ngvz-pie',
  imports: [MarkComponent, NgTemplateOutlet, TooltipComponent, TransformDirective],
  providers: [OrdinalColorScale],
  templateUrl: './pie.component.html',
  styleUrl: './pie.component.scss',
})
export class PieComponent<T extends PieDatum = PieDatum> extends NgvzChart<PieSlice<T>> {
  readonly width = input.required<number, unknown>({ transform: numberAttribute });
  readonly height = input.required<number, unknown>({ transform: numberAttribute });
  readonly data = input.required<readonly T[] | null | undefined>();
  /** Distance from the edge of the chart to the outer radius. */
  readonly outerPadding = input(10);
  /** Distance from the edge of the chart to the inner radius. */
  readonly innerPadding = input(100);
  readonly colors = input<readonly string[]>();

  private readonly colorScale = inject(OrdinalColorScale);

  readonly marks = computed(() => {
    const data = this.data() ?? [];
    const total = sum(data, (d) => d.value);
    const radius = Math.min(this.width(), this.height()) / 2;
    const slice = arc<PieArcDatum<T>>()
      .outerRadius(radius - this.outerPadding())
      .innerRadius(Math.max(radius - this.innerPadding(), 0));
    const label = arc<PieArcDatum<T>>()
      .outerRadius(radius - LABEL_INSET)
      .innerRadius(radius - LABEL_INSET);

    return pie<T>()
      .sort(null)
      .value((d) => d.value)([...data])
      .map((d): PieSlice<T> => ({
        datum: d.data,
        share: total ? d.value / total : 0,
        color: this.colorScale.color(d.data.id, this.colors()),
        path: slice(d) ?? '',
        centroid: label.centroid(d),
        startAngle: d.startAngle,
        endAngle: d.endAngle,
      }));
  });

  override title({ datum }: PieSlice<T>): string {
    return `${datum.id} ${datum.value}`;
  }
}
