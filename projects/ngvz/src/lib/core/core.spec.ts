import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { symbolCircle, symbolTriangle, symbol } from 'd3-shape';
import { ClipPathToDirective } from './clip-path-to/clip-path-to.directive';
import { NGVZ_ORDINAL_COLORS, OrdinalColorScale } from './color-scale/color-scale';
import { ColorScalePipe } from './color-scale/color-scale.pipe';
import { FillOrdinalDirective } from './fill-ordinal/fill-ordinal.directive';
import { FormatPrefixPipe } from './format-prefix/format-prefix.pipe';
import { SplitPascalCasePipe } from './split-pascal-case/split-pascal-case.pipe';
import { SymbolDirective } from './symbol/symbol.directive';
import { SymbolPipe } from './symbol/symbol.pipe';
import { TextColumnComponent } from './text-column/text-column.component';
import { TransformDirective } from './transform/transform.directive';

@Component({
  imports: [
    ClipPathToDirective,
    ColorScalePipe,
    FillOrdinalDirective,
    SymbolDirective,
    TextColumnComponent,
    TransformDirective,
  ],
  providers: [OrdinalColorScale],
  template: `
    <svg>
      <g
        ngvzTransform
        [translateX]="10"
        [translateY]="20"
        [rotate]="rotate()"
        [translate]="translate()"
      ></g>
      <circle #circle r="5" [ngvzFillOrdinal]="key()" [colors]="colors()"></circle>
      <text [ngvzClipPathTo]="circle" [ngvzTextColumn]="lines()"></text>
      <path [ngvzSymbol]="{ x: 0, y: 0 }" [symbolSize]="size"></path>
      <desc>{{ 'a' | colorScale }}</desc>
    </svg>
  `,
})
class Host {
  readonly rotate = signal(0);
  readonly translate = signal<[number, number] | undefined>(undefined);
  readonly key = signal('a');
  readonly colors = signal<string[] | undefined>(undefined);
  readonly lines = signal(['one', '<b>two</b>']);
  readonly size = () => 100;
}

function setup() {
  TestBed.configureTestingModule({
    providers: [{ provide: NGVZ_ORDINAL_COLORS, useValue: ['red', 'green'] }],
  });
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const element: HTMLElement = fixture.nativeElement;
  return {
    fixture,
    host: fixture.componentInstance,
    query: (s: string) => element.querySelector<SVGElement>(s)!,
  };
}

describe('TransformDirective', () => {
  it('translates, and rotates only when asked to', () => {
    const { fixture, host, query } = setup();
    expect(query('g').getAttribute('transform')).toBe('translate(10, 20)');

    host.rotate.set(90);
    host.translate.set([1, 2]);
    fixture.detectChanges();
    expect(query('g').getAttribute('transform')).toBe('rotate(90)translate(1, 2)');
  });
});

describe('FillOrdinalDirective', () => {
  it('uses the injected palette, and follows input changes', () => {
    const { fixture, host, query } = setup();
    const fill = () => query('circle').style.fill;
    expect(fill()).toBe('red');

    host.key.set('b');
    fixture.detectChanges();
    expect(fill()).toBe('green');

    host.colors.set(['blue', 'yellow']);
    fixture.detectChanges();
    expect(fill()).toBe('yellow');
  });
});

describe('ColorScalePipe', () => {
  it('shares the scale of the surrounding component', () => {
    expect(setup().query('desc').textContent).toBe('red');
  });
});

describe('ClipPathToDirective', () => {
  it('clips the element to the target through generated ids', () => {
    const { query } = setup();
    const clipPath = query('clipPath');
    expect(query('text').getAttribute('clip-path')).toBe(`url(#${clipPath.id})`);
    expect(clipPath.querySelector('use')!.getAttribute('href')).toBe(`#${query('circle').id}`);
    expect(query('circle').id).not.toBe('');
  });
});

describe('TextColumnComponent', () => {
  it('renders one line per entry, without interpreting markup', () => {
    const { fixture, host, query } = setup();
    const lines = () => Array.from(query('text').children, (e) => e.textContent);
    expect(lines()).toEqual(['one', '<b>two</b>']);
    expect(query('tspan').namespaceURI).toBe('http://www.w3.org/2000/svg');

    host.lines.set(['three']);
    fixture.detectChanges();
    expect(lines()).toEqual(['three']);
  });
});

describe('symbols', () => {
  it('draws the default shape with a computed size', () => {
    expect(setup().query('path').getAttribute('d')).toBe(symbol(symbolTriangle, 100)());
  });

  it('draws the requested shape', () => {
    const pipe = TestBed.runInInjectionContext(() => new SymbolPipe());
    expect(pipe.transform({ x: 0, y: 4 }, symbolCircle, (d) => d.y)).toBe(
      symbol(symbolCircle, 4)(),
    );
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
