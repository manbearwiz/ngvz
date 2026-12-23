import { Component } from '@angular/core';
import { NGVZ_ORDINAL_COLORS, SunburstComponent } from 'ngvz';
import { disk } from './data';

@Component({
  selector: 'app-sunburst-palette',
  imports: [SunburstComponent],
  providers: [
    { provide: NGVZ_ORDINAL_COLORS, useValue: ['#4e79a7', '#f28e2b', '#59a14f', '#e15759'] },
  ],
  template: `<ngvz-sunburst width="400" height="400" [data]="disk" />`,
})
export class SunburstPalette {
  readonly disk = disk;
}
