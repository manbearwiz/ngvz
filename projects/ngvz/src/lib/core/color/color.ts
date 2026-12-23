import { Injectable, Pipe, PipeTransform, inject } from '@angular/core';

/**
 * Default categorical colors for a light and a dark background. In this order, neighbors can be told
 * apart with any color vision.
 */
const DEFAULTS = [
  ['#257de0', '#338ced'],
  ['#f47230', '#e76624'],
  ['#00b894', '#00a888'],
  ['#f2a600', '#d28e05'],
  ['#ee7fac', '#e24d8b'],
  ['#008a17', '#0aac23'],
  ['#6a4ce2', '#9887ef'],
  ['#ec4647', '#eb6263'],
];

/**
 * Assigns the CSS variables `--ngvz-color-1`, `--ngvz-color-2` and so on to keys, in the order the
 * keys are first seen. A key keeps its color when others come and go.
 *
 * Every chart provides its own instance. Provide one in your own charts too, to keep their keys
 * apart from those of others.
 */
@Injectable({ providedIn: 'root' })
export class OrdinalColorScale {
  private readonly indexes = new Map<string | number, number>();

  /** A CSS color. */
  color(key: string | number): string {
    let index = this.indexes.get(key);
    if (index === undefined) {
      index = this.indexes.size;
      this.indexes.set(key, index);
    }
    const [light, dark] = DEFAULTS[index % DEFAULTS.length];
    const color = (n: number, fallback: string) => `var(--ngvz-color-${n + 1}, ${fallback})`;
    const first = color(index % DEFAULTS.length, `light-dark(${light}, ${dark})`);
    // After the last default color, it starts over from the first.
    return index < DEFAULTS.length ? first : color(index, first);
  }
}

/** Maps a key to its categorical color: `[style.fill]="player.team | ngvzColor"`. */
@Pipe({ name: 'ngvzColor' })
export class ColorPipe implements PipeTransform {
  private readonly scale = inject(OrdinalColorScale);

  transform(key: string | number): string {
    return this.scale.color(key);
  }
}
