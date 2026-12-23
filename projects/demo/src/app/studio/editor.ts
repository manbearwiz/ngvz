import { angular } from '@codemirror/lang-angular';
import { css } from '@codemirror/lang-css';
import { javascript } from '@codemirror/lang-javascript';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { EditorState, StateEffect, StateField } from '@codemirror/state';
import { Decoration, DecorationSet } from '@codemirror/view';
import {
  Component,
  DestroyRef,
  ElementRef,
  afterRenderEffect,
  booleanAttribute,
  inject,
  input,
  model,
  untracked,
} from '@angular/core';
import { tags } from '@lezer/highlight';
import { EditorView, minimalSetup } from 'codemirror';

const languages = {
  html: () => angular(),
  css: () => css(),
  typescript: () => javascript({ typescript: true }),
};

const colors = HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword, tags.modifier], color: 'var(--code-keyword)' },
  { tag: [tags.tagName, tags.typeName, tags.className], color: 'var(--code-name)' },
  { tag: [tags.attributeName, tags.propertyName], color: 'var(--code-property)' },
  {
    tag: [tags.string, tags.attributeValue, tags.special(tags.string)],
    color: 'var(--code-string)',
  },
  { tag: [tags.number, tags.bool, tags.color, tags.unit], color: 'var(--code-number)' },
  { tag: tags.comment, color: 'var(--muted)', fontStyle: 'italic' },
]);

const theme = EditorView.theme({
  '&': { height: '100%', fontSize: '0.8125rem' },
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': { fontFamily: 'ui-monospace, monospace', lineHeight: '1.55' },
  '.cm-cursor': { borderColor: 'currentColor' },
  '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground':
    { background: 'var(--code-selection)' },
});

/** Marks lines that changed from the outside, such as with a control. */
const changed = StateEffect.define<{ from: number; to: number } | null>();
const changedLines = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(decorations, transaction) {
    for (const effect of transaction.effects) {
      if (effect.is(changed)) {
        const lines = [];
        if (effect.value) {
          const { doc } = transaction.state;
          const last = doc.lineAt(effect.value.to).number;
          for (let n = doc.lineAt(effect.value.from).number; n <= last; n++) {
            lines.push(Decoration.line({ class: 'cm-changed' }).range(doc.line(n).from));
          }
        }
        return Decoration.set(lines);
      }
    }
    return transaction.docChanged ? Decoration.none : decorations;
  },
  provide: (field) => EditorView.decorations.from(field),
});

/** A code editor. Highlights what changes when its value is set. */
@Component({ selector: 'app-editor', template: '', styles: ':host { display: block; }' })
export class Editor {
  readonly value = model.required<string>();
  readonly language = input.required<keyof typeof languages>();
  readonly label = input.required<string>();
  readonly readOnly = input(false, { transform: booleanAttribute });

  private view?: EditorView;

  constructor() {
    const parent = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterRenderEffect(() => {
      const value = this.value();
      untracked(() => {
        if (this.view) {
          this.replace(this.view, value);
        } else {
          this.view = this.create(parent, value);
        }
      });
    });
    inject(DestroyRef).onDestroy(() => this.view?.destroy());
  }

  private create(parent: HTMLElement, doc: string): EditorView {
    return new EditorView({
      parent,
      doc,
      extensions: [
        minimalSetup,
        languages[this.language()](),
        syntaxHighlighting(colors),
        theme,
        changedLines,
        EditorState.readOnly.of(this.readOnly()),
        EditorView.contentAttributes.of({ 'aria-label': this.label() }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            this.value.set(update.state.doc.toString());
          }
        }),
      ],
    });
  }

  /** Only replaces what is different, which keeps the cursor in its place. */
  private replace(view: EditorView, value: string): void {
    const current = view.state.doc.toString();
    if (value === current) {
      return;
    }
    let from = 0;
    while (from < value.length && value[from] === current[from]) {
      from++;
    }
    let end = 0;
    while (
      end < Math.min(value.length, current.length) - from &&
      value.at(-1 - end) === current.at(-1 - end)
    ) {
      end++;
    }
    const to = value.length - end;
    view.dispatch({
      changes: { from, to: current.length - end, insert: value.slice(from, to) },
    });
    const indent = value.slice(from, to).search(/\S/);
    const range = indent < 0 ? null : { from: from + indent, to };
    view.dispatch({ effects: changed.of(current ? range : null) });
    if (range) {
      // The editor's own scrollIntoView also scrolls the page.
      const { scrollDOM } = view;
      const { top, bottom } = view.lineBlockAt(range.from);
      const start = scrollDOM.scrollTop;
      if (top < start || bottom > start + scrollDOM.clientHeight) {
        scrollDOM.scrollTop = current ? top - scrollDOM.clientHeight / 3 : 0;
      }
    }
  }
}
