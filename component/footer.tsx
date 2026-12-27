"use client";

import { FooterProps } from "@/type/component";
import { cn } from "cn";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/component/ui/tooltip";
import { Button } from "@/component/ui/button";
import { Folder, PlusSquare, Save, SunMoon } from "lucide-react";
import { useModeAnimation } from "react-theme-switch-animation";
import { Kbd } from "@/component/ui/kbd";
import { useKeyboard } from "@/hook/useKeyboard";
import { toast } from "sonner";
import useEditorStore from "@/store/editor";
import { stripMarkdown, getFileName } from "@/lib/utils";
// import { openFile, saveFile, saveFileAs } from "@/lib/fileSystem";

export default function Footer({ className, disabled = false }: FooterProps) {
  const { ref, toggleSwitchTheme } = useModeAnimation();
  const { mode, markdown, resetMarkdown } = useEditorStore();

  function handleOpen() {
    if (!disabled) {
      toast.error("Ahh. An Issue here", {
        description: "There was an error while trying to open the file.",
      });
    }
  }

  function handleSave() {
    if (!disabled) {
      // toast.success("YAY. Successfull", {
      //         description: "The file is updated successfully. It's saved now.",
      //       });
      toast.error("Ahh. An Issue here", {
        description: "There was an error while trying to save the file.",
      });
    }
  }

  useKeyboard({
    name: "o",
    handler: handleOpen,
    onCtrl: true,
  });

  useKeyboard({
    name: "s",
    handler: handleSave,
    onCtrl: true,
  });

  useKeyboard({
    handler: toggleSwitchTheme,
    name: "v",
    onCtrl: true,
  });

  useKeyboard({
    handler: resetMarkdown,
    name: "b",
    onCtrl: true,
  });

  const totalWords = stripMarkdown(markdown.markdownContent).length;

  return (
    <footer
      className={cn(
        "p-2 shrink-0 flex items-center justify-between gap-3 flex-wrap",
        className,
      )}
    >
      <div className="flex text-muted-foreground flex-wrap">
        <Tooltip>
          <TooltipTrigger
            render={
              <Button size={"icon-sm"} variant={"ghost"} disabled={disabled}>
                <PlusSquare />
              </Button>
            }
          />
          <TooltipContent>
            New <Kbd>Ctrl</Kbd> + <Kbd>B</Kbd>
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                size={"icon-sm"}
                variant={"ghost"}
                onClick={handleSave}
                disabled={disabled}
              >
                <Save />
              </Button>
            }
          />
          <TooltipContent>
            Save <Kbd>Ctrl</Kbd> + <Kbd>S</Kbd>
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                size={"icon-sm"}
                variant={"ghost"}
                onClick={handleOpen}
                disabled={disabled}
              >
                <Folder />
              </Button>
            }
          />
          <TooltipContent>
            Open <Kbd>Ctrl</Kbd> + <Kbd>O</Kbd>
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                size={"icon-sm"}
                variant={"ghost"}
                onClick={toggleSwitchTheme}
                ref={ref}
              >
                <SunMoon />
              </Button>
            }
          />
          <TooltipContent>
            Toggle Theme <Kbd>Ctrl</Kbd> + <Kbd>V</Kbd>
          </TooltipContent>
        </Tooltip>
      </div>
      {!disabled && (
        <div className="flex gap-3 flex-wrap">
          <span className="text-xs text-primary shrink-0 select-none">
            -- {mode.toUpperCase()} --
          </span>
          {markdown.name !== "" && (
            <span className="text-xs text-muted-foreground shrink-0 select-none">
              {markdown.name}
            </span>
          )}
          <span className="text-xs text-muted-foreground shrink-0 select-none">
            {totalWords} Words
          </span>
        </div>
      )}
    </footer>
  );
}
