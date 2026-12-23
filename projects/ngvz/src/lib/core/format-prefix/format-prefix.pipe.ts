import { Pipe, PipeTransform } from '@angular/core';
import { formatPrefix } from 'd3-format';

/** Formats a number with the SI prefix that suits `reference`, e.g. `5000` as `5k`. */
@Pipe({ name: 'formatPrefix' })
export class FormatPrefixPipe implements PipeTransform {
  transform(value: number, specifier = ',.0', reference = 1e3): string {
    return formatPrefix(specifier, reference)(value);
  }
}
