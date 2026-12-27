"use client";

import MainLayout from "@/component/layout/mainLayout";
import { Button } from "@/component/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/component/ui/empty";
import { ErrorPageProps } from "@/type/page";
import { CloudAlert } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Not Found",
  description: "Page not found",
};

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <MainLayout disabled>
      <Empty className={"p-0 m-0"}>
        <EmptyHeader>
          <EmptyMedia variant={"icon"}>
            <CloudAlert />
          </EmptyMedia>
          <EmptyTitle>500 — Something went wrong</EmptyTitle>
          <EmptyDescription>
            An unexpected error occurred while loading this page. Please try
            again in a moment.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <div className="my-6 overflow-x-auto rounded-xl border border-border p-5 text-sm leading-7 scrollbar-thin">
            <p>
              <pre>{error.message}</pre>
            </p>
          </div>
          <div className="flex items-center justify-center flex-wrap gap-3">
            <Button onClick={reset}>Try Again</Button>
            <Button
              variant={"outline"}
              render={<Link href={"/"}>Head to editor</Link>}
            />
          </div>
        </EmptyContent>
      </Empty>
    </MainLayout>
  );
}
