"use client";

import { useEffect } from "react";
import { THEME_STORAGE_KEY } from "@/lib/admin";

export function ThemeBoot() {
  useEffect(() => {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    document.documentElement.classList.toggle("dark", stored === "dark");
  }, []);
  return null;
}
