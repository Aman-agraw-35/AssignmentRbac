'use client';

import { useEffect, useState } from "react";

function getInitialTheme(): "light" | "dark" {
  if (typeof document === "undefined") return "light";
  return (
    (document.documentElement.dataset.theme as "light" | "dark") || "light"
  );
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">(getInitialTheme);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.dataset.theme = theme;
    if (typeof window !== "undefined") {
      window.localStorage.setItem("rbac-theme", theme);
    }
  }, [theme]);

  function toggleTheme() {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
  }

  return (
    <button
      onClick={toggleTheme}
      className="rounded-full border border-[color:rgb(var(--border))] px-4 py-2 text-sm font-medium"
    >
      {theme === "light" ? "Dark Mode" : "Light Mode"}
    </button>
  );
}

