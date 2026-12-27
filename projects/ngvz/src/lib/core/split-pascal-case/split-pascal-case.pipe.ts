import { Pipe, PipeTransform } from '@angular/core';

/** Splits a PascalCase identifier into words, keeping acronyms together. */
@Pipe({ name: 'splitPascalCase' })
export class SplitPascalCasePipe implements PipeTransform {
  transform(value: string): string[] {
    return value.split(/(?=[A-Z][^A-Z])/g);
  }
}
