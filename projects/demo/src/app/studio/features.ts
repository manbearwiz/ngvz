import { ChartDocs } from '../charts';
import {
  addContent,
  getAttribute,
  getSlot,
  removeContent,
  setAttribute,
  setDeclaration,
} from './edit';
import { Markup } from './source';

/** A checkbox that changes the template of a chart. */
export interface Toggle {
  title: string;
  isOn: (template: string) => boolean;
  set: (markup: Markup, on: boolean) => Markup;
}

/** The content of the slots of a chart, by its id. */
interface Content {
  mark: string;
  label: string;
  tooltip: string;
}

const bar: Content = {
  mark: `<svg:rect
  *ngvzMark="let bar of chart"
  class="mark"
  rx="6"
  [attr.width]="bar.width"
  [attr.height]="bar.height"
  [style.fill]="bar.color"
/>`,
  label: `<ng-container *ngvzLabel="let bar of chart">{{ bar.value | ngvzCompact }}</ng-container>`,
  tooltip: `<div *ngvzTooltip="let bar of chart">
  <strong>{{ bar.datum.name }}</strong> {{ bar.series }}: {{ bar.value | number }}
</div>`,
};

/** Shown by the crosshair of lines and areas. */
const crosshair = `<div *ngvzCrosshair="let at of chart">
  @for (point of at.points; track point.series) {
    <div>{{ point.series }}: <strong>{{ point.value | number }}</strong></div>
  }
</div>`;

