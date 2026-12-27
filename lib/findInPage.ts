import { Segment } from "@/type/util";

const MAX_MATCHES = 5000;
const SKIP_TAGS = new Set([
  "SCRIPT",
  "STYLE",
  "NOSCRIPT",
  "TEMPLATE",
  "TEXTAREA",
  "SELECT",
  "OPTION",
]);

export function blockOf(
  el: Element,
  root: Element,
  cache: Map<Element, Element>,
): Element {
  const cached = cache.get(el);
  if (cached) return cached;
  let cur: Element | null = el;
  while (cur && cur !== root) {
    const display = getComputedStyle(cur).display;
    if (display !== "inline" && display !== "contents") break;
    cur = cur.parentElement;
  }
  const result = cur ?? root;
  cache.set(el, result);
  return result;
}

export function isSearchable(
  parent: Element,
  cache: Map<Element, boolean>,
): boolean {
  const cached = cache.get(parent);
  if (cached !== undefined) return cached;
  let ok =
    !SKIP_TAGS.has(parent.tagName) && !parent.closest("[data-find-ignore]");
  if (ok) {
    const el = parent as unknown as {
      checkVisibility?: (o?: object) => boolean;
    };
    ok =
      typeof el.checkVisibility === "function"
        ? el.checkVisibility({ visibilityProperty: true })
        : parent.getClientRects().length > 0;
  }
  cache.set(parent, ok);
  return ok;
}

export function findRanges(
  root: HTMLElement,
  query: string,
  opts: { matchCase: boolean; wholeWord: boolean },
): Range[] {
  if (!query) return [];

  const segments: Segment[] = [];
  const blockCache = new Map<Element, Element>();
  const okCache = new Map<Element, boolean>();
  let text = "";
  let prevBlock: Element | null = null;

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let n: Node | null;
  while ((n = walker.nextNode())) {
    const t = n as Text;
    const parent = t.parentElement;
    if (!parent || !t.data || !isSearchable(parent, okCache)) continue;
    const block = blockOf(parent, root, blockCache);
    if (prevBlock && block !== prevBlock) text += "\n"; // never match across blocks
    segments.push({ node: t, start: text.length });
    text += t.data;
    prevBlock = block;
  }
  if (!segments.length) return [];

  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const word = "[\\p{L}\\p{N}_]";
  const source = opts.wholeWord ? `(?<!${word})${escaped}(?!${word})` : escaped;
  const re = new RegExp(source, opts.matchCase ? "gu" : "giu");

  // last segment whose start <= offset
  const locate = (offset: number) => {
    let lo = 0;
    let hi = segments.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (segments[mid].start <= offset) lo = mid;
      else hi = mid - 1;
    }
    return segments[lo];
  };

  const ranges: Range[] = [];
  for (const m of text.matchAll(re)) {
    if (!m[0]) continue;
    const s = m.index!;
    const e = s + m[0].length;
    const a = locate(s);
    const b = locate(e - 1);
    const range = document.createRange();
    range.setStart(a.node, s - a.start);
    range.setEnd(b.node, e - b.start);
    ranges.push(range);
    if (ranges.length >= MAX_MATCHES) break;
  }
  return ranges;
}

export function isScrollable(el: HTMLElement) {
  const { overflowY } = getComputedStyle(el);
  return (
    /(auto|scroll|overlay)/.test(overflowY) && el.scrollHeight > el.clientHeight
  );
}

export function scrollRangeIntoView(range: Range) {
  let el: HTMLElement | null = range.startContainer.parentElement;
  const margin = 96; // keeps the match clear of the find bar / edges
  const center = (scroller: Element, top: number, bottom: number) => {
    const rect = range.getBoundingClientRect();
    if (rect.top >= top + margin && rect.bottom <= bottom - margin) return;
    const delta = rect.top + rect.height / 2 - (top + bottom) / 2;
    scroller.scrollBy({ top: delta, behavior: "instant" as ScrollBehavior });
  };
  while (el && el !== document.body && el !== document.documentElement) {
    if (isScrollable(el)) {
      const b = el.getBoundingClientRect();
      center(el, b.top, b.bottom);
    }
    el = el.parentElement;
  }
  center(
    document.scrollingElement ?? document.documentElement,
    0,
    window.innerHeight,
  );
}
