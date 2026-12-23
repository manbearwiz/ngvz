import { NgComponentOutlet } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, input, resource } from '@angular/core';
import { Recipe } from './recipes';

/** Shows a recipe live, next to its source. */
@Component({
  selector: 'app-recipe',
  imports: [NgComponentOutlet],
  template: `
    <h3>{{ recipe().title }}</h3>
    <p>{{ recipe().description }}</p>
    <div class="columns">
      <div class="live">
        @if (component.hasValue()) {
          <ng-container [ngComponentOutlet]="component.value()" />
        }
      </div>
      @if (source.hasValue()) {
        <pre><code>{{ source.value() }}</code></pre>
      }
    </div>
  `,
  styleUrl: './recipe.scss',
})
export class RecipeView {
  readonly recipe = input.required<Recipe>();

  protected readonly component = resource({
    params: () => this.recipe(),
    loader: ({ params }) => params.load(),
  });

  protected readonly source = httpResource.text(() => `recipes/${this.recipe().file}.ts`);
}
