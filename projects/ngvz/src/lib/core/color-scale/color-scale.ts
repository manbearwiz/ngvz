import { Injectable, InjectionToken, inject } from '@angular/core';
import { scaleOrdinal } from 'd3-scale';
import { schemeSet3 } from 'd3-scale-chromatic';

/** Default categorical palette. Provide this token to override it. */
export const NGVZ_ORDINAL_COLORS = new InjectionToken<readonly string[]>('NGVZ_ORDINAL_COLORS', {
  providedIn: 'root',
  factory: () => schemeSet3,
});

/**
 * Assigns colors to keys in the order the keys are first seen.
 *
 * Every chart provides its own instance, so one chart's keys never shift another chart's colors.
 */
@Injectable({ providedIn: 'root' })
export class OrdinalColorScale {
  private readonly defaultColors = inject(NGVZ_ORDINAL_COLORS);
  private readonly scale = scaleOrdinal<string | number, string>();

  color(key: string | number, colors: readonly string[] = this.defaultColors): string {
    return this.scale.range(colors)(key);
  }
}
