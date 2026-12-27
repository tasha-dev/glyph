# Glyph (Web)

A WYSIWYG Markdown editor with Vim motions, running in the browser. Open a Markdown file from your computer, edit it as formatted text, and save it back to disk. No account or cloud storage is needed.

**[Try it online](https://glyph-sigma.vercel.app/)** · **[Desktop app](https://github.com/tasha-dev/glyph-desktop)** (Windows, macOS, Linux)

![Glyph](public/og-image.png)

## Features

- **WYSIWYG editing** with headings, lists, task lists, tables, links, images, blockquotes and highlights
- **Vim motions** with normal, insert, visual and visual-line modes
- **Local files**: open and save `.md`, `.markdown` and `.txt` files directly
- **Math** rendered with KaTeX
- **Syntax-highlighted code blocks** with Shiki and a custom Red Monarch theme
- **Find in page** with match-case and whole-word options
- **Image paste and drag-and-drop**, embedded in the document as base64
- **Light and dark themes**
- **Automatic text direction**, with the Vazirmatn font for Persian text

## Screen shots

![ScreenShot Number 1](public/screenShot.png)

## Requirements

- A desktop browser with the [File System Access API](https://developer.mozilla.org/en-US/docs/Web/API/File_System_API), such as Chrome or Edge. Opening and saving files does not work in Firefox or Safari.
- Touch-capable devices, including touchscreen laptops, are currently blocked.

## Shortcuts

| Shortcut                    | Action                                                 |
| --------------------------- | ------------------------------------------------------ |
| `Ctrl` + `O`                | Open a file                                            |
| `Ctrl` + `S`                | Save                                                   |
| `Ctrl` + `B`                | New document (discards unsaved changes without asking) |
| `Ctrl` + `V`                | Toggle theme                                           |
| `Ctrl` / `Cmd` + `F`        | Find in page                                           |
| `Enter` / `Shift` + `Enter` | Next / previous match (in the find bar)                |
| `Esc`                       | Close the find bar                                     |

## Vim support

The editor starts in normal mode, and the current mode is shown in the footer. Keystrokes are processed by [`@vimee/core`](https://www.npmjs.com/package/@vimee/core) and applied to the rich-text document by a custom Tiptap extension.

Some of what works:

| Keys                      | Action                                                 |
| ------------------------- | ------------------------------------------------------ |
| `i`, `o`, `Esc`           | Enter and leave insert mode                            |
| `gg`, `G`, `f{char}`      | Move around                                            |
| `dd`, `dw`, `diw`, `cw`   | Delete and change                                      |
| `yy`, `p`                 | Yank and paste (yanks also go to the system clipboard) |
| `v`, `V`                  | Visual and visual-line selection                       |
| `>>`, `~`, `r`, `J`       | Indent, toggle case, replace, join                     |
| `/pattern`, `:s/old/new/` | Search and substitute                                  |
| `ma`, `'a`                | Marks                                                  |
| `qa`, `q`, `@a`           | Macros                                                 |
| `u`, `Ctrl` + `R`         | Undo and redo                                          |

## Known issues

> **Back up important files before editing them.**

- `:w` can write an **empty file** and clear the editor. Use `Ctrl` + `S` only.
- Pressing `u` repeatedly can undo the file load itself and leave the document empty.
- Saving an edited file rewrites its Markdown. Front matter, raw HTML and footnotes can be damaged.
- `Ctrl` + `V` toggles the theme instead of pasting.
- `.` (repeat) does not work and can insert blank lines.
- Visual-block mode (`Ctrl` + `V`) is not available.
- The footer's "Words" number is actually a character count.

## Getting started

You need Node.js 20.9 or newer.

```bash
git clone https://github.com/tasha-dev/glyph.git
cd glyph
npm install
npm run dev
```

Then open <http://localhost:3000>.

For a production build:

```bash
npm run build
npm start
```

## Tech stack

- [Next.js 16](https://nextjs.org/) and [React 19](https://react.dev/) with TypeScript
- [Tiptap 3](https://tiptap.dev/) (ProseMirror) for the editor
- [Zustand](https://zustand.docs.pmnd.rs/) for state
- [Tailwind CSS 4](https://tailwindcss.com/) and [shadcn/ui](https://ui.shadcn.com/)

## Project structure

```
app/          Pages, layout, error and 404 screens, global styles
component/    Editor, footer, find bar, layouts and UI components
hook/         Keyboard shortcut and device detection hooks
lib/          File access, search and editor logic
  editor/vimExtension.ts   Vim integration for Tiptap
store/        Editor state
style/        Editor and font styles
type/         Shared TypeScript types
public/       Fonts and images
```

## Desktop version

[Glyph Desktop](https://github.com/tasha-dev/glyph-desktop) offers the same editor as a native app, and can open files from the terminal:

```bash
glyph x.md
```

Installers are on the [releases page](https://github.com/tasha-dev/glyph-desktop/releases).

## Author

Made by [Mahdi Tasha](https://github.com/tasha-dev).
