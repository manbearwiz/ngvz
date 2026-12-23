let nextId = 0;

/** For references within a chart. Ids derived from data would collide when a page has several charts. */
export function uniqueId(prefix: string): string {
  return `ngvz-${prefix}-${nextId++}`;
}
