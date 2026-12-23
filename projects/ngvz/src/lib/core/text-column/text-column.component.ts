import { Component, input } from '@angular/core';

/** Stacks lines of text in a vertically centered column inside an SVG `<text>`. */
@Component({
  // An attribute, because an unknown element inside an SVG would not render.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: '[ngvzTextColumn]',
  template: `
    @for (line of ngvzTextColumn(); track $index) {
      <svg:tspan x="0" [attr.y]="13 + ($index - $count / 2 - 0.5) * 10">{{ line }}</svg:tspan>
    }
  `,
})
export class TextColumnComponent {
  readonly ngvzTextColumn = input.required<readonly string[]>();
}
