import { HttpEvent, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { of, tap } from 'rxjs';

const responses = new Map<string, HttpEvent<unknown>>();

/** Keeps the files of this site, so a chart that is made again has its data at once. */
export const cache: HttpInterceptorFn = (request, next) => {
  const response = responses.get(request.url);
  return response
    ? of(response)
    : next(request).pipe(
        tap((event) => {
          if (event instanceof HttpResponse) {
            responses.set(request.url, event);
          }
        }),
      );
};
