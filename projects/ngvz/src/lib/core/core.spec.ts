import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { symbol, symbolCircle, symbolStar } from 'd3-shape';
import { ColorPipe, OrdinalColorScale } from './color/color';
import { CompactPipe } from './compact/compact.pipe';
import { axisLimit } from './scale';
import { visiblePoints } from './series';
import { FormatPrefixPipe } from './format-prefix/format-prefix.pipe';
import { SplitPascalCasePipe } from './split-pascal-case/split-pascal-case.pipe';
import { SymbolPipe } from './symbol/symbol.pipe';

@Component({
  imports: [ColorPipe],
  providers: [OrdinalColorScale],
  template: `
    <svg>
      <circle r="5" [style.fill]="key() | ngvzColor"></circle>
      <text>{{ 'a' | ngvzColor }}</text>
    </svg>
  `,
})
class Host {
  readonly key = signal('a');
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const element: HTMLElement = fixture.nativeElement;
  return {
    fixture,
    host: fixture.componentInstance,
    query: (s: string) => element.querySelector<SVGElement>(s)!,
  };
}

describe('axisLimit', () => {
  it.each([
    [5, 5],
    ['0', 0],
    [new Date(7), 7],
    ['', null],
    [NaN, null],
    [null, null],
    [undefined, null],
  ])('turns %s into %s', (value, expected) => {
    expect(axisLimit(value)).toBe(expected);
  });
});

describe('visiblePoints', () => {
  const points = (...positions: ([x: number, y: number] | null)[]) =>
    positions.map((position) => position && { x: position[0], y: position[1] });

  it('keeps the first, lowest, highest and last point of each pixel, in order', () => {
    expect(
      visiblePoints(
        points(
          [0, 5],
          [0.1, 6],
          [0.2, 9],
          [0.3, 4],
          [0.4, 1],
          [0.5, 3],
          [0.6, 5],
          [1, 5],
          [1.5, 5],
        ),
      ),
    ).toEqual(points([0, 5], [0.2, 9], [0.4, 1], [0.6, 5], [1, 5], [1.5, 5]));
  });

  it('keeps gaps, also within a pixel', () => {
    const line = points(null, [0, 1], null, [0.5, 2], [3, 3], null);
    expect(visiblePoints(line)).toEqual(line);
    expect(visiblePoints([])).toEqual([]);
  });
});

describe('ColorPipe', () => {
  it('maps keys to CSS variables, and shares the scale of the surrounding component', () => {
    const { fixture, host, query } = setup();
    expect(query('circle').style.fill).toMatch(/^var\(--ngvz-color-1, light-dark\(/);
    expect(query('text').textContent).toBe(query('circle').style.fill);

    host.key.set('b');
    fixture.detectChanges();
    expect(query('circle').style.fill).toContain('--ngvz-color-2');
  });

  it('keeps the color of a key, and reuses the defaults when they run out', () => {
    const scale = new OrdinalColorScale();
    const colors = Array.from({ length: 9 }, (_, i) => scale.color(i));
    expect(scale.color(3)).toBe(colors[3]);
    expect(colors[8]).toBe(`var(--ngvz-color-9, ${colors[0]})`);
  });
});

describe('SymbolPipe', () => {
  it('draws a symbol of a size', () => {
    const pipe = new SymbolPipe();
    expect(pipe.transform(symbolStar)).toBe(symbol(symbolStar, 64)());
    expect(pipe.transform(symbolCircle, 4)).toBe(symbol(symbolCircle, 4)());
  });
});

describe('CompactPipe', () => {
  it.each([
    [0, '0'],
    [0.1 + 0.2, '0.3'],
    [800, '800'],
    [1500, '1.5k'],
  ])('formats %d as %s', (value, expected) => {
    expect(new CompactPipe().transform(value)).toBe(expected);
  });
});

describe('FormatPrefixPipe', () => {
  it('formats with the prefix of the reference value', () => {
    const pipe = new FormatPrefixPipe();
    expect(pipe.transform(5000)).toBe('5k');
    expect(pipe.transform(2_500_000, ',.1', 1e6)).toBe('2.5M');
  });
});

describe('SplitPascalCasePipe', () => {
  const pipe = new SplitPascalCasePipe();

  it.each([
    ['AgglomerativeCluster', ['Agglomerative', 'Cluster']],
    ['HTMLParser', ['HTML', 'Parser']],
    ['', []],
    [undefined, []],
  ])('splits %s', (value, expected) => {
    expect(pipe.transform(value)).toEqual(expected);
  });
});
