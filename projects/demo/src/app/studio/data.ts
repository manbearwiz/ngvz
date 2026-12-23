/** Data that a user can type or paste for a chart. */
export interface TableDocs {
  /** What the columns are. */
  hint: string;
  sample: string;
  /** Turns the text of a table into items. Throws if it can't. */
  read: (text: string) => unknown[];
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
    throw new Error('Include a header row and at least one data row.');
  }
  return { columns, rows };
}

function number(cell: string | undefined): number {
  const value = Number(cell?.replace(/[$€£%,\s]/g, '') || NaN);
  if (Number.isNaN(value)) {
    throw new Error(cell ? `Expected a number, got "${cell}".` : 'Row is missing numeric values.');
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
      throw new Error(`Expected a number or date (e.g. 2026-01-31), got "${row[0]}".`);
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

const bars: TableDocs = {
  hint: 'Category name, then one numeric column per series.',
  sample: quarters,
  read: (text) => {
    const table = parse(text);
    return table.rows.map((row) => ({ name: row[0], values: values(table, row) }));
  },
};
const lines: TableDocs = {
  hint: 'Number or date (2026-01-31), then one numeric column per series.',
  sample: months,
  read: (text) => series(parse(text)),
};
const parts: TableDocs = {
  hint: 'Label, then value.',
  sample: languages,
  read: (text) => parse(text).rows.map(([id, value]) => ({ id, value: number(value) })),
};

/** By the id of the chart. Charts of trees and networks don't fit in a table. */
export const tables: Partial<Record<string, TableDocs>> = {
  area: lines,
  bar: parts,
  bubble: parts,
  'grouped-bar': bars,
  histogram: {
    hint: 'One column of numbers, which the chart groups into bins.',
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
    read: (text) => parse(text).rows.map(([value]) => number(value)),
  },
  line: lines,
  pie: parts,
  radar: {
    ...bars,
    sample: `Skill,Mia,Leo
Pace,91,68
Passing,72,88
Shooting,85,61
Defense,44,82
Stamina,78,75`,
  },
  scatter: {
    hint: 'Label, X value, and Y value.',
    sample: `City,Rent,Salary
Oslo,14,62
Lisbon,11,31
Berlin,12,52
Madrid,13,36
Vienna,10,54
Dublin,21,58`,
    read: (text) => parse(text).rows.map(([name, x, y]) => ({ name, x: number(x), y: number(y) })),
  },
  'stacked-bar': bars,
};

/** Source of a component with this data, without a template. */
export function sourceOf(data: unknown[]): string {
  return `import { Component } from '@angular/core';

@Component({
  selector: 'app-my-chart',
  imports: [],
  template: \`\`,
})
export class MyChart {
  readonly data = [
${data.map((item) => `    ${literal(item)},`).join('\n')}
  ];
}
`;
}
