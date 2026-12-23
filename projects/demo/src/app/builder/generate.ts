/** What can be clicked in the chart builder. */
export interface Options {
  title: string;
  /** In rem. */
  height: number;
  /** Colors by their index. Missing ones are the default. */
  colors: (string | undefined)[];
  legend: boolean;
  labels: boolean;
  tooltip: boolean;
  /** Goes with every value, such as `%`. */
  unit: string;
  /** Value to draw a line at. */
  target: number | null;
  stacked: boolean;
  smooth: boolean;
  /** Size of the hole of a pie, from 0 to 1. */
  hole: number;
  bins: number;
}

export const defaults: Options = {
  title: '',
  height: 20,
  colors: [],
  legend: true,
  labels: false,
  tooltip: false,
  unit: '',
  target: null,
  stacked: false,
  smooth: false,
  hole: 0.6,
  bins: 10,
};

export interface Kind {
  id: 'bar' | 'line' | 'area' | 'pie' | 'scatter' | 'bubble' | 'histogram';
  title: string;
  /** Path of an icon of 24 by 24. */
  icon: string;
  /** What the columns of the table are. */
  hint: string;
  sample: string;
  /** Options that apply, apart from the ones that always do. */
  options: (keyof Options)[];
}

const quarters = `Quarter,Online,Shop
Q1,42,65
Q2,58,61
Q3,73,54
Q4,96,70`;

const months = `Month,Online,Shop
2026-01,42,65
2026-02,45,60
2026-03,58,62
2026-04,61,57
2026-05,73,54
2026-06,70,49
2026-07,88,52`;

const languages = `Language,Share
TypeScript,38
Python,27
Rust,14
Go,12
Other,9`;

export const kinds: Kind[] = [
  {
    id: 'bar',
    title: 'Bars',
    icon: 'M4 20V10h4v10zM10 20V4h4v16zM16 20v-7h4v7z',
    hint: 'A name, then a column of numbers per color.',
    sample: quarters,
    options: ['stacked', 'legend', 'labels', 'unit', 'target'],
  },
  {
    id: 'line',
    title: 'Lines',
    icon: 'M3 17l6-7 4 4 8-9 1 1-9 11-4-4-5 6z',
    hint: 'A number or a date like 2026-01-31, then a column of numbers per line.',
    sample: months,
    options: ['smooth', 'legend', 'labels', 'unit', 'target'],
  },
  {
    id: 'area',
    title: 'Areas',
    icon: 'M3 20v-6l6-6 5 4 7-8v16z',
    hint: 'A number or a date like 2026-01-31, then a column of numbers per area.',
    sample: months,
    options: ['stacked', 'smooth', 'legend', 'labels', 'unit'],
  },
  {
    id: 'pie',
    title: 'Pie or donut',
    icon: 'M12 3a9 9 0 1 0 9 9h-5a4 4 0 1 1-4-4zM14 3v5a4 4 0 0 1 2 2h5a9 9 0 0 0-7-7z',
    hint: 'A name and a number per slice.',
    sample: languages,
    options: ['hole', 'labels'],
  },
  {
    id: 'bubble',
    title: 'Bubbles',
    icon: 'M9 4a6 6 0 1 0 .1 0zM18 12a4 4 0 1 0 .1 0zM18 4a2.500 2.500 0 1 0 .1 0z',
    hint: 'A name and a number per bubble.',
    sample: languages,
    options: [],
  },
  {
    id: 'scatter',
    title: 'Points',
    icon: 'M6 15a2 2 0 1 0 .1 0zM10 8a2 2 0 1 0 .1 0zM15 12a2 2 0 1 0 .1 0zM19 4a2 2 0 1 0 .1 0z',
    hint: 'A name, a horizontal and a vertical position per point.',
    sample: `City,Rent,Salary
Oslo,14,62
Lisbon,11,31
Berlin,12,52
Madrid,13,36
Vienna,10,54
Dublin,21,58`,
    options: ['labels', 'target'],
  },
  {
    id: 'histogram',
    title: 'Histogram',
    icon: 'M3 20v-4h4v4zM7 20v-9h4v9zM11 20V4h4v16zM15 20v-7h3v7zM18 20v-3h3v3z',
    hint: 'A single column of numbers. The chart counts how many are alike.',
    sample: `Minutes
12
18
21
22
24
25
27
28
28
29
31
31
33
34
36
39
41
45
52
58`,
    options: ['bins', 'unit'],
  },
];

/** A generated component, in parts that can be shown as code and also run. */
export interface Generated {
  template: string;
  styles: string;
  /** Names to import by their package. */
  imports: Record<string, string[]>;
  /** Value of its field `data`. */
  data: unknown[];
  /** What the colors stand for, in order. */
  keys: string[];
}

interface Table {
  columns: string[];
  rows: string[][];
}

