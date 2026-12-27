"use client";

import { UseKeyboardOptions } from "@/type/hook";
import { useEffect } from "react";

export function useKeyboard({
  name,
  handler,
  onCtrl = false,
}: UseKeyboardOptions) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === name.toLowerCase()) {
        if (onCtrl && event.ctrlKey === onCtrl) {
          event.preventDefault();
          handler();
        } else if (!onCtrl) {
          event.preventDefault();
          handler();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [name, handler, onCtrl]);
}
