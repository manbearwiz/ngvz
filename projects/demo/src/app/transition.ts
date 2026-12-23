/** Fades from one state of the page to the next, where the browser can. */
export function transition(update: () => void | Promise<void>): void {
  if (!('startViewTransition' in document)) {
    void update();
    return;
  }
  // The update still happens if the next transition comes before the end of this one.
  document.startViewTransition(update).ready.catch(() => undefined);
}