/** Reads a table that was copied from a spreadsheet, or has commas. The first row has the names. */
function parse(text: string): Table {
  const separator = text.includes('\t') ? '\t' : text.includes(';') ? ';' : ',';
  const [columns = [], ...rows] = text
    .split('\n')
    .filter((line) => line.trim())
    .map((line) => line.split(separator).map((cell) => cell.trim()));
  if (!rows.length) {
    throw new Error('Add a row with names, and at least one row with data below it.');
  }
  return { columns, rows };
}

function number(cell: string | undefined): number {
  const value = Number(cell?.replace(/[$€£%,\s]/g, '') || NaN);
  if (Number.isNaN(value)) {
    throw new Error(cell ? `“${cell}” should be a number.` : 'A row has too few numbers.');
  }
  return value;
}

/** Numbers of a row by the name of their column. Empty cells are left out. */
function values({ columns }: Table, row: string[]): Map<string, number> {
  return new Map(
    columns.slice(1).flatMap((name, i) => (row[i + 1] ? [[name, number(row[i + 1])]] : [])),
  );
}

function series(table: Table): { x: number | Date; values: Map<string, number> }[] {
  const dates = table.rows.every(([x]) => /^(19|20)\d\d(-\d\d){0,2}$/.test(x));
  return table.rows.map((row) => {
    if (!dates && Number.isNaN(Number(row[0]))) {
      throw new Error(`“${row[0]}” should be a number, or a date like 2026-01-31.`);
    }
    return { x: dates ? new Date(row[0]) : Number(row[0]), values: values(table, row) };
  });
}

/** Writes a value as TypeScript. */
function literal(value: unknown): string {
  if (typeof value === 'string') {
    return `'${value.replace(/[\\']/g, '\\$&')}'`;
  }
  if (value instanceof Date) {
    return `new Date('${value.toISOString().slice(0, 10)}')`;
  }
  if (value instanceof Map) {
    return `new Map([${Array.from(value, ([k, v]) => `[${literal(k)}, ${literal(v)}]`).join(', ')}])`;
  }
  if (typeof value === 'object' && value) {
    const entries = Object.entries(value).map(([key, entry]) => `${key}: ${literal(entry)}`);
    return `{ ${entries.join(', ')} }`;
  }
  return String(value);
}

/** Text that a user typed, without a meaning in a template. */
function escape(text: string): string {
  // Entities don't keep braces from being an interpolation, but a string in one does.
  const content = /[{}]/.test(text) ? `{{ ${literal(text)} }}` : text;
  return content.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/@/g, '&#64;');
}

