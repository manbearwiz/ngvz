import {
  CurrencyPipe,
  DatePipe,
  DecimalPipe,
  NgTemplateOutlet,
  PercentPipe,
} from '@angular/common';
// Compiles templates right here in the browser.
import '@angular/compiler';
import { Component, Type, reflectComponentType } from '@angular/core';
import { curveMonotoneX } from 'd3-shape';
import * as ngvz from 'ngvz';
import { parse, walk } from './edit';
import { Import, Markup } from './source';

/** What the compiler left in a component, directive or pipe. */
interface Compiled {
  ɵcmp?: { selectors: string[][] };
  ɵdir?: { selectors: string[][] };
  ɵpipe?: { name: string };
}

const available = [
  ...Object.entries({ CurrencyPipe, DatePipe, DecimalPipe, NgTemplateOutlet, PercentPipe }).map(
    ([name, type]) => ({ name, type, from: '@angular/common' }),
  ),
  ...Object.entries(ngvz).map(([name, type]) => ({ name, type, from: 'ngvz' })),
].flatMap(({ name, type, from }) => {
  const { ɵcmp, ɵdir, ɵpipe } = type as Compiled;
  // Such as `ngvz-pie`, or `g` with the attribute `ngvzAxis`.
  const [tag, attribute] = (ɵcmp ?? ɵdir)?.selectors[0] ?? [];
  const usage = ɵpipe
    ? `(?<!\\|)\\|\\s*${ɵpipe.name}\\b`
    : attribute
      ? `\\b${attribute}\\b`
      : `<${tag}\\b`;
  return ɵpipe || tag !== undefined
    ? [{ name, from, type: type as unknown as Type<unknown>, usage: new RegExp(usage), tag }]
    : [];
});

/** What a template can use, and whether it does. */
export function importsOf(template: string): Import[] {
  return [
    ...available.map(({ name, from, usage }) => ({
      name,
      from,
      declarable: true,
      used: usage.test(template),
    })),
    {
      name: 'curveMonotoneX',
      from: 'd3-shape',
      declarable: false,
      field: 'readonly curve = curveMonotoneX;',
      used: /\[curve\]="curve"/.test(template),
    },
  ];
}

/** Finds typos in the names of charts and their inputs, which Angular would only log. */
export function check(template: string): void {
  for (const node of walk(parse(template))) {
    if (!node.name?.startsWith('ngvz-')) {
      continue;
    }
    const component = available.find(({ tag }) => tag === node.name);
    if (!component) {
      throw new Error(`Unknown component <${node.name}>.`);
    }
    const inputs = reflectComponentType(component.type)?.inputs.map((input) => input.templateName);
    const unknown = node.inputs?.find(
      ({ name, sourceSpan }) =>
        !inputs?.includes(name) &&
        !(name in document.body) &&
        /^\[[\w-]+\]/.test(sourceSpan.toString()),
    );
    if (unknown) {
      throw new Error(
        `Unknown input "${unknown.name}" on <${node.name}>. Valid inputs: ${inputs?.join(', ')}.`,
      );
    }
  }
}

let nextId = 0;

/** Makes a component with another template and other styles. Throws if they have an error. */
export function compile(base: Type<unknown>, { template, styles }: Markup): Type<unknown> {
  check(template);
  class Edited extends (base as Type<object>) {
    readonly curve = curveMonotoneX;
  }
  Component({
    selector: `app-edited-${nextId++}`,
    imports: available.map(({ type }) => type),
    // Colors start from the first one again.
    providers: [ngvz.OrdinalColorScale],
    template,
    styles,
  })(Edited);
  // Compiles it now instead of when it is first used.
  void (Edited as Compiled).ɵcmp;
  return Edited;
}
