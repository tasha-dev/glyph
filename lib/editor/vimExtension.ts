import { Extension } from "@tiptap/core";
import { Plugin, PluginKey, TextSelection } from "@tiptap/pm/state";
import type { Transaction } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import type { Node as PMNode } from "@tiptap/pm/model";
import type { EditorView } from "@tiptap/pm/view";
import type { Line, mode, VimOptions } from "@/type/util";
import {
  TextBuffer,
  createInitialContext,
  executeOperatorOnRange,
  processKeystroke,
} from "@vimee/core";

const getLines = (doc: PMNode): Line[] => {
  const lines: Line[] = [];
  doc.descendants((node, pos) => {
    if (!node.isTextblock) return true;
    const parts = node
      .textBetween(0, node.content.size, undefined, (leaf) =>
        leaf.type.name === "hardBreak" ? "\n" : "\uFFFC",
      )
      .split("\n");
    let textStart = pos + 1;
    parts.forEach((text, i) => {
      lines.push({
        from: pos,
        to: pos + node.nodeSize,
        textStart,
        text,
        first: i === 0,
        last: i === parts.length - 1,
        code: !!node.type.spec.code,
      });
      textStart += text.length + 1;
    });
    return false;
  });
  return lines;
};

const lcToPos = (lines: Line[], line: number, col: number) => {
  const l = lines[Math.max(0, Math.min(line, lines.length - 1))];
  return l.textStart + Math.max(0, Math.min(col, l.text.length));
};

const posToLc = (lines: Line[], pos: number) => {
  let line = 0;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].textStart <= pos) line = i;
    else break;
  }
  const l = lines[line];
  return { line, col: Math.max(0, Math.min(pos - l.textStart, l.text.length)) };
};

const charDiff = (a: string, b: string) => {
  let p = 0;
  while (p < a.length && p < b.length && a[p] === b[p]) p++;
  let s = 0;
  while (
    s < a.length - p &&
    s < b.length - p &&
    a[a.length - 1 - s] === b[b.length - 1 - s]
  )
    s++;
  return { start: p, end: a.length - s, insert: b.slice(p, b.length - s) };
};

function deleteLines(tr: Transaction, lines: Line[]) {
  const groups: Line[][] = [];
  for (const l of lines) {
    const g = groups[groups.length - 1];
    if (g && g[0].from === l.from) g.push(l);
    else groups.push([l]);
  }
  for (const g of groups.reverse()) {
    const head = g[0];
    const tail = g[g.length - 1];
    if (head.first && tail.last) tr.deleteRange(head.from, head.to);
    else if (tail.last)
      tr.delete(head.textStart - 1, tail.textStart + tail.text.length);
    else tr.delete(head.textStart, tail.textStart + tail.text.length + 1);
  }
}

function insertLines(
  tr: Transaction,
  texts: string[],
  ref: Line,
  before: boolean,
) {
  const { schema } = tr.doc.type;
  const end = ref.textStart + ref.text.length;

  if (ref.code) {
    const joined = texts.join("\n");
    if (before) tr.insertText(joined + "\n", ref.textStart);
    else tr.insertText("\n" + joined, end);
    return;
  }

  if (before ? !ref.first : !ref.last) {
    const br = schema.nodes.hardBreak;
    const nodes = texts.flatMap((t) => {
      const text = t ? [schema.text(t)] : [];
      return before ? [...text, br.create()] : [br.create(), ...text];
    });
    tr.insert(before ? ref.textStart : end, nodes);
    return;
  }

  const paragraphs = texts.map((t) =>
    schema.nodes.paragraph.create(null, t ? schema.text(t) : null),
  );

  const $from = tr.doc.resolve(ref.from);
  const item = $from.parent;

  if (["listItem", "taskItem"].includes(item.type.name)) {
    const attrs =
      "checked" in item.attrs ? { ...item.attrs, checked: false } : item.attrs;
    tr.insert(
      before ? $from.before() : $from.after(),
      paragraphs.map((p) => item.type.create(attrs, p)),
    );
    return;
  }
  tr.insert(before ? ref.from : ref.to, paragraphs);
}

