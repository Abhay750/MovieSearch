import React from "react";

const Footer = ({ theme = "dark" }) => {
  const isDark = theme === "dark";
  return (
    <footer
      className={`px-6 sm:px-12 py-10 border-t transition-colors ${
        isDark
          ? "bg-zinc-950 text-zinc-500 border-zinc-800/80"
          : "bg-zinc-100 text-zinc-600 border-zinc-200"
      }`}
    >
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs">
        <span>
          © {new Date().getFullYear()} CineMood. Powered by TMDB & Smart Mood AI.
        </span>
        <span className="text-red-500 font-semibold tracking-widest text-[10px] uppercase">
          Built by StormbreakerSquad
        </span>
      </div>
    </footer>
  );
};

export default Footer;
