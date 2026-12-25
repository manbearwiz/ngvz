import {
  Directive,
  Signal,
  booleanAttribute,
  computed,
  contentChild,
  inject,
  input,
} from '@angular/core';
import { bisector } from 'd3-array';
import { ScaleLinear } from 'd3-scale';
import { CurveFactory, curveLinear } from 'd3-shape';
import { OrdinalColorScale } from '../color/color';
import { AxisLimit, axisLimit, fitX, includes } from '../scale';
import { SeriesXScale, seriesKeys, seriesXScale, sortByX } from '../series';
import { SeriesDatum } from '../types';
import { NgvzXYChart } from './chart';
import { HasCrosshair, NgvzCrosshairDirective } from './slots';

/** The value of a series at a crosshair. */
export interface CrosshairPoint {
  /** Name of the series. */
  series: string;
  color: string;
  value: number;
  y: number;
}

/** What a line or area chart has at the position closest to the pointer. */
export interface Crosshair<T extends SeriesDatum = SeriesDatum> {
  datum: T;
  x: number;
  /** In the order of the legend, without the series that have a gap here. */
  points: CrosshairPoint[];
}

/** What line and area marks have in common. */
interface SeriesMark<T> {
  series: string;
  color: string;
  points: ({ datum: T; value: number; x: number } & ({ y: number } | { y1: number }))[];
}

/** A chart of series along a continuous horizontal axis. */
@Directive()
export abstract class NgvzSeriesChart<M extends SeriesMark<T>, T extends SeriesDatum>
  extends NgvzXYChart<M, SeriesXScale, ScaleLinear<number, number>>
  implements HasCrosshair<Crosshair<T>>
{
  /** Drawn in the order of `x`, on a time scale if `x` is a `Date`. */
  readonly data = input.required<readonly T[] | null | undefined>();
  /** Any d3-shape curve. */
  readonly curve = input<CurveFactory>(curveLinear);
  /** Start of the horizontal axis. Defaults to the first value of the data. */
  readonly xMin = input<number | null, AxisLimit | Date>(null, { transform: axisLimit });
  /** End of the horizontal axis. Defaults to the last value of the data. */
  readonly xMax = input<number | null, AxisLimit | Date>(null, { transform: axisLimit });
  /** Start of the vertical axis. Defaults to what fits the data, rounded. */
  readonly yMin = input<number | null, AxisLimit>(null, { transform: axisLimit });
  /** End of the vertical axis. Defaults to what fits the data, rounded. */
  readonly yMax = input<number | null, AxisLimit>(null, { transform: axisLimit });
  /** Whether to show dates in UTC instead of local time. */
  readonly utc = input(false, { transform: booleanAttribute });
  /** Whether to show the values of all series at the position closest to the pointer. */
  readonly crosshair = input(false, { transform: booleanAttribute });

  protected readonly crosshairSlot = contentChild<NgvzCrosshairDirective<Crosshair<T>>>(
    NgvzCrosshairDirective,
    { descendants: false },
  );
  protected readonly hasCrosshair = computed(() => this.crosshair() || !!this.crosshairSlot());

  /** Whether marks could be outside of the plotting area. */
  protected readonly clipped = computed(() =>
    [this.xMin(), this.xMax(), this.yMin(), this.yMax()].some((limit) => limit !== null),
  );

  protected readonly colorScale = inject(OrdinalColorScale);

  /** Names of the series in the legend. A single series doesn't need one. */
  abstract readonly legend: Signal<readonly string[]>;

  /** Names of the series. */
  protected readonly series = computed(() => {
    const keys = seriesKeys(this.data() ?? []);
    // In this order, whatever the order that the template asks for them.
    keys.forEach((key) => this.colorScale.color(key));
    return keys;
  });

  protected readonly sorted = computed(() => sortByX(this.data() ?? []));

  readonly xScale = computed(() => {
    const data = this.data();
    return data?.length
      ? fitX(seriesXScale(data, this.utc(), this.xMin(), this.xMax()), this.width())
      : null;
  });

  /** Whether the data is about times of the day, instead of whole days or longer. */
  protected readonly hasTimes = computed(() =>
    this.sorted().some(
      ({ x }) =>
        x instanceof Date &&
        (this.utc() ? x.getUTCHours() || x.getUTCMinutes() : x.getHours() || x.getMinutes()),
    ),
  );

  /** The data that the crosshair can be at. */
  private readonly inside = computed(() => {
    const scale = this.xScale();
    return scale ? this.sorted().filter((d) => includes(scale, d.x)) : [];
  });

  /** Apart from what is at the crosshair, which stays the same until another datum is closer. */
  private readonly closest = computed(() => {
    const x = this.plot().pointer()?.x;
    const data = this.inside();
    return x === undefined || !data.length
      ? null
      : data[bisector((d: T) => d.x.valueOf()).center(data, x.valueOf() as number)];
  });

  /** What is closest to the pointer, or `null` while it is not over the plot. */
  readonly pointed = computed((): Crosshair<T> | null => {
    const datum = this.closest();
    if (!datum) {
      return null;
    }
    const order = this.legend();
    const points = this.marks().flatMap(({ series, color, points }): CrosshairPoint[] => {
      const point = points.find((p) => p.datum === datum);
      return point
        ? [{ series, color, value: point.value, y: 'y' in point ? point.y : point.y1 }]
        : [];
    });
    return {
      datum,
      x: this.x(datum.x),
      points: points.sort((a, b) => order.indexOf(a.series) - order.indexOf(b.series)),
    };
  });
}