function applyContent(
  view: EditorView,
  old: Line[],
  next: string[],
  before: boolean,
  hint: number,
) {
  const tr = view.state.tr;

  let p = 0;
  const max = Math.min(old.length, next.length);
  const limit = old.length === next.length ? max : Math.min(max, hint);
  while (p < limit && old[p].text === next[p]) p++;
  let s = 0;
  while (
    s < max - p &&
    old[old.length - 1 - s].text === next[next.length - 1 - s]
  )
    s++;

  const oldMid = old.slice(p, old.length - s);
  const newMid = next.slice(p, next.length - s);
  const paired = Math.min(oldMid.length, newMid.length);

  if (oldMid.length > paired) deleteLines(tr, oldMid.slice(paired));
  if (newMid.length > paired) {
    const extra = newMid.slice(paired);
    if (paired) insertLines(tr, extra, oldMid[paired - 1], false);
    else if (p === 0 || (before && old[p]))
      insertLines(tr, extra, old[p], true);
    else insertLines(tr, extra, old[p - 1], false);
  }

  for (let i = paired - 1; i >= 0; i--) {
    if (oldMid[i].text === newMid[i]) continue;
    const d = charDiff(oldMid[i].text, newMid[i]);
    const base = oldMid[i].textStart;
    tr.insertText(d.insert, base + d.start, base + d.end);
  }
  return tr;
}

const isBlank = (c?: string) => c === " " || c === "\t";

function fixOperator(key: string, ctx: any, buffer: TextBuffer) {
  const { operator, cursor, phase } = ctx;
  if (!operator) return null;
  const text = buffer.getLine(cursor.line);
  const count = Math.max(1, ctx.count);
  const cancel = {
    newCtx: {
      ...ctx,
      phase: "idle",
      operator: null,
      count: 0,
      charCommand: null,
    },
    actions: [],
  };

  if (phase === "char-pending" && "fFtT".includes(ctx.charCommand)) {
    const forward = ctx.charCommand === "f" || ctx.charCommand === "t";
    const hay = forward
      ? text.slice(cursor.col + 1)
      : text.slice(0, cursor.col);
    return key.length === 1 && hay.split(key).length > count ? null : cancel;
  }
  if (phase !== "operator-pending" || !["d", "c", "y"].includes(operator))
    return null;

  let end: { line: number; col: number };

  if (key === "l" || key === "ArrowRight") {
    end = { line: cursor.line, col: Math.min(text.length, cursor.col + count) };
  } else if (
    key === "w" &&
    operator === "c" &&
    text[cursor.col] &&
    !isBlank(text[cursor.col])
  ) {
    let col = cursor.col;
    for (let i = 0; i < count; i++) {
      const m = /^[ \t]*(\w+|[^\w \t]+)/.exec(text.slice(col));
      if (m) col += m[0].length;
    }
    end = { line: cursor.line, col };
  } else if (key === "w" || key === "W") {
    let at = cursor;
    let atEnd = false;
    for (let i = 0; i < count; i++) {
      const probe = processKeystroke(
        key,
        { ...ctx, cursor: at, operator: null, phase: "idle", count: 0 },
        buffer,
      ).newCtx.cursor;
      atEnd =
        probe.line > at.line ||
        (probe.line === at.line && probe.col === at.col);
      if (i < count - 1 && probe.line > at.line) atEnd = false;
      if (atEnd) break;
      at = probe;
    }
    end = atEnd ? { line: at.line, col: buffer.getLineLength(at.line) } : at;
  } else return null;

  buffer.saveUndoPoint(cursor);
  const r = executeOperatorOnRange(
    operator,
    { start: cursor, end, linewise: false, inclusive: false },
    buffer,
    cursor,
  );
  const reg = ctx.selectedRegister;
  return {
    newCtx: {
      ...cancel.newCtx,
      mode: r.newMode,
      cursor: r.newCursor,
      register: r.yankedText,
      registers: reg
        ? { ...ctx.registers, [reg]: r.yankedText }
        : ctx.registers,
      selectedRegister: null,
    },
    actions: r.actions,
  };
}

