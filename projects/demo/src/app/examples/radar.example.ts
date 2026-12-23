import { Component } from '@angular/core';
import { BarDatum, RadarComponent } from 'ngvz';

/** Ratings of two phones, from 0 to 10. */
@Component({
  selector: 'app-radar-example',
  imports: [RadarComponent],
  template: `<ngvz-radar [data]="ratings" [max]="10" />`,
})
export class RadarExample {
  readonly ratings: BarDatum[] = [
    { name: 'Battery', values: new Map(Object.entries({ 'Nova 5': 6, 'Pico X': 9 })) },
    { name: 'Camera', values: new Map(Object.entries({ 'Nova 5': 9, 'Pico X': 5 })) },
    { name: 'Speed', values: new Map(Object.entries({ 'Nova 5': 9, 'Pico X': 6 })) },
    { name: 'Screen', values: new Map(Object.entries({ 'Nova 5': 8, 'Pico X': 7 })) },
    { name: 'Price', values: new Map(Object.entries({ 'Nova 5': 4, 'Pico X': 9 })) },
    { name: 'Weight', values: new Map(Object.entries({ 'Nova 5': 5, 'Pico X': 8 })) },
  ];
}
