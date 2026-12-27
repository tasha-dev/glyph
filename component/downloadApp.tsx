"use client";

import { ClassOnlyProps } from "@/type/component";
import { cn } from "cn";
import Image from "next/image";
import Logo from "../public/logo.png";
import { Button } from "./ui/button";
import { ChevronRight, PanelLeftClose } from "lucide-react";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";

export default function DownloadApp({ className }: ClassOnlyProps) {
  const [open, setOpen] = useState(false);

  return (
    <motion.div
      layout
      transition={{
        layout: {
          duration: 0.35,
          ease: [0.22, 1, 0.36, 1],
        },
      }}
      className={cn(
        "fixed left-3 top-3 z-10 flex items-start gap-3",
        "rounded-xl border border-border bg-background p-2 shadow-lg",
        className,
      )}
    >
      <motion.div layout="position" className="shrink-0">
        <Image
          alt="GLYPH"
          src={Logo}
          width={100}
          height={100}
          className="size-10 cursor-pointer select-none"
          onClick={() => setOpen(true)}
        />
      </motion.div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="content"
            initial={{ opacity: 0, width: 0, height: 0 }}
            animate={{ opacity: 1, width: "auto", height: "auto" }}
            exit={{ opacity: 0, width: 0, height: 0 }}
            transition={{
              width: {
                duration: 0.35,
                ease: [0.22, 1, 0.36, 1],
              },
              height: {
                duration: 0.35,
                ease: [0.22, 1, 0.36, 1],
              },
              opacity: {
                duration: 0.2,
              },
            }}
            className="min-w-0 overflow-hidden"
          >
            <div className="w-[280px]">
              <div className="mb-0.5 flex items-center justify-between gap-1">
                <span className="block truncate text-sm text-foreground">
                  Get the Glyph Desktop App
                </span>

                <Button
                  size="icon-sm"
                  variant="ghost"
                  onClick={() => setOpen(false)}
                >
                  <PanelLeftClose />
                </Button>
              </div>

              <p className="mb-3 text-xs leading-5 text-muted-foreground">
                Enjoy a distraction-free writing experience with native desktop
                performance and local file access.
              </p>

              <Button
                render={
                  <Link
                    href="https://github.com/tasha-dev/glyph-desktop/releases"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    GitHub Releases <ChevronRight />
                  </Link>
                }
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
