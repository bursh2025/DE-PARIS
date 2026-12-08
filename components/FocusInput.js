"use client";

import { useEffect } from "react";
import "./focus-input.css";

export default function FocusInput() {
  useEffect(() => {
    const root = document.documentElement;
    function onPointerDown() {
      if (root.dataset.focusInput !== "pointer") root.dataset.focusInput = "pointer";
    }
    function onKeyDown(event) {
      // Escape dismisses a dialog. Preserve the way its trigger was focused.
      if (event.key === "Tab") root.dataset.focusInput = "keyboard";
    }
    window.addEventListener("pointerdown", onPointerDown, { capture: true, passive: true });
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("keydown", onKeyDown, true);
      delete root.dataset.focusInput;
    };
  }, []);

  return null;
}
