// Compiles the template of the preview, right here in the browser.
import '@angular/compiler';
import { NgComponentOutlet, PercentPipe } from '@angular/common';
import { Component, Type, computed, linkedSignal, signal } from '@angular/core';
import { curveMonotoneX } from 'd3-shape';
import * as ngvz from 'ngvz';
import { Generated, Kind, Options, defaults, generate, kinds, source } from './generate';

const available: Record<string, unknown> = { ...ngvz, PercentPipe };

/** The default colors of ngvz. */
const DEFAULT_COLORS = [
  '#257de0',
  '#f47230',
  '#00b894',
  '#f2a600',
  '#ee7fac',
  '#008a17',
  '#6a4ce2',
  '#ec4647',
];

const PALETTES = [
  { name: 'Default', colors: [] },
  {
    name: 'Blue',
    colors: [
      '#3178cb',
      '#4a89d2',
      '#639ad9',
      '#7cabe0',
      '#95bbe7',
      '#aecbee',
      '#c7dcf4',
      '#dfecfa',
    ],
  },
  {
    name: 'Green',
    colors: [
      '#2f9e6e',
      '#4bae82',
      '#67be97',
      '#83cdab',
      '#9edabf',
      '#b6e5d0',
      '#cceee0',
      '#e0f6ed',
    ],
  },
  {
    name: 'Orange',
    colors: [
      '#e0702a',
      '#e78446',
      '#ed9862',
      '#f2ac7f',
      '#f6c09c',
      '#f9d2b7',
      '#fbe1cf',
      '#fdeee3',
    ],
  },
];

/** Makes a chart by clicking, and shows the code for it. The preview runs the very same code. */
@Component({
  selector: 'app-builder',
  imports: [NgComponentOutlet],
  templateUrl: './builder.html',
  styleUrl: './builder.scss',
})
export class Builder {
  protected readonly kinds = kinds;
  protected readonly palettes = PALETTES;

  protected readonly kind = signal<Kind>(kinds[0]);
  protected readonly options = signal<Options>(defaults);
  /** Data of the user, and the chart that they entered it for. */
  protected readonly own = signal<{ kind: Kind; text: string } | null>(null);
  /** Another chart also gets the data of the user, if it can show it. */
  protected readonly usesOwn = computed(() => {
    const own = this.own();
    return !!own && (own.kind === this.kind() || !attempt(this.kind(), own.text, defaults).error);
  });
  protected readonly data = computed(() => {
    const own = this.own();
    return own && this.usesOwn() ? own.text : this.kind().sample;
  });

  private readonly result = computed(() => attempt(this.kind(), this.data(), this.options()));
  protected readonly error = computed(() => this.result().error);
  /** The last one of this chart without an error, so it stays while the data is being edited. */
  protected readonly generated = linkedSignal<
    { kind: Kind; generated?: Generated },
    Generated | undefined
  >({
    source: () => ({ kind: this.kind(), generated: this.result().generated }),
    computation: ({ kind, generated }, previous) =>
      generated ?? (previous?.source.kind === kind ? previous.value : undefined),
  });

  protected readonly preview = computed(() => {
    const generated = this.generated();
    return generated && compile(generated);
  });
  protected readonly code = computed(() => {
    const generated = this.generated();
    return generated ? source(generated) : '';
  });
  protected readonly install = computed(() =>
    ['npm install ngvz', ...(this.generated()?.imports['d3-shape'] ? ['d3-shape'] : [])].join(' '),
  );
  protected readonly colors = computed(() =>
    (this.generated()?.keys ?? []).slice(0, DEFAULT_COLORS.length).map((key, i) => ({
      key,
      value: this.options().colors[i] ?? DEFAULT_COLORS[i],
    })),
  );

  protected readonly copied = signal<string | null>(null);

  protected has(option: keyof Options): boolean {
    return this.kind().options.includes(option);
  }

  protected set(changes: Partial<Options>): void {
    this.options.update((options) => ({ ...options, ...changes }));
  }

  protected setColor(index: number, color: string): void {
    const colors = [...this.options().colors];
    colors[index] = color;
    this.set({ colors });
  }

  protected setPalette(palette: string[]): void {
    // Neighbors are easier to tell apart if there are shades to skip.
    const step = this.colors().length <= 4 ? 2 : 1;
    this.set({ colors: palette.filter((_, i) => i % step === 0) });
  }

  protected reset(): void {
    this.options.set(defaults);
    this.own.set(null);
  }

  protected async copy(what: string, text: string): Promise<void> {
    await navigator.clipboard.writeText(text);
    this.copied.set(what);
    setTimeout(() => this.copied.set(null), 2000);
  }
}

function attempt(
  kind: Kind,
  data: string,
  options: Options,
): { generated?: Generated; error?: string } {
  try {
    return { generated: generate(kind, data, options) };
  } catch (error) {
    return { error: (error as Error).message };
  }
}

let nextId = 0;

function compile({ template, styles, imports, data }: Generated): Type<unknown> {
  class Preview {
    readonly data = data;
    readonly curve = curveMonotoneX;
  }
  Component({
    selector: `app-preview-${nextId++}`,
    imports: Object.entries(imports)
      .filter(([from]) => from !== 'd3-shape')
      .flatMap(([, names]) => names.map((name) => available[name] as Type<unknown>)),
    template,
    styles,
  })(Preview);
  return Preview;
}
