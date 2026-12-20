import { EditorView, keymap, lineNumbers, highlightActiveLine, drawSelection } from "@codemirror/view";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { python } from "@codemirror/lang-python";
import { indentUnit, bracketMatching } from "@codemirror/language";
import { oneDark } from "@codemirror/theme-one-dark";
export function mount(parent, doc, save) {
  const view = new EditorView({
    parent,
    doc,
    extensions: [
      python(),
      oneDark,
      lineNumbers(),
      history(),
      highlightActiveLine(),
      drawSelection(),
      bracketMatching(),
      indentUnit.of("    "),
      EditorView.lineWrapping,
      EditorView.contentAttributes.of({ "aria-label": "Python code", spellcheck: "false" }),
      keymap.of([indentWithTab, ...defaultKeymap, ...historyKeymap]),
      EditorView.updateListener.of((u) => {
        if (u.docChanged) save(u.state.doc.toString());
      }),
    ],
  });
  return view;
}
