import type { ReactNode } from "react";

export interface ChildrenOnlyProps {
  children: ReactNode;
}

export interface ClassOnlyProps {
  className?: string;
}

export type LayoutProps = ChildrenOnlyProps & ClassOnlyProps;

export interface EditorProps {
  className?: string;
  initialMarkdown?: string;
  onChange?: (markdown: string) => void;
  ref?: React.RefObject<HTMLDivElement | null>;
  disabled?: boolean;
  dir?: "rtl" | "ltr";
}
