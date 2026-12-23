import { Component, computed, input, numberAttribute } from '@angular/core';
import { PieArcDatum, arc, pie } from 'd3-shape';
import { OrdinalColorScale } from '../core/color-scale/color-scale';
import { FillOrdinalDirective } from '../core/fill-ordinal/fill-ordinal.directive';
import { TransformDirective } from '../core/transform/transform.directive';

export interface PieDatum {
  id: string;
  value: number;
}

/** Distance from the edge of the chart to the slice labels. */
const LABEL_INSET = 40;

@Component({
  selector: 'ngvz-pie',
  imports: [FillOrdinalDirective, TransformDirective],
  providers: [OrdinalColorScale],
  templateUrl: './pie.component.html',
  styleUrl: './pie.component.scss',
})
export class PieComponent {
  readonly width = input.required<number, unknown>({ transform: numberAttribute });
  readonly height = input.required<number, unknown>({ transform: numberAttribute });
  readonly data = input.required<readonly PieDatum[] | null | undefined>();
  /** Distance from the edge of the chart to the outer radius. */
  readonly outerPadding = input(10);
  /** Distance from the edge of the chart to the inner radius. */
  readonly innerPadding = input(100);
  readonly colors = input<readonly string[]>();

  protected readonly slices = computed(() => {
    const radius = Math.min(this.width(), this.height()) / 2;
    const slice = arc<PieArcDatum<PieDatum>>()
      .outerRadius(radius - this.outerPadding())
      .innerRadius(Math.max(radius - this.innerPadding(), 0));
    const label = arc<PieArcDatum<PieDatum>>()
      .outerRadius(radius - LABEL_INSET)
      .innerRadius(radius - LABEL_INSET);

    return pie<PieDatum>()
      .sort(null)
      .value((d) => d.value)([...(this.data() ?? [])])
      .map((d) => ({ ...d.data, path: slice(d), label: label.centroid(d) }));
  });
}
