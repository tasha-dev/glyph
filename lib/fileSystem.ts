import { OpenedFile } from "@/type/util";

export async function openFile(): Promise<OpenedFile | null> {
  if (!("showOpenFilePicker" in window)) {
    throw new Error("File System Access API is not supported.");
  }

  const [handle] = await window.showOpenFilePicker({
    multiple: false,
    types: [
      {
        description: "Markdown files",
        accept: {
          "text/markdown": [".md", ".markdown"],
          "text/plain": [".txt"],
        },
      },
    ],
  });

  if (!handle) return null;

  const file = await handle.getFile();
  const content = await file.text();

  return {
    path: file.name,
    name: file.name,
    content,
    handle,
  };
}

export async function saveFile(
  handle: FileSystemFileHandle,
  content: string,
): Promise<void> {
  const writable = await handle.createWritable();

  await writable.write(content);
  await writable.close();
}

export async function saveFileAs(
  content: string,
): Promise<FileSystemFileHandle | null> {
  if (!("showSaveFilePicker" in window)) {
    throw new Error("File System Access API is not supported.");
  }

  const handle = await window.showSaveFilePicker({
    suggestedName: "untitled.md",
    types: [
      {
        description: "Markdown",
        accept: {
          "text/markdown": [".md"],
        },
      },
    ],
  });

  await saveFile(handle, content);

  return handle;
}
