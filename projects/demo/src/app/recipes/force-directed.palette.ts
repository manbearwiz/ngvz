import { Component } from '@angular/core';
import { ForceDirectedComponent, NGVZ_ORDINAL_COLORS } from 'ngvz';
import { friendships, people } from './data';

@Component({
  selector: 'app-force-directed-palette',
  imports: [ForceDirectedComponent],
  providers: [
    { provide: NGVZ_ORDINAL_COLORS, useValue: ['#4e79a7', '#f28e2b', '#59a14f', '#e15759'] },
  ],
  template: `
    <ngvz-force-directed width="400" height="300" [nodes]="people" [links]="friendships" />
  `,
})
export class ForceDirectedPalette {
  readonly friendships = friendships;
  readonly people = people;
}
