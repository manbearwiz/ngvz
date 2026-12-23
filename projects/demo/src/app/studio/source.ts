/** The parts of a component that can be edited. */
export interface Markup {
  template: string;
  styles: string;
}

const literal = (property: string) =>
  new RegExp(`^  ${property}: \`((?:\\\\.|[^\`\\\\])*)\`,\\n`, 'ms');

/** Reads the template and styles in the source of a component. */
export function read(source: string): Markup {
  return { template: text(source, 'template'), styles: text(source, 'styles') };
}

function text(source: string, property: string): string {
  const content = literal(property).exec(source)?.[1] ?? '';
  return content
    .replace(/\\([\\`$])/g, '$1')
    .replace(/^ {4}/gm, '')
    .trim();
}

/** Writes a template and styles, and the imports that they need, in the source of a component. */
export function write(source: string, { template, styles }: Markup, imports: Import[]): string {
  const written = source
    .replace(literal('styles'), '')
    .replace(
      literal('template'),
      () => property('template', template) + (styles.trim() ? property('styles', styles) : ''),
    );
  return withImports(written, imports);
}

function property(name: string, content: string): string {
  const escaped = content.trim().replace(/[\\`]|\$(?={)/g, '\\$&');
  const line = `  ${name}: \`${escaped}\`,\n`;
  return name === 'template' && !escaped.includes('\n') && line.length <= 101
    ? line
    : `  ${name}: \`\n${escaped.replace(/^(?=.)/gm, '    ')}\n  \`,\n`;
}

/** Something that a template uses, or could use. */
export interface Import {
  name: string;
  from: string;
  /** Whether it belongs in the imports of the component. */
  declarable: boolean;
  /** The field that makes it available to the template. */
  field?: string;
  used: boolean;
}

function withImports(source: string, imports: Import[]): string {
  const missing = imports.filter(
    // The component may use the name for something of its own, so its field tells them apart.
    ({ name, field, used }) =>
      used !== (field ? source.includes(field) : new RegExp(`\\b${name}\\b`).test(source)),
  );
  if (!missing.length) {
    return source;
  }
  let result = source.replace(/^ {2}imports: \[(.*?)\],\n/ms, (_, names: string) =>
    list(
      '  imports: [',
      update(
        names,
        missing.filter(({ declarable }) => declarable),
      ),
      '],',
    ),
  );
  for (const from of new Set(missing.map((item) => item.from))) {
    const statement = new RegExp(`^import \\{([^}]*)\\} from '${from}';\\n`, 'm');
    if (!statement.test(result)) {
      result = result.replace(/\n\n/, `\nimport {} from '${from}';\n\n`);
    }
    result = result.replace(statement, (_, names: string) => {
      const items = update(
        names,
        missing.filter((item) => item.from === from),
      );
      return items.length ? list('import { ', items, ` } from '${from}';`) : '';
    });
  }
  for (const { field, used } of missing) {
    if (field) {
      result = used
        ? result.replace(/^export class .*\{\n/m, (start) => `${start}  ${field}\n`)
        : result.replace(`  ${field}\n`, '');
    }
  }
  return result;
}

function update(names: string, changes: Import[]): string[] {
  const items = new Set(
    names
      .split(',')
      .map((name) => name.trim())
      .filter(Boolean),
  );
  changes.forEach(({ name, used }) => (used ? items.add(name) : items.delete(name)));
  return [...items].sort((a, b) => a.localeCompare(b));
}

/** Breaks a long list into lines. */
function list(start: string, items: string[], end: string): string {
  const line = start + items.join(', ') + end;
  const indent = /^ */.exec(start)?.[0] ?? '';
  return line.length <= 100
    ? `${line}\n`
    : `${start.trimEnd()}\n${items.map((item) => `${indent}  ${item},\n`).join('')}${indent}${end.trim()}\n`;
}
