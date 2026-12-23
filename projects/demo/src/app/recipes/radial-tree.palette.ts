import { Component } from '@angular/core';
import { NGVZ_ORDINAL_COLORS, RadialTreeComponent } from 'ngvz';
import { animals } from './data';

@Component({
  selector: 'app-radial-tree-palette',
  imports: [RadialTreeComponent],
  providers: [
    { provide: NGVZ_ORDINAL_COLORS, useValue: ['#4e79a7', '#f28e2b', '#59a14f', '#e15759'] },
  ],
  template: `<ngvz-radial-tree width="400" height="400" [data]="animals" [labelMargin]="70" />`,
})
export class RadialTreePalette {
  readonly animals = animals;
}
