import { Component, inject } from '@angular/core';
import { ChordComponent, NGVZ_ORDINAL_COLORS } from 'ngvz';
import { moves } from './data';

@Component({
  selector: 'app-chord-palette',
  imports: [ChordComponent],
  providers: [
    { provide: NGVZ_ORDINAL_COLORS, useValue: ['#4e79a7', '#f28e2b', '#59a14f', '#e15759'] },
  ],
  template: `
    <ngvz-chord width="400" height="400" [data]="moves" [tickStep]="10" [colors]="colors" />
  `,
})
export class ChordPalette {
  readonly moves = moves;
  readonly colors = inject(NGVZ_ORDINAL_COLORS);
}
