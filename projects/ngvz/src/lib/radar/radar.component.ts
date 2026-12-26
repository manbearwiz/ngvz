import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  inject,
  input,
} from '@angular/core';
import { greatest, max } from 'd3-array';
import { ScaleBand, ScaleLinear, scaleBand } from 'd3-scale';
import { curveLinearClosed, line, pointRadial } from 'd3-shape';
import { NgvzChart } from '../core/chart/chart';
import { ChartMarkDirective } from '../core/chart/mark.directive';
import { MarkTooltipComponent } from '../core/chart/mark-tooltip.component';
import { HasXScale, HasYScale, NgvzXTickDirective, NgvzYTickDirective } from '../core/chart/slots';
import { OrdinalColorScale } from '../core/color/color';
import { CompactPipe } from '../core/compact/compact.pipe';
import { AxisLimit, axisLimit, scaleOf } from '../core/scale';
import { BarDatum } from '../core/types';
import { LegendComponent } from '../legend/legend.component';
import { PlotComponent } from '../plot/plot.component';

/** A corner of a shape in the radar chart. */
export interface RadarPoint<T extends BarDatum = BarDatum> {
  datum: T;
  value: number;
  x: number;
  y: number;
}

/** A mark of the radar chart: the shape of a series. */
export interface RadarMark<T extends BarDatum = BarDatum> {
  /** Name of the series. */
  series: string;
  color: string;
  path: string;
  /** Clockwise from 12 o'clock. */
  points: RadarPoint<T>[];
}

/** Space between the outer ring and the names, in pixels. */
const GAP = 12;

@Component({
  selector: 'ngvz-radar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ChartMarkDirective,
    CompactPipe,
    LegendComponent,
    MarkTooltipComponent,
    NgTemplateOutlet,
    PlotComponent,
  ],
  providers: [OrdinalColorScale, { provide: NgvzChart, useExisting: RadarComponent }],
  templateUrl: './radar.component.html',
  styleUrls: ['../core/chart/chart.scss', './radar.component.scss'],
})
export class RadarComponent<T extends BarDatum = BarDatum>
  extends NgvzChart<RadarMark<T>>
  implements HasXScale<ScaleBand<string>>, HasYScale<ScaleLinear<number, number>>
{
  /** One datum per spoke, clockwise from 12 o'clock. The same as for a grouped bar chart. */
  readonly data = input.required<readonly T[] | null | undefined>();
  /** Value at the outer ring. Defaults to the highest one, rounded up. */
  readonly max = input<number | null, AxisLimit>(null, { transform: axisLimit });

  protected readonly xTickSlot = contentChild<NgvzXTickDirective<ScaleBand<string>>>(
    NgvzXTickDirective,
    { descendants: false },
  );
  protected readonly yTickSlot = contentChild<NgvzYTickDirective<ScaleLinear<number, number>>>(
    NgvzYTickDirective,
    { descendants: false },
  );

  private readonly colorScale = inject(OrdinalColorScale);

  /** Names of the series. */
  private readonly series = computed(() => {
    const keys = [...(this.data()?.[0]?.values.keys() ?? [])];
    // In this order, whatever the order that the template asks for them.
    keys.forEach((key) => this.colorScale.color(key));
    return keys;
  });

  /** Names of the series in the legend. A single series doesn't need one. */
  readonly legend = computed(() => (this.series().length > 1 ? this.series() : []));

  /** Length of the longest name, to make space for it. */
  protected readonly nameLength = computed(() => max(this.data() ?? [], (d) => d.name.length) ?? 0);

  /** From names to angles, clockwise from 12 o'clock in radians. */
  readonly xScale = computed(() => {
    const data = this.data();
    return data?.length
      ? scaleBand()
          .domain(data.map((d) => d.name))
          .range([0, 2 * Math.PI])
      : null;
  });

  /** From values to distances from the center. */
  readonly yScale = computed(() => {
    const data = this.data();
    if (!data?.length) {
      return null;
    }
    const radius = Math.max(Math.min(this.width(), this.height()) / 2, 0);
    const values = data.flatMap((d) => [...d.values.values()]);
    return scaleOf(values, 0, this.max(), 4).range([0, radius]);
  });

  protected readonly spokes = computed(() => {
    const [angles, radii] = [this.xScale(), this.yScale()];
    if (!angles || !radii) {
      return [];
    }
    const radius = radii.range()[1];
    return angles.domain().map((name) => {
      const angle = angles(name) ?? 0;
      const [x, y] = pointRadial(angle, radius);
      const [labelX, labelY] = pointRadial(angle, radius + GAP);
      const side = Math.round(Math.sin(angle) * 100);
      return {
        name,
        x,
        y,
        labelX,
        labelY,
        // Away from the center, so that no name overlaps the chart.
        dy: `${0.35 - 0.35 * Math.cos(angle)}em`,
        anchor: side === 0 ? 'middle' : side > 0 ? 'start' : 'end',
      };
    });
  });

  protected readonly rings = computed(() => {
    const [angles, radii] = [this.xScale(), this.yScale()];
    if (!angles || !radii) {
      return [];
    }
    const highest = radii.domain()[1];
    const values = new Set([...radii.ticks(4).filter((value) => value > 0), highest]);
    return [...values].map((value) => ({
      value,
      y: -radii(value),
      path: outline(angles.domain().map((name) => pointRadial(angles(name) ?? 0, radii(value)))),
    }));
  });

  readonly marks = computed(() => {
    const [angles, radii] = [this.xScale(), this.yScale()];
    if (!angles || !radii) {
      return [];
    }
    return this.series().map((series): RadarMark<T> => {
      const points = (this.data() ?? []).map((datum): RadarPoint<T> => {
        const value = datum.values.get(series) ?? 0;
        // A negative distance would be on the opposite side.
        const [x, y] = pointRadial(angles(datum.name) ?? 0, Math.max(radii(value), 0));
        return { datum, value, x, y };
      });
      return {
        series,
        color: this.colorScale.color(series),
        path: outline(points.map(({ x, y }) => [x, y])),
        points,
      };
    });
  });

  override title({ series, points }: RadarMark<T>): string {
    return `${series}: ${points.map(({ datum, value }) => `${datum.name} ${value}`).join(', ')}`;
  }

  /** Inside of the corner that is the farthest from the center, where no name can be. */
  protected labelPosition({ points }: RadarMark<T>) {
    const { x = 0, y = 0 } = greatest(points, (point) => point.value) ?? {};
    const distance = Math.hypot(x, y);
    const scale = distance && Math.max(1 - 16 / distance, 0);
    return { x: x * scale, y: y * scale };
  }
}

function outline(points: [number, number][]): string {
  return line().curve(curveLinearClosed)(points) ?? '';
}
