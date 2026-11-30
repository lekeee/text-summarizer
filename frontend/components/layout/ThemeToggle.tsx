"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      aria-label="Promeni temu"
      title="Promeni temu"
      className="flex size-10 items-center justify-center rounded-[10px] border border-gray-300 bg-surface text-gray-700 shadow-xs transition-colors hover:bg-gray-50 hover:text-gray-900"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <Moon size={18} className="dark:hidden" />
      <Sun size={18} className="hidden dark:block" />
    </button>
  );
}