export function generate(
  { id: kind, options: applicable }: Kind,
  text: string,
  options: Options,
): Generated {
  const table = parse(text);
  const { columns, rows } = table;
  const [before, after] = /^[$€£]$/.test(options.unit)
    ? [options.unit, '']
    : ['', escape(options.unit)];
  const withUnit = (expression: string) => `${before}{{ ${expression} }}${after}`;

  let component: string;
  let tag: string;
  let data: unknown[];
  /** Name of a mark in the slots. */
  let mark: string;
  let label = '';
  let tooltip: string;
  let keys = columns.slice(1);
  const attributes = ['[data]="data"'];

  switch (kind) {
    case 'bar':
      [component, tag, mark] = options.stacked
        ? ['StackedBarComponent', 'ngvz-stacked-bar', 'bar']
        : ['GroupedBarComponent', 'ngvz-grouped-bar', 'bar'];
      data = rows.map((row) => ({ name: row[0], values: values(table, row) }));
      label = withUnit('bar.value');
      tooltip = `<strong>{{ bar.datum.name }}</strong> {{ bar.series }}: ${withUnit('bar.value')}`;
      break;
    case 'line':
    case 'area':
      [component, tag, mark] =
        kind === 'line'
          ? ['LineComponent', 'ngvz-line', 'line']
          : ['AreaComponent', 'ngvz-area', 'area'];
      data = series(table);
      label = kind === 'line' ? withUnit('line.points.at(-1)?.value') : '{{ area.series }}';
      tooltip = `<strong>{{ ${mark}.series }}</strong> is at ${withUnit(`${mark}.points.at(-1)?.value`)}`;
      if ((data[0] as { x: unknown }).x instanceof Date) {
        attributes.push('utc');
      }
      if (kind === 'area' && options.stacked) {
        attributes.push('stacked');
      }
      break;
    case 'pie':
      [component, tag, mark] = ['PieComponent', 'ngvz-pie', 'slice'];
      data = rows.map(([id, value]) => ({ id, value: number(value) }));
      label = '{{ slice.datum.id }} {{ slice.share | percent }}';
      tooltip = '<strong>{{ slice.datum.id }}</strong> {{ slice.datum.value }}';
      keys = rows.map(([id]) => id);
      if (options.hole !== defaults.hole) {
        attributes.push(`[innerRadius]="${options.hole}"`);
      }
      break;
    case 'bubble':
      [component, tag, mark] = ['BubbleComponent', 'ngvz-bubble', 'bubble'];
      data = rows.map(([id, value]) => ({ id, value: number(value) }));
      tooltip = '<strong>{{ bubble.datum.id }}</strong> {{ bubble.datum.value }}';
      keys = rows.map(([id]) => id);
      attributes[0] = '[nodes]="data"';
      break;
    case 'scatter':
      [component, tag, mark] = ['ScatterComponent', 'ngvz-scatter', 'point'];
      data = rows.map(([name, x, y]) => ({ name, x: number(x), y: number(y) }));
      label = '{{ point.datum.name }}';
      tooltip = `<strong>{{ point.datum.name }}</strong> {{ point.datum.x }}, {{ point.datum.y }}`;
      keys = ['Points'];
      break;
    case 'histogram':
      [component, tag, mark] = ['HistogramComponent', 'ngvz-histogram', 'bin'];
      data = rows.map(([value]) => number(value));
      tooltip = `{{ bin.values.length }} from ${withUnit('bin.range[0]')} to ${withUnit('bin.range[1]')}`;
      keys = ['Bars'];
      attributes.push(`[bins]="${options.bins}"`);
      break;
  }

  // An option that doesn't apply to this chart may still be set for another one.
  const applies = (option: keyof Options) => applicable.includes(option);
  const ngvz = new Set([component]);
  const common = new Set<string>();
  const content: string[] = [];
  const styles = [`${tag} {`, `  height: ${options.height}rem;`];

  if (applies('smooth') && options.smooth) {
    attributes.push('[curve]="curve"');
  }
  if (applies('legend') && !options.legend) {
    content.push(
      '<!-- Replaces the legend with nothing. -->',
      '<ng-container ngProjectAs="ngvz-legend" />',
    );
  }
  if (applies('labels') && options.labels) {
    ngvz.add('NgvzLabelDirective');
    content.push(`<ng-container *ngvzLabel="let ${mark} of chart">${label}</ng-container>`);
    if (label.includes('| percent')) {
      common.add('PercentPipe');
    }
  }
  if (applies('unit') && options.unit) {
    const axis = kind === 'histogram' ? 'X' : 'Y';
    ngvz.add(`Ngvz${axis}TickDirective`).add('CompactPipe');
    content.push(
      `<ng-container *ngvz${axis}Tick="let value of chart">${withUnit('value | ngvzCompact')}</ng-container>`,
    );
  }
  if (options.tooltip) {
    ngvz.add('NgvzTooltipDirective');
    content.push(`<div *ngvzTooltip="let ${mark} of chart">${tooltip}</div>`);
  }
  const target = applies('target') ? options.target : null;
  if (target !== null) {
    content.push(
      `@let y = chart.y(${target});`,
      '@if (y >= 0 && y <= chart.height()) {',
      '  <svg:line class="target" [attr.x2]="chart.width()" [attr.y1]="y" [attr.y2]="y" />',
      '}',
    );
  }
  keys.forEach((_, i) => {
    if (options.colors[i]) {
      styles.push(`  --ngvz-color-${i + 1}: ${options.colors[i]};`);
    }
  });
  styles.push('}');
  if (target !== null) {
    styles.push('', '.target {', '  stroke: currentColor;', '  stroke-dasharray: 4;', '}');
  }

  const opening = [
    tag,
    ...(content.some((line) => /chart\b/.test(line)) ? ['#chart'] : []),
    ...attributes,
  ];
  const template = [
    ...(options.title ? [`<h3>${escape(options.title)}</h3>`] : []),
    ...(content.length
      ? [`<${opening.join(' ')}>`, ...content.map((line) => `  ${line}`), `</${tag}>`]
      : [`<${opening.join(' ')} />`]),
  ];

  return {
    template: template.join('\n'),
    styles: styles.join('\n'),
    imports: {
      ...(common.size ? { '@angular/common': [...common] } : {}),
      ...(attributes.includes('[curve]="curve"') ? { 'd3-shape': ['curveMonotoneX'] } : {}),
      ngvz: [...ngvz].sort(),
    },
    data,
    keys,
  };
}

/** The source of a generated component. */
export function source({ template, styles, imports, data }: Generated): string {
  const block = (text: string) =>
    text.replace(/[\\`]|\$(?={)/g, '\\$&').replace(/^(?=.)/gm, '    ');
  const declarations = [...(imports['@angular/common'] ?? []), ...imports['ngvz']];
  return `import { Component } from '@angular/core';
${Object.entries(imports)
  .map(([from, names]) => `import { ${names.join(', ')} } from '${from}';`)
  .join('\n')}

@Component({
  selector: 'app-my-chart',
  imports: [${declarations.join(', ')}],
  template: \`
${block(template)}
  \`,
  styles: \`
${block(styles)}
  \`,
})
export class MyChart {
  readonly data = [
${data.map((item) => `    ${literal(item)},`).join('\n')}
  ];${imports['d3-shape'] ? '\n  readonly curve = curveMonotoneX;' : ''}
}
`;
}