function runKey(key: string, ctx: any, buffer: TextBuffer) {
  const fixed = fixOperator(key, ctx, buffer);
  if (fixed) return fixed;

  const visual = ctx.mode === "visual" || ctx.mode === "visual-line";
  const charSearch =
    ctx.phase === "char-pending" ||
    (ctx.phase === "idle" && ["f", "F", "t", "T", ";", ","].includes(key));
  if (visual && charSearch && key !== "Escape") {
    const res = processKeystroke(key, { ...ctx, mode: "normal" }, buffer);
    return { ...res, newCtx: { ...res.newCtx, mode: ctx.mode } };
  }
  return processKeystroke(key, ctx, buffer);
}

const viewport = (view: EditorView, lines: Line[]) => {
  const visible = lines
    .map((l, i) => ({ i, c: view.coordsAtPos(l.textStart) }))
    .filter(({ c }) => c.bottom > 0 && c.top < window.innerHeight);
  return visible.length
    ? { viewportTopLine: visible[0].i, viewportHeight: visible.length }
    : {};
};

const NAMED_KEYS = [
  "Escape",
  "Enter",
  "Backspace",
  "Delete",
  "Tab",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
];

export const Vim = Extension.create<VimOptions>({
  name: "vim",

  addProseMirrorPlugins() {
    const { editor, options } = this;
    let ctx: any = createInitialContext({ line: 0, col: 0 });
    let lastMode = ctx.mode;
    let wantCol = 0;
    let seen: { doc: PMNode; anchor: number; head: number } | null = null;

    const publishMode = (view: EditorView) => {
      view.dom.dataset.vimMode = ctx.mode;
      if (ctx.mode !== lastMode) {
        lastMode = ctx.mode;
        options.onModeChange?.(ctx.mode as mode);
      }
    };

    const sync = (view: EditorView, lines: Line[]) => {
      const { doc, selection } = view.state;
      const { anchor, head } = selection;
      if (seen?.doc === doc && seen.anchor === anchor && seen.head === head)
        return;
      if (ctx.mode.startsWith("visual"))
        ctx = { ...ctx, mode: "normal", visualAnchor: null };
      const cursor = posToLc(lines, head);
      if (ctx.mode === "normal")
        cursor.col = Math.min(
          cursor.col,
          Math.max(0, lines[cursor.line].text.length - 1),
        );
      ctx = { ...ctx, cursor };
      wantCol = cursor.col;
    };

    return [
      new Plugin({
        key: new PluginKey("vim"),
        props: {
          handleKeyDown(view, e) {
            const altGr = e.getModifierState?.("AltGraph");
            if (e.metaKey || (e.altKey && !altGr)) return false;
            if (e.key.length > 1 && !NAMED_KEYS.includes(e.key)) return false;
            if (e.isComposing) return false;
            if (ctx.mode === "insert" && e.key !== "Escape") return false;
            if (ctx.mode === "normal" && ctx.phase === "idle") {
              const undo = e.key === "u" && !e.ctrlKey;
              const redo = e.ctrlKey && e.key === "r";
              if (undo || redo) {
                e.preventDefault();
                for (let i = 0; i < Math.max(1, ctx.count); i++)
                  editor.commands[undo ? "undo" : "redo"]();
                ctx = { ...ctx, count: 0 };
                return true;
              }
            }
            if (e.ctrlKey && !altGr) return false;
            e.preventDefault();

            const lines = getLines(view.state.doc);
            const buffer = new TextBuffer(lines.map((l) => l.text).join("\n"));
            sync(view, lines);
            if (["H", "M", "L"].includes(e.key))
              ctx = { ...ctx, ...viewport(view, lines) };

            const prev = ctx;
            const { newCtx, actions } = runKey(e.key, ctx, buffer);
            ctx = newCtx;

            const tr = applyContent(
              view,
              lines,
              buffer.getContent().split("\n"),
              e.key === "O" || e.key === "P",
              buffer.getLineCount() > lines.length
                ? ctx.cursor.line
                : Math.min(prev.cursor.line, ctx.cursor.line),
            );

            const nl = getLines(tr.doc);

            const moving =
              !prev.operator &&
              prev.phase !== "char-pending" &&
              ctx.mode !== "command-line";
            let { line, col } = ctx.cursor;
            const last = Math.max(0, buffer.getLineLength(line) - 1);
            if (moving && ["j", "k", "ArrowUp", "ArrowDown"].includes(e.key)) {
              col = Math.min(wantCol, last);
            } else {
              if (
                moving &&
                (e.key === "w" || e.key === "W") &&
                line > prev.cursor.line
              )
                col = Math.min(
                  last,
                  Math.max(0, buffer.getLine(line).search(/\S/)),
                );
              if (ctx.phase === "idle" && ctx.count === 0)
                wantCol = e.key === "$" ? Infinity : col;
            }
            ctx = { ...ctx, cursor: { line, col } };

            const head = lcToPos(nl, line, col);
            const anchor = ctx.visualAnchor;

            if (ctx.mode === "visual" && anchor) {
              const a = lcToPos(nl, anchor.line, anchor.col);
              const max = tr.doc.content.size - 1;
              const [from, to] =
                a <= head
                  ? [a, Math.min(head + 1, max)]
                  : [Math.min(a + 1, max), head];
              tr.setSelection(TextSelection.create(tr.doc, from, to));
            } else if (ctx.mode === "visual-line" && anchor) {
              const down = anchor.line <= line;
              const top = nl[Math.min(anchor.line, line)];
              const bottom = nl[Math.max(anchor.line, line)];
              const start = top.textStart;
              const stop = bottom.textStart + bottom.text.length;
              tr.setSelection(
                TextSelection.create(
                  tr.doc,
                  down ? start : stop,
                  down ? stop : start,
                ),
              );
            } else {
              tr.setSelection(TextSelection.create(tr.doc, head));
            }
            const { selection } = tr;
            seen = {
              doc: tr.doc,
              anchor: selection.anchor,
              head: selection.head,
            };

            view.dispatch(tr.setMeta("vim", true).scrollIntoView());
            seen.doc = view.state.doc;
            publishMode(view);
            for (const a of actions as any[]) {
              if (a.type === "yank") options.onYank?.(a.text ?? "");
              if (a.type === "save")
                options.onSave?.((editor as any).getMarkdown());
            }
            return true;
          },

          decorations(state) {
            if (ctx.mode === "insert") return null;
            let { head } = state.selection;
            if (ctx.mode.startsWith("visual"))
              head = lcToPos(
                getLines(state.doc),
                ctx.cursor.line,
                ctx.cursor.col,
              );
            const $h = state.doc.resolve(head);
            if (!$h.parent.isTextblock) return null;
            const next = $h.parent.textBetween(
              $h.parentOffset,
              Math.min($h.parentOffset + 1, $h.parent.content.size),
              "",
              "\n",
            );
            if (next && next !== "\n") {
              return DecorationSet.create(state.doc, [
                Decoration.inline(head, head + 1, { class: "vim-cursor" }),
              ]);
            }
            const w = document.createElement("span");
            w.className = "vim-cursor vim-cursor-eol";
            w.textContent = "\u00a0";
            return DecorationSet.create(state.doc, [
              Decoration.widget(head, w, { side: -1 }),
            ]);
          },
        },
        view(view) {
          view.dom.dataset.vimMode = ctx.mode;
          return {};
        },
      }),
    ];
  },
});
