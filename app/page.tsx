"use client";

import Layout from "@/component/layout";
import Editor from "@/component/editor";
import useEditorStore from "@/store/editor";
import { useRef } from "react";
import { FindInPage } from "@/component/findInPage";

export default function MainPage() {
  const { setContent, markdown } = useEditorStore();
  const contentRef = useRef<HTMLDivElement>(null);

  return (
    <Layout>
      <FindInPage containerRef={contentRef} />
      <Editor
        onChange={setContent}
        initialMarkdown={markdown.markdownContent}
        ref={contentRef}
      />
    </Layout>
  );
}
