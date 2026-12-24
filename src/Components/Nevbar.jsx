import React, { useEffect, useState } from "react";
import { Bookmark, Search, User, X } from "lucide-react";
import { Link } from "react-router-dom";
import Theme from "./Theme";

const Nevbar = ({
  theme,
  setTheme,
  user,
  searchQuery,
  onSearchChange,
  watchlistCount = 0,
  onOpenWatchlist,
}) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleSearchChange = (val) => {
    onSearchChange?.(val);
    if (val.trim().length === 1) {
      document.getElementById("discover")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      document.getElementById("discover")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <nav
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
        scrolled
          ? "bg-zinc-950/90 backdrop-blur-xl border-b border-zinc-800/80 shadow-lg py-3"
          : "bg-gradient-to-b from-black/85 via-black/45 to-transparent py-4"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 flex items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-center gap-6 shrink-0">
          <a
            href="#top"
            className="flex items-center gap-2 font-black text-2xl sm:text-3xl tracking-tight text-white"
          >
            <span className="text-red-600">CINE</span>
            <span>MOOD</span>
          </a>

          <div className="hidden md:flex items-center gap-5 text-sm font-medium text-zinc-300">
            <a
              href="#ai-mood-finder"
              className="hover:text-white transition"
            >
              Mood Finder
            </a>
            <a href="#discover" className="hover:text-white transition">
              K-Drama & Movies
            </a>
          </div>
        </div>

        {/* Live Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="flex-1 max-w-md hidden sm:flex items-center bg-zinc-900/85 border border-zinc-700/80 focus-within:border-red-500 rounded-full px-3.5 py-1.5 backdrop-blur-md transition"
        >
          <Search className="w-4 h-4 text-zinc-400 shrink-0" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search any movie or K-drama..."
            aria-label="Search movies and K-dramas"
            className="w-full bg-transparent px-2.5 text-sm text-white placeholder:text-zinc-400 outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange?.("")}
              aria-label="Clear search"
              className="text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </form>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenWatchlist}
            aria-label={`Open watchlist (${watchlistCount} items)`}
            className="relative inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900/85 hover:bg-zinc-800 border border-zinc-700/80 text-white text-xs sm:text-sm font-semibold transition cursor-pointer"
          >
            <Bookmark className="w-4 h-4 text-red-500" />
            <span className="hidden sm:inline">Watchlist</span>
            {watchlistCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-red-600 text-[10px] font-bold leading-none">
                {watchlistCount}
              </span>
            )}
          </button>

          <Theme theme={theme} setTheme={setTheme} />

          <Link
            to="/login"
            aria-label={user?.name ? `Signed in as ${user.name}` : "Sign in"}
            className="w-9 h-9 rounded-xl bg-red-600 hover:bg-red-500 flex items-center justify-center text-white font-bold transition"
          >
            {user?.name ? (
              user.name.charAt(0).toUpperCase()
            ) : (
              <User className="w-4 h-4" />
            )}
          </Link>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="sm:hidden px-4 mt-2.5">
        <form
          onSubmit={handleSearchSubmit}
          className="flex items-center bg-zinc-900/90 border border-zinc-700/80 rounded-full px-3 py-1.5"
        >
          <Search className="w-4 h-4 text-zinc-400 shrink-0" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search movies or K-dramas..."
            aria-label="Search movies and K-dramas"
            className="w-full bg-transparent px-2 text-xs text-white placeholder:text-zinc-400 outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange?.("")}
              aria-label="Clear search"
              className="text-zinc-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </form>
      </div>
    </nav>
  );
};

export default Nevbar;