const contents: Record<string, Content> = {
  area: {
    mark: `<svg:path
  *ngvzMark="let area of chart"
  class="mark"
  stroke-width="2"
  fill-opacity="0.6"
  [attr.d]="area.path"
  [style.fill]="area.color"
  [style.stroke]="area.color"
/>`,
    label: `<ng-container *ngvzLabel="let area of chart">{{ area.series }}</ng-container>`,
    tooltip: `<div *ngvzTooltip="let area of chart">
  <strong>{{ area.series }}</strong> now: {{ area.points.at(-1)?.value | number }}
</div>`,
  },
  bar: {
    ...bar,
    tooltip: `<div *ngvzTooltip="let bar of chart">
  <strong>{{ bar.datum.id }}</strong> {{ bar.value | number }}
</div>`,
  },
  bubble: {
    mark: `<svg:g *ngvzMark="let bubble of chart" class="mark">
  <circle fill="none" stroke-width="2" [attr.r]="bubble.r" [style.stroke]="bubble.color" />
  <circle [attr.r]="bubble.r * 0.85" [style.fill]="bubble.color" />
</svg:g>`,
    label: `<ng-container *ngvzLabel="let bubble of chart">
  {{ bubble.datum.value | ngvzCompact }}
</ng-container>`,
    tooltip: `<div *ngvzTooltip="let bubble of chart">
  <strong>{{ bubble.datum.id }}</strong> {{ bubble.datum.value | number }}
</div>`,
  },
  chord: {
    mark: `<svg:path
  *ngvzMark="let mark of chart"
  class="mark"
  [attr.d]="mark.path"
  [style.fill]="mark.color"
  [style.fill-opacity]="mark.type === 'arc' ? 1 : 0.6"
/>`,
    label: `<ng-container *ngvzLabel="let mark of chart">
  @if (mark.type === 'arc') {
    <svg:tspan fill="white" stroke="black" stroke-width="3" paint-order="stroke">
      Group {{ mark.index + 1 }}
    </svg:tspan>
  }
</ng-container>`,
    tooltip: `<div *ngvzTooltip="let mark of chart">
  @if (mark.type === 'arc') {
    {{ mark.value | number }} in total
  } @else {
    {{ mark.value | number }} from {{ mark.source + 1 }} to {{ mark.target + 1 }}
  }
</div>`,
  },
  'force-directed': {
    mark: `<svg:rect
  *ngvzMark="let node of chart"
  class="mark"
  x="-5"
  y="-5"
  width="10"
  height="10"
  rx="3"
  [style.fill]="node.color"
/>`,
    label: `<ng-container *ngvzLabel="let node of chart">{{ node.datum.id }}</ng-container>`,
    tooltip: `<div *ngvzTooltip="let node of chart">
  <strong>{{ node.datum.id }}</strong> of group {{ node.datum.group }}
</div>`,
  },
  'grouped-bar': bar,
  histogram: {
    mark: `<svg:rect
  *ngvzMark="let bin of chart"
  class="mark"
  rx="4"
  [attr.width]="bin.width"
  [attr.height]="bin.height"
  [style.fill]="'color-mix(in oklab, var(--ngvz-color-1, #257de0), var(--ngvz-color-2, #f47230) ' + (100 * bin.x) / chart.width() + '%)'"
/>`,
    label: `<ng-container *ngvzLabel="let bin of chart">{{ bin.values.length || '' }}</ng-container>`,
    tooltip: `<div *ngvzTooltip="let bin of chart">
  <strong>{{ bin.values.length }}</strong> from {{ bin.range[0] }} to {{ bin.range[1] }}
</div>`,
  },
  line: {
    mark: `<svg:path
  *ngvzMark="let line of chart"
  class="mark"
  fill="none"
  stroke-width="4"
  stroke-linecap="round"
  [attr.d]="line.path"
  [style.stroke]="line.color"
/>`,
    label: `<ng-container *ngvzLabel="let line of chart">{{ line.points.at(-1)?.value }}</ng-container>`,
    tooltip: `<div *ngvzTooltip="let line of chart">
  <strong>{{ line.series }}</strong> now: {{ line.points.at(-1)?.value | number }}
</div>`,
  },
  pie: {
    mark: `<svg:path
  *ngvzMark="let slice of chart"
  class="mark"
  stroke-width="6"
  stroke-linejoin="round"
  [attr.d]="slice.path"
  [style.fill]="slice.color"
  [style.stroke]="slice.color"
/>`,
    label: `<ng-container *ngvzLabel="let slice of chart">
  {{ slice.datum.id }}
  <svg:tspan x="0" dy="1.2em">{{ slice.share | percent }}</svg:tspan>
</ng-container>`,
    tooltip: `<div *ngvzTooltip="let slice of chart">
  <strong>{{ slice.datum.id }}</strong> {{ slice.datum.value | number }}
</div>`,
  },
  radar: {
    mark: `<svg:path
  *ngvzMark="let shape of chart"
  class="mark"
  stroke-width="3"
  fill-opacity="0.4"
  [attr.d]="shape.path"
  [style.fill]="shape.color"
  [style.stroke]="shape.color"
/>`,
    label: `<ng-container *ngvzLabel="let shape of chart">{{ shape.series }}</ng-container>`,
    tooltip: `<div *ngvzTooltip="let shape of chart">
  <strong>{{ shape.series }}</strong>
  @for (point of shape.points; track point.datum.name) {
    <div>{{ point.datum.name }}: {{ point.value | number }}</div>
  }
</div>`,
  },
  'radial-tree': {
    mark: `<svg:circle
  *ngvzMark="let node of chart"
  class="mark"
  [attr.r]="node.leaf ? 2 : 5"
  [style.fill]="node.color"
/>`,
    label: `<ng-container *ngvzLabel="let node of chart">
  <svg:tspan [attr.font-weight]="node.leaf ? null : 'bold'">{{ node.label }}</svg:tspan>
</ng-container>`,
    tooltip: `<div *ngvzTooltip="let node of chart">{{ node.datum.id.split('.').join(' › ') }}</div>`,
  },
  scatter: {
    mark: `<svg:circle
  *ngvzMark="let point of chart"
  class="mark"
  r="8"
  fill="var(--ngvz-color-1, #257de0)"
  fill-opacity="0.5"
/>`,
    label: `<ng-container *ngvzLabel="let point of chart">{{ point.datum.y }}</ng-container>`,
    tooltip: `<div *ngvzTooltip="let point of chart">{{ point.datum.x }}, {{ point.datum.y }}</div>`,
  },
  'stacked-bar': bar,
  sunburst: {
    mark: `<svg:path
  *ngvzMark="let arc of chart"
  class="mark"
  [attr.d]="arc.path"
  [style.fill]="arc.color"
  [style.fill-opacity]="1.2 - 0.2 * arc.node.depth"
/>`,
    label: `<ng-container *ngvzLabel="let arc of chart">
  @if (arc.endAngle - arc.startAngle > 0.35) {
    {{ arc.datum.name }}
  }
</ng-container>`,
    tooltip: `<div *ngvzTooltip="let arc of chart">
  <strong>{{ arc.datum.name }}</strong> {{ arc.value | number }}
</div>`,
  },
  treemap: {
    mark: `<svg:rect
  *ngvzMark="let leaf of chart"
  class="mark"
  rx="4"
  [attr.width]="leaf.width"
  [attr.height]="leaf.height"
  [style.fill]="leaf.color"
/>`,
    label: `<ng-container *ngvzLabel="let leaf of chart">
  @if (leaf.width > 40 && leaf.height > 16) {
    <svg:tspan x="4" y="13">{{ leaf.value | ngvzCompact }}</svg:tspan>
  }
</ng-container>`,
    tooltip: `<div *ngvzTooltip="let leaf of chart">
  <strong>{{ leaf.datum.name }}</strong> {{ leaf.value | number }}
</div>`,
  },
};

