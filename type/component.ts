import type { ReactNode } from "react";

export interface ChildrenOnlyProps {
  children: ReactNode;
}

export interface ClassOnlyProps {
  className?: string;
}

export interface LayoutProps {
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}

export interface EditorProps {
  className?: string;
  initialMarkdown?: string;
  onChange?: (markdown: string) => void;
  ref?: React.RefObject<HTMLDivElement | null>;
  disabled?: boolean;
  dir?: "rtl" | "ltr";
}

export interface FooterProps {
  className?: string;
  disabled?: boolean;
}
