export type mode =
  "insert" | "normal" | "visual" | "visual-line" | "visual-block" | "command";

export type Block = {
  from: number;
  to: number;
  textStart: number;
  text: string;
};

export type VimOptions = {
  onModeChange?: (mode: mode) => void;
  onSave?: (markdown: string) => void;
  onYank?: (text: string) => void;
};

export interface Segment {
  node: Text;
  start: number;
}

export type Line = {
  from: number;
  to: number;
  textStart: number;
  text: string;
  first: boolean;
  last: boolean;
  code: boolean;
};

export interface OpenedFile {
  path: string;
  name: string;
  content: string;
  handle?: FileSystemFileHandle;
}