const HOVER = `.mark {
  transition: filter 0.2s;
}

.mark:hover {
  filter: brightness(1.15) saturate(1.3);
}`;
const NO_LEGEND = '<ng-container ngProjectAs="ngvz-legend" />';

function slot(title: string, tag: string, directive: string, content: string): Toggle {
  return {
    title,
    isOn: (template) => getSlot(template, directive) !== undefined,
    set: ({ template, styles }, on) => {
      const current = getSlot(template, directive);
      if (on) {
        return { template: addContent(template, tag, content), styles };
      }
      return { template: current ? removeContent(template, current) : template, styles };
    },
  };
}

/** What can be switched on or off in a chart. */
export function togglesOf({ id }: ChartDocs): Toggle[] {
  const tag = `ngvz-${id}`;
  const { mark, label, tooltip } = contents[id];
  const shapes = slot('Custom shapes', tag, 'ngvzMark', mark);
  const toggles = [
    {
      ...shapes,
      set: (markup: Markup, on: boolean) => {
        const { template, styles } = shapes.set(markup, on);
        const others = styles.replace(HOVER, '').trim();
        return { template, styles: on ? `${others}\n\n${HOVER}`.trim() : others };
      },
    },
    slot('Custom labels', tag, 'ngvzLabel', label),
    slot('Custom tooltip', tag, 'ngvzTooltip', tooltip),
  ];
  if (['area', 'grouped-bar', 'line', 'radar', 'stacked-bar'].includes(id)) {
    toggles.push({
      title: 'Legend',
      isOn: (template) => !template.includes(NO_LEGEND),
      set: ({ template, styles }, on) => ({
        template: on ? removeContent(template, NO_LEGEND) : addContent(template, tag, NO_LEGEND),
        styles,
      }),
    });
  }
  if (['area', 'line'].includes(id)) {
    toggles.push(slot('Custom crosshair', tag, 'ngvzCrosshair', crosshair), {
      title: 'Smooth curves',
      isOn: (template) => getAttribute(template, tag, 'curve') !== undefined,
      set: ({ template, styles }, on) => ({
        template: setAttribute(template, tag, 'curve', on ? '[curve]="curve"' : null),
        styles,
      }),
    });
  }
  return toggles;
}

/** Text that goes with the values of an axis, such as `%`. */
export function getUnit(template: string, axis: string): string {
  const [, content = ''] = />(.*)</s.exec(getSlot(template, `ngvz${axis}Tick`) ?? '') ?? [];
  return decode(content.replace(/\{\{.*\}\}/s, '').trim());
}

export function setUnit(template: string, tag: string, axis: string, unit: string): string {
  const current = getSlot(template, `ngvz${axis}Tick`);
  const rest = current ? removeContent(template, current) : template;
  if (!unit) {
    return rest;
  }
  const value = '{{ value | ngvzCompact }}';
  const text = /^[$€£]$/.test(unit) ? unit + value : value + encode(unit);
  return addContent(
    rest,
    tag,
    `<ng-container *ngvz${axis}Tick="let value of chart">${text}</ng-container>`,
  );
}

const heading = /^<h3>(.*?)<\/h3>\n*/;

export function getTitle(template: string): string {
  return decode(heading.exec(template)?.[1] ?? '');
}

export function setTitle(template: string, title: string): string {
  const rest = template.replace(heading, '');
  return title ? `<h3>${encode(title)}</h3>\n${rest}` : rest;
}

const target =
  /^ *@let target = \w+\.y\((-?[\d.]+)\);\n *@if \(target >= 0 && target <= \w+\.height\(\)\) \{\n.*\n *\}/m;

