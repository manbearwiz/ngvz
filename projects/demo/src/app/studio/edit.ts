import { ParseSourceSpan, parseTemplate } from '@angular/compiler';

/** The parts of the nodes of Angular's parser that are of interest here. */
export interface Node {
  /** Of an element. */
  name?: string;
  sourceSpan: ParseSourceSpan;
  startSourceSpan?: ParseSourceSpan;
  endSourceSpan?: ParseSourceSpan | null;
  attributes?: Attribute[];
  inputs?: Attribute[];
  references?: Attribute[];
  templateAttrs?: { name: string }[];
  children?: Node[];
  branches?: Node[];
  groups?: Node[];
  empty?: Node | null;
}

interface Attribute {
  name: string;
  sourceSpan: ParseSourceSpan;
}

/** Reads a template, or throws the first error in it. */
export function parse(template: string): Node[] {
  const { nodes, errors } = parseTemplate(template, '');
  if (errors?.length) {
    const [{ msg, span }] = errors;
    // Leaves out where Angular thinks that the template is.
    throw new Error(`Line ${span.start.line + 1}: ${msg.replace(/ (in @|For more).*$/s, '')}`);
  }
  return nodes as unknown as Node[];
}

/** All nodes in the order of the template. */
export function* walk(nodes: Node[]): Generator<Node> {
  for (const node of nodes) {
    yield node;
    yield* walk([
      ...(node.children ?? []),
      ...(node.branches ?? []),
      ...(node.groups ?? []),
      ...(node.empty ? [node.empty] : []),
    ]);
  }
}

function find(template: string, matches: (node: Node) => boolean): Node | undefined {
  for (const node of walk(parse(template))) {
    if (matches(node)) {
      return node;
    }
  }
  return undefined;
}

const splice = (text: string, start: number, end: number, content: string) =>
  text.slice(0, start) + content + text.slice(end);

function attribute(node: Node | undefined, name: string): Attribute | undefined {
  return [...(node?.attributes ?? []), ...(node?.inputs ?? [])].find((item) => item.name === name);
}

/** Source of an attribute of the chart, such as `stacked` or `[bins]="10"`. */
export function getAttribute(template: string, tag: string, name: string): string | undefined {
  const chart = find(template, (node) => node.name === tag);
  return attribute(chart, name)?.sourceSpan.toString();
}

/** Adds, replaces or removes an attribute of the chart. */
export function setAttribute(
  template: string,
  tag: string,
  name: string,
  source: string | null,
): string {
  const chart = find(template, (node) => node.name === tag);
  if (!chart) {
    return template;
  }
  const span = attribute(chart, name)?.sourceSpan;
  if (span) {
    const start = span.start.offset;
    const before = template.slice(0, start);
    return source === null
      ? splice(template, before.trimEnd().length, span.end.offset, '')
      : splice(template, start, span.end.offset, source);
  }
  if (source === null) {
    return template;
  }
  // After the last attribute, or else after the name.
  const last = [
    ...(chart.attributes ?? []),
    ...(chart.inputs ?? []),
    ...(chart.references ?? []),
  ].map((item) => item.sourceSpan.end.offset);
  const end = Math.max(chart.sourceSpan.start.offset + tag.length + 1, ...last);
  return splice(template, end, end, ` ${source}`);
}

/** The template that replaces a part of the chart, such as `ngvzTooltip`. */
export function getSlot(template: string, directive: string): string | undefined {
  return find(
    template,
    (node) => !!node.templateAttrs?.some(({ name }) => name === directive),
  )?.sourceSpan.toString();
}

/** Adds content to the chart. It uses `chart` for the reference to the chart. */
export function addContent(template: string, tag: string, content: string): string {
  let result = template;
  let chart = find(result, (node) => node.name === tag);
  if (!chart) {
    return template;
  }
  let reference = chart.references?.[0]?.name;
  if (!reference && /\bchart\b/.test(content)) {
    reference = 'chart';
    const end = chart.sourceSpan.start.offset + tag.length + 1;
    result = splice(result, end, end, ' #chart');
    chart = find(result, (node) => node.name === tag) as Node;
  }
  const indent =
    /^ */.exec(result.slice(result.lastIndexOf('\n', chart.sourceSpan.start.offset) + 1))?.[0] ??
    '';
  const lines = content
    .replace(/\bchart\b/g, reference ?? 'chart')
    .replace(/^(?=.)/gm, `${indent}  `);
  const end = chart.endSourceSpan?.start.offset;
  if (end !== undefined && end !== chart.sourceSpan.start.offset) {
    const before = result.slice(0, end).trimEnd().length;
    return splice(result, before, end, `\n${lines}\n${indent}`);
  }
  const start = result.slice(0, chart.sourceSpan.end.offset).replace(/\s*\/>$/, '');
  return `${start}>\n${lines}\n${indent}</${tag}>${result.slice(chart.sourceSpan.end.offset)}`;
}

/** Removes some source, together with the line that it leaves empty. */
export function removeContent(template: string, source: string): string {
  const start = template.indexOf(source);
  if (start < 0) {
    return template;
  }
  const before = template.slice(0, start);
  const result = before.trimEnd() + template.slice(start + source.length);
  // An element that has no more content closes itself again.
  return result.replace(/<(ngvz-[\w-]+)([^<>]*)>\s*<\/\1>/, '<$1$2 />');
}

/** Value of the first declaration of a property. */
export function getDeclaration(styles: string, property: string): string | undefined {
  return new RegExp(`(?:^|[{;\\s])${property}:\\s*([^;}]+)`).exec(styles)?.[1].trim();
}

/** Changes a property where it is, or adds it to a rule. Removes it if there is no value. */
export function setDeclaration(
  styles: string,
  selector: string,
  property: string,
  value: string | null,
): string {
  const declaration = new RegExp(`^( *${property}: *)[^;}]+;`, 'm');
  if (value === null) {
    return styles
      .replace(new RegExp(`^ *${property}:[^;}]+;.*\\n`, 'm'), '')
      .replace(/^[^\n{}]+\{\s*\}\n*/m, '')
      .trim();
  }
  if (declaration.test(styles)) {
    return styles.replace(declaration, `$1${value};`);
  }
  const start = `${selector} {\n`;
  const added = `  ${property}: ${value};\n`;
  const index = `\n${styles}`.indexOf(`\n${start}`);
  if (index < 0) {
    return `${start}${added}}\n\n${styles}`.trim();
  }
  const end = styles.indexOf('\n}', index) + 1;
  return splice(styles, end, end, added);
}
