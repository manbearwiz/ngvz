import { Component } from '@angular/core';
import { BubbleComponent, NGVZ_ORDINAL_COLORS } from 'ngvz';
import { languages } from './data';

@Component({
  selector: 'app-bubble-palette',
  imports: [BubbleComponent],
  providers: [
    { provide: NGVZ_ORDINAL_COLORS, useValue: ['#4e79a7', '#f28e2b', '#59a14f', '#e15759'] },
  ],
  template: `<ngvz-bubble width="400" height="400" [nodes]="languages" />`,
})
export class BubblePalette {
  readonly languages = languages;
}