/** Value that a line is drawn at. */
export function getTarget(template: string): number | null {
  const value = target.exec(template)?.[1];
  return value === undefined ? null : Number(value);
}

const TARGET = `.target {
  stroke: currentColor;
  stroke-dasharray: 4;
}`;

export function setTarget(markup: Markup, tag: string, value: number | null): Markup {
  const current = target.exec(markup.template)?.[0];
  const template = current ? removeContent(markup.template, current) : markup.template;
  const styles = markup.styles.replace(TARGET, '').trim();
  if (value === null) {
    return { template, styles };
  }
  return {
    template: addContent(
      template,
      tag,
      `@let target = chart.y(${value});
@if (target >= 0 && target <= chart.height()) {
  <svg:line class="target" [attr.x2]="chart.width()" [attr.y1]="target" [attr.y2]="target" />
}`,
    ),
    styles: styles.includes('.target {') ? styles : `${styles}\n\n${TARGET}`.trim(),
  };
}

/** Writes text that a user typed, without a meaning in a template. */
export function encode(text: string): string {
  // Entities don't keep braces from being an interpolation, so they get something in between.
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/@/g, '&#64;')
    .replace(/[{}]/g, (brace) => `{{ '${brace}' }}`);
}

function decode(html: string): string {
  const element = document.createElement('textarea');
  element.innerHTML = html.replace(/\{\{ '([{}])' \}\}/g, '$1');
  return element.value;
}

export interface Theme {
  name: string;
  /** CSS of the whole component, apart from its colors. */
  declarations: Record<string, string>;
  colors: string[];
}

const card = { display: 'block', padding: '1.5rem', 'border-radius': '1rem' };

/** Neighboring colors can be told apart with any color vision, apart from the shades of Mono. */
export const themes: Theme[] = [
  { name: 'Default', declarations: {}, colors: [] },
  {
    name: 'Midnight',
    declarations: {
      ...card,
      background: 'linear-gradient(160deg, #1e1b4b, #0b1026)',
      '--ngvz-background': '#1a1a45',
      color: '#e0e7ff',
      'color-scheme': 'dark',
    },
    colors: [
      '#38a3e8',
      '#3fae7a',
      '#9a7cf0',
      '#2bb0b0',
      '#e2703a',
      '#c04fa0',
      '#c08f00',
      '#e0699f',
    ],
  },
  {
    name: 'Sunset',
    declarations: {
      ...card,
      background: 'linear-gradient(160deg, #fff7ed, #ffe4e6)',
      '--ngvz-background': '#fff1ee',
      color: '#7c2d12',
      'color-scheme': 'light',
    },
    colors: [
      '#d9480f',
      '#7b3fc4',
      '#e29400',
      '#c2255c',
      '#3b7dd8',
      '#a8480a',
      '#e8628c',
      '#5f3dc4',
    ],
  },
  {
    name: 'Forest',
    declarations: {
      ...card,
      background: 'linear-gradient(160deg, #f3faf3, #dcefdf)',
      '--ngvz-background': '#eaf6ec',
      color: '#14532d',
      'color-scheme': 'light',
    },
    colors: [
      '#2b8a3e',
      '#7048e8',
      '#d6336c',
      '#c77700',
      '#1c7ed6',
      '#e8590c',
      '#0f9d94',
      '#8a5a00',
    ],
  },
  {
    name: 'Mono',
    declarations: {
      ...card,
      background: 'light-dark(#f4f4f5, #18181b)',
      '--ngvz-background': 'light-dark(#f4f4f5, #18181b)',
    },
    colors: [
      '#3178cb',
      '#639ad9',
      '#95bbe7',
      '#4585d1',
      '#7cabe0',
      '#aecbee',
      '#5892d7',
      '#c7dcf4',
    ],
  },
];

const properties = Object.keys(themes[1].declarations);

/** Styles with the look of a theme, which keep everything else. */
export function applyTheme(styles: string, { declarations, colors }: Theme): string {
  let result = styles;
  for (const property of properties) {
    result = setDeclaration(result, ':host', property, declarations[property] ?? null);
  }
  // Shades that the example comes with go too.
  const last = Math.max(8, ...Array.from(result.matchAll(/--ngvz-color-(\d+):/g), ([, n]) => +n));
  for (let i = 0; i < last; i++) {
    result = setDeclaration(result, ':host', `--ngvz-color-${i + 1}`, colors[i] ?? null);
  }
  return result;
}
