import React from "react";
import { Moon, Sun } from "lucide-react";

const Theme = ({ theme, setTheme }) => {
  const isDark = theme === "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className="w-9 h-9 rounded-xl bg-zinc-900/85 hover:bg-zinc-800 border border-zinc-700/80 flex items-center justify-center transition cursor-pointer"
    >
      {isDark ? (
        <Sun className="w-4 h-4 text-amber-300" />
      ) : (
        <Moon className="w-4 h-4 text-zinc-200" />
      )}
    </button>
  );
};

export default Theme;
