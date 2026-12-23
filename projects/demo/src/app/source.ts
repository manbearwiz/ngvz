const PRINT_WIDTH = 100;

/** Writes a value as an attribute of a template. */
function attribute(name: string, value: unknown): string {
  if (typeof value === 'string') {
    return `${name}="${value
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/[\\`$]/g, '\\$&')}"`;
  }
  return `[${name}]="${literal(value)}"`;
}

function literal(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map(literal).join(', ')}]`;
  }
  if (typeof value === 'object' && value) {
    const entries = Object.entries(value).map(([key, entry]) => `${key}: ${literal(entry)}`);
    return `{ ${entries.join(', ')} }`;
  }
  return typeof value === 'string' ? `'${value}'` : String(value);
}

/** Sets inputs of the chart in the source of an example. */
export function withInputs(source: string, inputs: Record<string, unknown>): string {
  if (!Object.keys(inputs).length) {
    return source;
  }
  return source.replace(/^(.*)<(ngvz-[\w-]+)\s([^>]*?)\s*\/>/m, (_, before, tag, content) => {
    const attributes = new Map<string, string>();
    for (const [text, name] of content.matchAll(/\[?([\w-]+)\]?(?:="[^"]*")?/g)) {
      attributes.set(name, text);
    }
    for (const [name, value] of Object.entries(inputs)) {
      attributes.set(name, attribute(name, value));
    }
    const line = `${before}<${tag} ${[...attributes.values()].join(' ')} />`;
    // Followed by a backtick and a comma.
    return line.length + 2 <= PRINT_WIDTH
      ? line
      : `${before}<${tag}\n    ${[...attributes.values()].join('\n    ')}\n  />`;
  });
}
