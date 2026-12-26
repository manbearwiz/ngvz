import { Component, input } from '@angular/core';
import { Data } from '../data';

export const providers = [];

export const convert = (data: Data) => data;

/** The app without a chart library, to subtract from the size of the others. */
@Component({ selector: 'app-chart', template: '' })
export class Chart {
  readonly chart = input.required<Data>();
}
