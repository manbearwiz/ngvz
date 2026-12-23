import { httpResource } from '@angular/common/http';
import { Component, Type, computed, input, linkedSignal, resource, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { InputDocs } from '../charts';
import { Entry, composed, gallery, packaged } from '../gallery';
import { Recipe } from '../recipes';
import { compile, importsOf } from './compile';
import { sourceOf, tables } from './data';
import { getAttribute, getDeclaration, setAttribute, setDeclaration } from './edit';
import { Editor } from './editor';
import {
  Theme,
  Toggle,
  applyTheme,
  getTarget,
  getTitle,
  getUnit,
  setTarget,
  setTitle,
  setUnit,
  themes,
  togglesOf,
} from './features';
import { Preview } from './preview';
import { Markup, read, write } from './source';

/** The default colors of ngvz. */
const COLORS = [
  '#257de0',
  '#f47230',
  '#00b894',
  '#f2a600',
  '#ee7fac',
  '#008a17',
  '#6a4ce2',
  '#ec4647',
];

/**
 * Shows a chart with its code. The controls edit the code like a user would, so they go together
 * with edits by hand, and the code is all that there is to copy.
 */
@Component({
  selector: 'app-studio',
  imports: [Editor, Preview, RouterLink, RouterLinkActive],
  templateUrl: './studio.html',
  styleUrl: './studio.scss',
})
export class Studio {
  /** Id of an entry of the gallery. */
  readonly id = input.required<string>();

  protected readonly groups = [
    { title: 'Built-in', entries: packaged },
    { title: 'Custom', entries: composed },
  ];
  protected readonly themes = themes;

  protected readonly entry = computed(
    () => gallery.find((entry) => entry.id === this.id()) ?? gallery[0],
  );
  protected readonly look = linkedSignal<Entry, Recipe>({
    source: this.entry,
    computation: (entry) => entry.looks[0],
  });

  // The code
  private readonly file = httpResource.text(() => `${this.look().file}.ts`);
  private readonly original = resource({
    params: () => this.look(),
    loader: ({ params }) => params.load(),
  });
  protected readonly markup = linkedSignal<string, Markup>({
    source: () => (this.file.hasValue() ? this.file.value() : ''),
    computation: read,
  });

  /** Text of the table that replaces the data of the example. */
  protected readonly table = linkedSignal<Recipe, string | null>({
    source: this.look,
    computation: () => null,
  });
  protected readonly tableDocs = computed(() => tables[this.entry().id]);
  private readonly data = computed((): { items?: unknown[]; error?: string } => {
    const table = this.table();
    return table === null ? {} : attempt(() => ({ items: this.tableDocs()?.read(table) }));
  });
  private readonly source = computed(() => {
    if (this.table() !== null) {
      return sourceOf(this.data().items ?? []);
    }
    return this.file.hasValue() ? this.file.value() : '';
  });
  protected readonly code = computed(() =>
    write(this.source(), this.markup(), importsOf(this.markup().template)),
  );
  /** A file that the code imports. */
  protected readonly dataFile = computed(() => {
    const name = /from '\.\/([\w-]+)'/.exec(this.code())?.[1];
    return name && `${this.look().file.replace(/[^/]*$/, '')}${name}.ts`;
  });

  // The chart
  private readonly compiled = computed((): { type?: Type<unknown>; error?: string } => {
    const { items, error } = this.data();
    if (error) {
      return { error };
    }
    const base = items
      ? class {
          readonly data = items;
        }
      : this.original.hasValue() && this.file.hasValue()
        ? this.original.value()
        : undefined;
    const markup = this.markup();
    return base ? attempt(() => ({ type: compile(base, markup) })) : {};
  });
  /** The last one that works. */
  protected readonly component = linkedSignal<Type<unknown> | undefined, Type<unknown> | undefined>(
    {
      source: () => this.compiled().type,
      computation: (type, previous) => type ?? previous?.value,
    },
  );
  /** An error of the template that only shows once it runs. */
  protected readonly failure = linkedSignal<unknown, string | null>({
    source: this.compiled,
    computation: () => null,
  });
  protected readonly error = computed(() => this.compiled().error ?? this.failure());
  protected readonly animate = signal(false);
  protected readonly caption = computed(() => {
    const { description } = this.look();
    if (this.table() !== null) {
      return 'Custom data';
    }
    return description === this.entry().summary ? null : description;
  });

  // The controls
  private readonly tag = computed(() => `ngvz-${this.entry().id}`);
  /** Whether the template can be read, and still has the chart that the controls are for. */
  protected readonly hasChart = computed(() => {
    try {
      const { template } = this.markup();
      return !!this.entry().chart && setAttribute(template, this.tag(), 'x', 'x') !== template;
    } catch {
      return false;
    }
  });
  protected readonly toggles = computed(() => {
    const { chart } = this.entry();
    return chart ? togglesOf(chart) : [];
  });
  protected readonly inputs = computed(
    () => this.entry().chart?.inputs.filter(({ type, range }) => range ?? type === 'boolean') ?? [],
  );
  /** The one with values. */
  private readonly axis = computed(() => {
    const axes = this.entry().chart?.axes ?? [];
    if (this.hasChart() && getAttribute(this.markup().template, this.tag(), 'horizontal')) {
      return 'X';
    }
    return axes.includes('Y') ? 'Y' : axes[0];
  });
  protected readonly title = computed(() => getTitle(this.markup().template));
  protected readonly unit = computed(() => {
    const axis = this.axis();
    return axis && this.hasChart() ? getUnit(this.markup().template, axis) : null;
  });
  protected readonly hasTarget = computed(() => this.axis() === 'Y' && this.entry().id !== 'radar');
  protected readonly target = computed(() => getTarget(this.markup().template));
  protected readonly height = computed(() => {
    const height = getDeclaration(this.markup().styles, 'height');
    return height?.endsWith('rem') ? parseFloat(height) : null;
  });
  /** How many colors the chart uses. */
  protected readonly colorCount = signal(0);
  protected readonly colors = computed(() =>
    Array.from({ length: Math.min(this.colorCount(), 10) }, (_, i) => {
      // After the last one, the colors start over.
      const color = [i, i % COLORS.length]
        .map((n) => getDeclaration(this.markup().styles, `--ngvz-color-${n + 1}`))
        .find((value) => value && /^#[\da-f]{6}$/i.test(value));
      return color ?? COLORS[i % COLORS.length];
    }),
  );
  protected readonly changed = computed(() => {
    const { template, styles } = this.markup();
    const original = read(this.file.hasValue() ? this.file.value() : '');
    return this.table() !== null || template !== original.template || styles !== original.styles;
  });
  protected readonly copied = signal<string | null>(null);

  protected edit(markup: Partial<Markup>, animate = false): void {
    this.animate.set(animate);
    this.markup.update((current) => ({ ...current, ...markup }));
  }

  protected setLook(look: Recipe): void {
    this.animate.set(true);
    this.look.set(look);
  }

  protected setTheme(theme: Theme): void {
    this.edit({ styles: applyTheme(this.markup().styles, theme) }, true);
  }

  protected setColor(index: number, color: string): void {
    this.setStyle(':host', `--ngvz-color-${index + 1}`, color);
  }

  protected setHeight(height: number): void {
    this.setStyle(this.tag(), 'height', `${height}rem`);
  }

  private setStyle(selector: string, property: string, value: string): void {
    this.edit({ styles: setDeclaration(this.markup().styles, selector, property, value) });
  }

  protected toggle(toggle: Toggle, on: boolean): void {
    this.edit(toggle.set(this.markup(), on), true);
  }

  protected setTitle(title: string): void {
    this.edit({ template: setTitle(this.markup().template, title) });
  }

  protected setUnit(unit: string): void {
    const axis = this.axis();
    if (axis) {
      this.edit({ template: setUnit(this.markup().template, this.tag(), axis, unit) });
    }
  }

  protected setTarget(value: number | null): void {
    this.edit(setTarget(this.markup(), this.tag(), value));
  }

  protected inputValue({ name, type, default: fallback }: InputDocs): unknown {
    const source = getAttribute(this.markup().template, this.tag(), name);
    if (type === 'boolean') {
      return source ? !source.includes('false') : fallback === 'true';
    }
    const value = /="(-?[\d.]+)"/.exec(source ?? '')?.[1] ?? fallback;
    return Number.isNaN(Number(value)) ? null : Number(value);
  }

  protected setInput({ name, type, default: fallback }: InputDocs, value: unknown): void {
    const source =
      String(value) === fallback
        ? null
        : type === 'boolean' && value
          ? name
          : `[${name}]="${value}"`;
    this.edit({ template: setAttribute(this.markup().template, this.tag(), name, source) });
  }

  /** Replaces the data of the example. */
  protected useTable(): void {
    // The other looks use more of their component than its data.
    this.look.set(this.entry().looks[0]);
    this.table.set(this.tableDocs()?.sample ?? '');
    const name = this.entry().id === 'bubble' ? 'nodes' : 'data';
    let template = setAttribute(this.markup().template, this.tag(), name, `[${name}]="data"`);
    // These go with the data of the example.
    for (const input of ['symbolType', 'max']) {
      template = setAttribute(template, this.tag(), input, null);
    }
    this.edit({ template }, true);
  }

  protected reset(): void {
    this.animate.set(true);
    this.table.set(null);
    this.markup.set(read(this.file.hasValue() ? this.file.value() : ''));
  }

  protected onReady(element: HTMLElement): void {
    const used = Array.from(element.innerHTML.matchAll(/--ngvz-color-(\d+)/g), ([, n]) =>
      Number(n),
    );
    this.colorCount.set(Math.max(this.entry().chart ? 1 : 0, ...used));
  }

  protected async copy(what: string, text: string): Promise<void> {
    await navigator.clipboard.writeText(text);
    this.copied.set(what);
    setTimeout(() => this.copied.set(null), 2000);
  }

  /** Such as `Inner radius` for `innerRadius`. */
  protected words(name: string): string {
    const words = name.replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`);
    return words[0].toUpperCase() + words.slice(1);
  }
}

function attempt<T extends object>(action: () => T): T | { error: string } {
  try {
    return action();
  } catch (error) {
    return { error: (error as Error).message };
  }
}
