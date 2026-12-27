import { mode as vimMode } from "./util";

export interface MarkdownType {
  markdownContent: string;
  filePath: string | undefined;
  name: string;
  fileHandle: FileSystemFileHandle | null;
}

export interface UseEditorStoreType {
  mode: vimMode;
  markdown: MarkdownType;

  setMode: (mode: vimMode) => void;
  setContent: (markdownContent: string) => void;
  setMarkdown: (markdown: MarkdownType) => void;
  resetMarkdown: () => void;
}
