import { Component } from '@angular/core';
import { NGVZ_ORDINAL_COLORS, PieComponent } from 'ngvz';
import { fruits } from './data';

@Component({
  selector: 'app-pie-palette',
  imports: [PieComponent],
  providers: [
    { provide: NGVZ_ORDINAL_COLORS, useValue: ['#4e79a7', '#f28e2b', '#59a14f', '#e15759'] },
  ],
  template: `<ngvz-pie width="400" height="400" [data]="fruits" />`,
})
export class PiePalette {
  readonly fruits = fruits;
}
