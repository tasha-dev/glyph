"use client";

import { UseKeyboardOptions } from "@/type/hook";
import { useEffect } from "react";

export function useKeyboard({
  name,
  handler,
  onCtrl = false,
  onAlt = false,
}: UseKeyboardOptions) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const matches = onAlt
        ? event.code === `Key${name.toUpperCase()}`
        : event.key.toLowerCase() === name.toLowerCase();

      if (!matches || event.ctrlKey !== onCtrl || event.altKey !== onAlt)
        return;

      event.preventDefault();
      handler();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [name, handler, onCtrl, onAlt]);
}
