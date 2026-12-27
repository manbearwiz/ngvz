import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { descending, range, tickStep } from 'd3-array';
import { Chord, ChordGroup, ChordSubgroup, chord, ribbon } from 'd3-chord';
import { arc } from 'd3-shape';
import { NgvzChart } from '../core/chart/chart';
import { ChartMarkDirective } from '../core/chart/mark.directive';
import { MarkTooltipComponent } from '../core/chart/mark-tooltip.component';
import { PlotComponent } from '../plot/plot.component';
import { OrdinalColorScale } from '../core/color/color';
import { FormatPrefixPipe } from '../core/format-prefix/format-prefix.pipe';

/** Ticks between two labelled ticks. */
const LABEL_EVERY = 5;

/** A mark of the chord diagram: the arc of a group, or the ribbon between two groups. */
export type ChordMark = ChordArc | ChordRibbon;

export interface ChordArc {
  type: 'arc';
  /** Index of the group in the matrix. */
  index: number;
  /** Total flow from the group. */
  value: number;
  color: string;
  path: string;
  /** Position of the label. */
  centroid: readonly [x: number, y: number];
}

export interface ChordRibbon {
  type: 'ribbon';
  /** Indexes of the groups in the matrix. */
  source: number;
  target: number;
  /** Flow from the source to the target. */
  value: number;
  color: string;
  path: string;
}

@Component({
  selector: 'ngvz-chord',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ChartMarkDirective,
    FormatPrefixPipe,
    MarkTooltipComponent,
    NgTemplateOutlet,
    PlotComponent,
  ],
  providers: [OrdinalColorScale, { provide: NgvzChart, useExisting: ChordComponent }],
  templateUrl: './chord.component.html',
  styleUrls: ['../core/chart/chart.scss', './chord.component.scss'],
})
export class ChordComponent extends NgvzChart<ChordMark> {
  /** Square matrix: `data[i][j]` is the flow from group `i` to group `j`. */
  readonly data = input.required<number[][] | null | undefined>();
  /** Value between two ticks. Defaults to a round number giving about 100 ticks in total. */
  readonly tickStep = input<number>();

  protected readonly outerRadius = computed(() => Math.min(this.width(), this.height()) / 2);
  private readonly innerRadius = computed(() => 0.93 * this.outerRadius());

  private readonly layout = computed(() =>
    chord().padAngle(0.05).sortSubgroups(descending)(this.data() ?? []),
  );

  private readonly step = computed(() => {
    const total = this.layout().groups.reduce((sum, group) => sum + group.value, 0);
    return this.tickStep() ?? (total ? tickStep(0, total, 100) : 1);
  });

  private readonly colorScale = inject(OrdinalColorScale);

  /** Labels share the SI prefix of the step, but fractions get none: 0.5, not 500m. */
  protected readonly prefixReference = computed(() => Math.max(this.step(), 1));

  protected readonly arcs = computed(() => {
    const path = arc<ChordGroup>().innerRadius(this.innerRadius()).outerRadius(this.outerRadius());
    return this.layout().groups.map((group) => {
      const mark: ChordArc = {
        type: 'arc',
        index: group.index,
        value: group.value,
        color: this.colorScale.color(group.index),
        path: path(group) ?? '',
        centroid: path.centroid(group),
      };
      return { mark, ticks: this.ticks(group) };
    });
  });

  protected readonly ribbons = computed(() => {
    const path = ribbon<Chord, ChordSubgroup>().radius(this.innerRadius());
    return this.layout().map((d): ChordRibbon => ({
      type: 'ribbon',
      source: d.source.index,
      target: d.target.index,
      value: d.source.value,
      color: this.colorScale.color(d.target.index),
      // Without a canvas context, the generator returns path data; the typings only declare void.
      path: path(d) as unknown as string,
    }));
  });

  readonly marks = computed((): ChordMark[] => [
    ...this.arcs().map(({ mark }) => mark),
    ...this.ribbons(),
  ]);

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
