import { httpResource } from '@angular/common/http';
import { Component } from '@angular/core';
import { BuildYourOwnExample } from './examples/build-your-own.example';

@Component({
  selector: 'app-build-your-own',
  imports: [BuildYourOwnExample],
  templateUrl: './build-your-own.html',
})
export class BuildYourOwn {
  protected readonly source = httpResource.text(() => 'examples/build-your-own.example.ts');
}
