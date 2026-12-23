import { Pipe, PipeTransform, inject } from '@angular/core';
import { OrdinalColorScale } from './color-scale';

/** Maps a key to a categorical color. */
@Pipe({ name: 'colorScale' })
export class ColorScalePipe implements PipeTransform {
  private readonly scale = inject(OrdinalColorScale);

  transform(key: string | number, colors?: readonly string[]): string {
    return this.scale.color(key, colors);
  }
}
