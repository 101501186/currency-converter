"use client";

import { useLayoutEffect } from "react";

// Switches between the light and dark themes, and remembers the choice
export default function ThemeToggle() {
  // In development only, React can reset <html>'s attributes when it
  // double-checks components, undoing the theme set by the script in
  // layout.tsx. This puts it back before the page is drawn. In the live
  // site it changes nothing. (Recommended by the Next.js docs)
  useLayoutEffect(() => {
    try {
      const saved = localStorage.getItem("theme");
      if (saved === "light" || saved === "dark") {
        document.documentElement.dataset.theme = saved;
      }
    } catch {
      // Storage blocked: keep the default theme
    }
  }, []);

  function toggleTheme() {
    const html = document.documentElement;
    const next = html.dataset.theme === "dark" ? "light" : "dark";
    html.dataset.theme = next; // sets data-theme="light" or "dark"
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Storage blocked: the theme still changes, it just won't be remembered
    }
  }

  // The icons and labels switch using CSS (dark:hidden etc.) instead of state.
  // The page's theme is set before React starts, so CSS always knows it,
  // and the server and browser render exactly the same HTML
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface text-muted transition hover:border-accent hover:text-accent focus-visible:ring-4 focus-visible:ring-accent-soft focus-visible:outline-none"
    >
      {/* Sun: shown in dark mode, switches to light */}
      <svg
        aria-hidden="true"
        className="hidden h-4 w-4 dark:block"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
      {/* Moon: shown in light mode, switches to dark */}
      <svg
        aria-hidden="true"
        className="h-4 w-4 dark:hidden"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>
      {/* Text for screen readers (sr-only hides it visually) */}
      <span className="sr-only dark:hidden">Switch to dark theme</span>
      <span className="hidden dark:sr-only dark:inline">Switch to light theme</span>
    </button>
  );
}
