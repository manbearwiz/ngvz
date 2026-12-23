import { format } from 'd3-format';

const siPrefix = format('~s');

/** Formats large numbers with an SI prefix, but leaves out prefixes like m(illi) for fractions. */
export function formatCompact(value: number): string {
  return Math.abs(value) >= 1000 ? siPrefix(value) : `${Number(value.toPrecision(12))}`;
}
