"use client";

import MainLayout from "@/component/layout/mainLayout";
import Editor from "@/component/editor";
import useEditorStore from "@/store/editor";
import { useRef } from "react";
import { FindInPage } from "@/component/findInPage";
import DownloadApp from "@/component/downloadApp";

export default function MainPage() {
  const { setContent, markdown } = useEditorStore();
  const contentRef = useRef<HTMLDivElement>(null);

  return (
    <MainLayout className="relative">
      <DownloadApp />
      <FindInPage containerRef={contentRef} />
      <Editor
        onChange={setContent}
        initialMarkdown={markdown.markdownContent}
        ref={contentRef}
      />
    </MainLayout>
  );
}
