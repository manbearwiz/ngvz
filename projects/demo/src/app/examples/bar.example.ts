import { Component } from '@angular/core';
import { BarComponent } from 'ngvz';

/** Votes for the lunch of a team. */
@Component({
  selector: 'app-bar-example',
  imports: [BarComponent],
  template: `<ngvz-bar [data]="dishes" />`,
})
export class BarExample {
  readonly dishes = [
    { id: 'Tacos', value: 14 },
    { id: 'Pizza', value: 11 },
    { id: 'Ramen', value: 8 },
    { id: 'Falafel', value: 5 },
    { id: 'Soup', value: 2 },
  ];
}
