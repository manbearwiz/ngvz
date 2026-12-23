import { Component } from '@angular/core';
import { NGVZ_ORDINAL_COLORS, TreemapComponent } from 'ngvz';
import { disk } from './data';

@Component({
  selector: 'app-treemap-palette',
  imports: [TreemapComponent],
  providers: [
    { provide: NGVZ_ORDINAL_COLORS, useValue: ['#4e79a7', '#f28e2b', '#59a14f', '#e15759'] },
  ],
  template: `<ngvz-treemap width="480" height="300" [nodes]="disk" />`,
})
export class TreemapPalette {
  readonly disk = disk;
}
