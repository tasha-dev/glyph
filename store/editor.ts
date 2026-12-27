import { UseEditorStoreType } from "../type/store";
import { create } from "zustand";

const initalMarkdown = {
  filePath: undefined,
  markdownContent: "",
  name: "",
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
