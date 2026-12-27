import { MarkdownType, UseEditorStoreType } from "../type/store";
import { create } from "zustand";

const initalMarkdown: MarkdownType = {
  filePath: undefined,
  markdownContent: "",
  name: "",
  fileHandle: null,
};

const useEditorStore = create<UseEditorStoreType>((set) => ({
  mode: "normal",
  markdown: initalMarkdown,
  setMarkdown: (markdown) => set({ markdown }),
  setMode: (mode) => set({ mode }),
  resetMarkdown: () => set({ markdown: initalMarkdown }),
  setContent: (markdownContent) =>
    set((state) => {
      if (!state.markdown) return state;

      return {
        markdown: {
          ...state.markdown,
          markdownContent,
        },
      };
    }),
}));

export default useEditorStore;
