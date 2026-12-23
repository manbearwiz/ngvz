import { schemeYlOrBr } from 'd3-scale-chromatic';

/** Sequential palette for `count` series. The scheme is only defined for 3 to 9 colors. */
export function barColors(count: number): readonly string[] {
  return schemeYlOrBr[Math.min(Math.max(count, 3), 9)];
}
