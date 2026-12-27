"use client";

import { useIsMobile } from "@/hook/useIsMobile";
import { ChildrenOnlyProps } from "@/type/component";
import MainLayout from "./mainLayout";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/component/ui/empty";
import { Monitor } from "lucide-react";
import { Button } from "../ui/button";

export default function DesktopGuardLayout({ children }: ChildrenOnlyProps) {
  const isMobile = useIsMobile();

  if (!isMobile) return children;
  else {
    return (
      <MainLayout disabled>
        <Empty className={"p-0 m-0"}>
          <EmptyHeader>
            <EmptyMedia variant={"icon"}>
              <Monitor />
            </EmptyMedia>
            <EmptyTitle>Desktop Required</EmptyTitle>
            <EmptyDescription>
              This application is designed for desktop devices. Please open
              Glyph on a desktop or laptop to get the full experience.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              variant={"outline"}
              onClick={() => window.location.reload()}
            >
              Try Again
            </Button>
          </EmptyContent>
        </Empty>
      </MainLayout>
    );
  }
}
