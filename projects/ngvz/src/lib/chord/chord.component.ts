import { Component, computed, input, numberAttribute } from '@angular/core';
import { descending, range, tickStep } from 'd3-array';
import { Chord, ChordGroup, ChordSubgroup, chord, ribbon } from 'd3-chord';
import { formatPrefix } from 'd3-format';
import { arc } from 'd3-shape';
import { OrdinalColorScale } from '../core/color-scale/color-scale';
import { FillOrdinalDirective } from '../core/fill-ordinal/fill-ordinal.directive';
import { formatCompact } from '../core/format-compact';
import { TransformDirective } from '../core/transform/transform.directive';

/** Ticks between two labelled ticks. */
const LABEL_EVERY = 5;

@Component({
  selector: 'ngvz-chord',
  imports: [FillOrdinalDirective, TransformDirective],
  providers: [OrdinalColorScale],
  templateUrl: './chord.component.html',
  styleUrl: './chord.component.scss',
})
export class ChordComponent {
  readonly width = input.required<number, unknown>({ transform: numberAttribute });
  readonly height = input.required<number, unknown>({ transform: numberAttribute });
  /** Square matrix: `data[i][j]` is the flow from group `i` to group `j`. */
  readonly data = input.required<number[][] | null | undefined>();
  readonly colors = input<readonly string[]>(['#000000', '#FFDD89', '#957244', '#F26223']);
  /** Value between two ticks. Defaults to a round number giving about 100 ticks in total. */
  readonly tickStep = input<number>();

  protected readonly outerRadius = computed(() => Math.min(this.width(), this.height()) / 2 - 40);
  private readonly innerRadius = computed(() => this.outerRadius() - 30);

  private readonly layout = computed(() =>
    chord().padAngle(0.05).sortSubgroups(descending)(this.data() ?? []),
  );

  private readonly step = computed(() => {
    const total = this.layout().groups.reduce((sum, group) => sum + group.value, 0);
    return this.tickStep() ?? (total ? tickStep(0, total, 100) : 1);
  });

  /** Labels share the SI prefix of the step, except that fractions stay as they are: 0.5, not 500m. */
  protected readonly tickLabel = computed(() =>
    this.step() < 1 ? formatCompact : formatPrefix(',.0', this.step()),
  );

  protected readonly groups = computed(() => {
    const path = arc<ChordGroup>().innerRadius(this.innerRadius()).outerRadius(this.outerRadius());
    return this.layout().groups.map((group) => ({
      index: group.index,
      path: path(group),
      ticks: this.ticks(group),
    }));
  });

  protected readonly ribbons = computed(() => {
    const path = ribbon<Chord, ChordSubgroup>().radius(this.innerRadius());
    // Without a canvas context, the generator returns path data; the typings only declare void.
    return this.layout().map((d) => ({
      index: d.target.index,
      path: path(d) as unknown as string,
    }));
  });

  private ticks({ startAngle, endAngle, value: total }: ChordGroup) {
    const anglePerUnit = total ? (endAngle - startAngle) / total : 0;
    return range(0, total, this.step()).map((value, index) => {
      const angle = value * anglePerUnit + startAngle;
      return {
        value,
        rotate: (angle * 180) / Math.PI - 90,
        flipped: angle > Math.PI,
        labelled: index % LABEL_EVERY === 0,
      };
    });
  }
}
