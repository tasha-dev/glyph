"use client";

import { useEffect, useRef } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import CodeBlockShiki from "tiptap-extension-code-block-shiki";
import StarterKit from "@tiptap/starter-kit";
import { Markdown } from "@tiptap/markdown";
import { Table } from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import { TaskList, TaskItem } from "@tiptap/extension-list";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import Underline from "@tiptap/extension-underline";
import Highlight from "@tiptap/extension-highlight";
import Typography from "@tiptap/extension-typography";
import { cn } from "cn";
import redMonarchTheme from "@/lib/editor/redMonarchTheme";
import { insertImageFile } from "@/lib/editor/editor";
import { EditorProps } from "@/type/component";
import { Vim } from "@/lib/editor/vimExtension";
import { Mathematics } from "@tiptap/extension-mathematics";
import useEditorStore from "@/store/editor";
import { toast } from "sonner";
import "katex/dist/katex.min.css";
import { saveFileAs, saveFile } from "@/lib/fileSystem";

export default function Editor({
  className,
  dir,
  disabled,
  initialMarkdown = "",
  onChange,
  ref,
}: EditorProps) {
  const { setMode, markdown, setMarkdown } = useEditorStore();
  const lastEmitted = useRef(initialMarkdown);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  async function handleSave() {
    try {
      if (markdown.fileHandle) {
        await saveFile(markdown.fileHandle, markdown.markdownContent);
      } else {
        const handle = await saveFileAs(markdown.markdownContent);

        if (!handle) return;

        setMarkdown({
          ...markdown,
          filePath: handle.name,
          name: handle.name,
          fileHandle: handle,
        });
      }

      toast.success("YAY. Successful", {
        description: "The file is updated successfully. It's saved now.",
      });
    } catch {
      toast.error("Ahh. An Issue here", {
        description: "There was an error while trying to save the file.",
      });
    }
  }

  const editor = useEditor({
    textDirection: "auto",
    extensions: [
      Vim.configure({
        onModeChange: setMode,
        onSave: handleSave,
        onYank: (text) => navigator.clipboard.writeText(text),
      }),
      Mathematics.configure({
        katexOptions: {
          throwOnError: false,
          strict: "warn",
        },
      }),
      StarterKit.configure({ codeBlock: false }),
      CodeBlockShiki.configure({
        defaultTheme: "red-monarch",
        customThemes: [redMonarchTheme],
        enableTabIndentation: true,
      }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      TaskList,
      TaskItem.configure({ nested: true }),
      Link.configure({ openOnClick: false, autolink: true }),
      Image,
      Underline,
      Highlight,
      Typography,
      Markdown.configure({
        markedOptions: { gfm: true },
      }),
    ],
    content: initialMarkdown,
    contentType: "markdown",
    immediatelyRender: false,
    autofocus: true,
    editable: !disabled,
    editorProps: {
      handlePaste: (view, event) => {
        const items = event.clipboardData?.items;
        if (!items) return false;
        for (const item of items) {
          if (item.type.startsWith("image/")) {
            const file = item.getAsFile();
            if (file) {
              event.preventDefault();
              return insertImageFile(view, file);
            }
          }
        }
        return false;
      },
      handleDrop: (view, event) => {
        const files = event.dataTransfer?.files;
        if (!files || files.length === 0) return false;
        const file = files[0];
        if (!file.type.startsWith("image/")) return false;

        event.preventDefault();
        const coords = { left: event.clientX, top: event.clientY };
        const pos = view.posAtCoords(coords)?.pos;
        return insertImageFile(view, file, pos);
      },
    },
    onUpdate: ({ editor }) => {
      const markdown = editor.getMarkdown();
      lastEmitted.current = markdown;
      onChangeRef.current?.(markdown);
    },
  });

  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    if (initialMarkdown === lastEmitted.current) return;

    lastEmitted.current = initialMarkdown;
    editor.commands.setContent(initialMarkdown, {
      contentType: "markdown",
      emitUpdate: false,
    });
  }, [initialMarkdown, editor]);

  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    editor.setEditable(!disabled);
  }, [editor, disabled]);

  if (editor) {
    return (
      <EditorContent
        dir={dir}
        ref={ref}
        editor={editor}
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled}
        className={cn(
          "outline-none aria-disabled:opacity-50 aria-disabled:pointer-events-none",
          className,
        )}
      />
    );
  }
}
