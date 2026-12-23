import { Pipe, PipeTransform } from '@angular/core';
import { format } from 'd3-format';

// Marked as pure, or else every chart would pull in d3-format.
const siPrefix = /* @__PURE__ */ format('~s');

/** Shortens large numbers with an SI prefix, such as `1500` to `1.5k`, but not fractions. */
@Pipe({ name: 'ngvzCompact' })
export class CompactPipe implements PipeTransform {
  transform(value: number): string {
    return Math.abs(value) >= 1000 ? siPrefix(value) : `${Number(value.toPrecision(12))}`;
  }
}
