import { TestBed } from '@angular/core/testing';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { EditorView } from '@codemirror/view';
import { routes } from '../app.routes';
import { gallery, packaged } from '../gallery';
import { answer, sourceOfFile } from '../../../testing';
import { importsOf } from './compile';
import { tables } from './data';
import { getAttribute, setAttribute, setDeclaration } from './edit';
import { getTarget, getTitle, getUnit, setTarget, setTitle, setUnit } from './features';
import { read, write } from './source';

const looks = gallery.flatMap((entry) => entry.looks);

describe('editing', () => {
  it.each(looks)('leaves $file as it is without changes', ({ file }) => {
    const source = sourceOfFile(`${file}.ts`);
    const markup = read(source);
    expect(markup.template).not.toBe('');
    expect(write(source, markup, importsOf(markup.template))).toBe(source);
  });

  it('writes changes and what they need', () => {
    const source = sourceOfFile('examples/pie.example.ts');
    const template =
      '<ngvz-pie #chart [data]="data.value()"><b *ngvzTooltip="let slice of chart">`${{ slice.share | percent }}</b></ngvz-pie>';
    const changed = write(source, { template, styles: '' }, importsOf(template));
    expect(changed).toContain("import { PercentPipe } from '@angular/common';");
    expect(changed).toContain('NgvzTooltipDirective');
    expect(changed).not.toContain('styles:');
    expect(read(changed)).toEqual({ template, styles: '' });
  });

  it('adds the field that smooth curves need', () => {
    const source = sourceOfFile('examples/line.example.ts');
    const template = '<ngvz-line [data]="rates.value()" [curve]="curve" />';
    const changed = write(source, { template, styles: '' }, importsOf(template));
    expect(changed).toContain("import { curveMonotoneX } from 'd3-shape';");
    expect(changed).toContain('export class LineExample {\n  readonly curve = curveMonotoneX;\n');
  });

  it('changes attributes', () => {
    const template = '<ngvz-area [data]="data" stacked />';
    const set = (name: string, source: string | null) =>
      setAttribute(template, 'ngvz-area', name, source);
    expect(getAttribute(template, 'ngvz-area', 'stacked')).toBe('stacked');
    expect(set('stacked', null)).toBe('<ngvz-area [data]="data" />');
    expect(set('data', '[data]="other"')).toBe('<ngvz-area [data]="other" stacked />');
    expect(set('utc', 'utc')).toBe('<ngvz-area [data]="data" stacked utc />');
    expect(() => setAttribute('<b>\n</i>', 'b', 'id', 'id')).toThrow(/^Line 2/);
  });

  it('changes declarations and keeps the rest', () => {
    const styles = '/* Mine */\nb {\n  color: red;\n}';
    expect(setDeclaration(styles, 'b', 'color', 'blue')).toBe(styles.replace('red', 'blue'));
    expect(setDeclaration(styles, 'b', 'top', '0')).toContain('color: red;\n  top: 0;\n}');
    expect(setDeclaration(styles, 'i', 'top', '0')).toBe(`i {\n  top: 0;\n}\n\n${styles}`);
  });

  it('changes texts and values', () => {
    const chart = '<ngvz-line [data]="data" />';
    const text = "It's {{ a }} @if <b> &#64;";
    expect(getTitle(setTitle(chart, text))).toBe(text);
    expect(setTitle(setTitle(chart, text), '').trim()).toBe(chart);
    const withUnit = setUnit(chart, 'ngvz-line', 'Y', '%');
    expect(getUnit(withUnit, 'Y')).toBe('%');
    const withTarget = setTarget({ template: withUnit, styles: '' }, 'ngvz-line', 5);
    expect(getTarget(withTarget.template)).toBe(5);
    expect(getUnit(withTarget.template, 'Y')).toBe('%');
  });
});

describe('studio', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding()), provideHttpClientTesting()],
    });
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
  });

  async function open(id: string) {
    const harness = await RouterTestingHarness.create(`/charts/${id}`);
    const element = harness.routeNativeElement!;
    const preview = element.querySelector('app-preview')!;
    // The default interval of 50 ms is most of the time that these tests take.
    const until = (check: () => void) =>
      vi.waitFor(
        () => {
          harness.detectChanges();
          answer();
          check();
        },
        { interval: 5 },
      );
    await until(() =>
      expect(preview.querySelector('svg :is(path[d], rect, circle)')).not.toBeNull(),
    );
    const button = (label: string) =>
      Array.from(element.querySelectorAll('button')).find(
        ({ textContent }) => textContent?.trim() === label,
      )!;
    const control = (label: string) =>
      Array.from(element.querySelectorAll('.controls label'))
        .find(({ textContent }) => textContent?.trim() === label)
        ?.querySelector('input');
    const type = (field: HTMLInputElement | HTMLTextAreaElement, value: string) => {
      field.value = value;
      field.dispatchEvent(new Event('input'));
      harness.detectChanges();
    };
    return {
      element,
      preview,
      until,
      button,
      control,
      type,
      error: () => element.querySelector('.error')?.textContent,
      code: () => element.querySelector('.component .cm-content')?.textContent,
    };
  }

  it.each(packaged)('changes the $id chart with every control', async ({ id }) => {
    const { element, preview, until, button, control, type, error } = await open(id);
    const parts = Array.from(
      element.querySelectorAll<HTMLInputElement>('fieldset:nth-of-type(2) input'),
    );
    expect(parts.length).toBeGreaterThan(2);
    for (const part of parts.filter(({ checked }) => !checked)) {
      part.click();
    }
    button('Midnight').click();
    ['Unit', 'Reference line'].forEach((label) => {
      const field = control(label);
      if (field) {
        type(field, '1');
      }
    });
    type(control('Title')!, 'My title');
    await until(() => {
      expect(preview.querySelector('h3')?.textContent).toBe('My title');
      expect(preview.querySelector('.mark')).not.toBeNull();
    });
    expect(error()).toBeUndefined();
    expect(preview.querySelector('svg :is(path[d], rect, circle)')).not.toBeNull();
    expect(preview.innerHTML).not.toMatch(/NaN|undefined/);

    button('Reset').click();
    await until(() => expect(preview.querySelector('h3')).toBeNull());
  });

  it.each(Object.keys(tables))('shows your own data in the %s chart', async (id) => {
    const { element, until, button, error, type } = await open(id);
    button('Use custom data').click();
    await until(() => expect(element.querySelector('textarea')).not.toBeNull());
    await until(() => expect(element.querySelector('.component')?.textContent).toContain('data ='));
    expect(error()).toBeUndefined();
    type(element.querySelector('textarea')!, '?');
    await until(() => expect(error()).toBeTruthy());
  });

  it('keeps the last chart that works', async () => {
    const { element, preview, until, error } = await open('pie');
    const slices = () => preview.querySelectorAll('path[d]').length;
    const before = slices();
    const editor = element.querySelector<HTMLElement>('[aria-label="Chart HTML"]')!;
    EditorView.findFromDOM(editor)!.dispatch({
      changes: { from: 0, to: '<ngvz-pie'.length, insert: '<ngvz-pi' },
    });
    await until(() => expect(error()).toContain('ngvz-pi'));
    expect(slices()).toBe(before);
    expect(element.querySelector('.controls')?.textContent).toContain('chart tag is missing');
  });
});
