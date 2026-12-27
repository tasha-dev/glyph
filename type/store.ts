import { mode as vimMode } from "./util";

export interface MarkdownType {
  name: string;
  filePath?: string;
  markdownContent: string;
}

export interface UseEditorStoreType {
  mode: vimMode;
  markdown: MarkdownType;

  setMode: (mode: vimMode) => void;
  setContent: (markdownContent: string) => void;
  setMarkdown: (markdown: MarkdownType) => void;
  resetMarkdown: () => void;
}
