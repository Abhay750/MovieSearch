import React, { useEffect, useState } from "react";
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Info,
  Pause,
  Play,
  Shuffle,
  Star,
} from "lucide-react";
import {
  formatReleaseDate,
  getBackdropUrl,
  getIndustryBadge,
  getItemDate,
  getItemTitle,
  isRecentRelease,
} from "../utils/tmdb";

const Bgforherd = ({
  movies = [],
  onSelectMovie,
  onWatchTrailer,
  onSurpriseMe,
  watchlistIds,
  onToggleWatchlist,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || movies.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % movies.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [paused, movies.length]);

  if (!movies || movies.length === 0) {
    return (
      <div className="relative w-full h-[85vh] min-h-[540px] bg-zinc-950 animate-pulse" />
    );
  }

  const movie = movies[activeIndex] || movies[0];
  const title = getItemTitle(movie);
  const dateStr = getItemDate(movie);
  const isNew = isRecentRelease(dateStr, 60);
  const key = `${movie.media_type || "movie"}-${movie.id}`;
  const inWatchlist = watchlistIds?.has(key);

  return (
    <header
      id="top"
      className="relative w-full h-[88vh] min-h-[560px] max-h-[860px] overflow-hidden bg-zinc-950"
    >
      {/* Crossfading backdrop */}
      {movies.map((m, idx) => (
        <img
          key={`${m.media_type || "movie"}-${m.id}`}
          src={getBackdropUrl(m.backdrop_path, "original")}
          alt={getItemTitle(m)}
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-1000 ease-out ${
            idx === activeIndex
              ? "opacity-100 scale-100"
              : "opacity-0 scale-105 pointer-events-none"
          }`}
        />
      ))}

      {/* Cinematic gradients */}
      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/45 to-black/50" />
      <div className="absolute inset-0 bg-gradient-to-r from-zinc-950/90 via-zinc-950/45 to-transparent" />

      {/* Hero Content */}
      <div className="relative z-10 max-w-7xl mx-auto h-full px-5 sm:px-10 flex flex-col justify-end pb-16 sm:pb-20">
        <div className="max-w-2xl text-white">
          {/* Badges */}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="inline-flex items-center gap-1.5 bg-red-600 text-xs font-bold px-3 py-1 rounded-full">
              <Star className="w-3.5 h-3.5 fill-white" />
              {movie.vote_average ? movie.vote_average.toFixed(1) : "NR"}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/15 backdrop-blur-md border border-white/20">
              {getIndustryBadge(movie)}
            </span>
            {isNew && (
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/90 text-white">
                New Release
              </span>
            )}
            <span className="text-xs text-zinc-300 font-medium">
              {formatReleaseDate(dateStr)}
            </span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[1.05] mb-4 drop-shadow-lg">
            {title}
          </h1>

          <p className="text-sm sm:text-base text-zinc-200/90 line-clamp-3 mb-7 max-w-xl leading-relaxed">
            {movie.overview}
          </p>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onWatchTrailer?.(movie)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-zinc-200 text-black font-bold text-sm transition cursor-pointer shadow-lg"
            >
              <Play className="w-4 h-4 fill-black" />
              Watch Trailer
            </button>

            <button
              type="button"
              onClick={() => onSelectMovie?.(movie)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 backdrop-blur-md text-white font-semibold text-sm transition cursor-pointer"
            >
              <Info className="w-4 h-4" />
              Full Details
            </button>

            <button
              type="button"
              onClick={() => onToggleWatchlist?.(movie)}
              aria-label={inWatchlist ? "Remove from watchlist" : "Add to watchlist"}
              className={`inline-flex items-center gap-2 px-4 py-3 rounded-xl border backdrop-blur-md text-sm font-semibold transition cursor-pointer ${
                inWatchlist
                  ? "bg-red-600 border-red-500 text-white"
                  : "bg-white/10 hover:bg-white/20 border-white/20 text-white"
              }`}
            >
              <Bookmark className={`w-4 h-4 ${inWatchlist ? "fill-white" : ""}`} />
            </button>

            <a
              href="#ai-mood-finder"
              className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm font-semibold transition"
            >
              Mood Finder
            </a>

            {onSurpriseMe && (
              <button
                type="button"
                onClick={onSurpriseMe}
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl bg-red-600/85 hover:bg-red-500 text-white text-sm font-semibold transition cursor-pointer"
              >
                <Shuffle className="w-4 h-4" />
                Surprise Me
              </button>
            )}
          </div>
        </div>

        {/* Carousel Controls (with accessible Pause/Play per WCAG 2.2.2) */}
        {movies.length > 1 && (
          <div className="flex items-center justify-between mt-8 pt-4 border-t border-white/10">
            <div className="flex items-center gap-2">
              {movies.map((m, idx) => (
                <button
                  key={`${m.media_type || "movie"}-${m.id}`}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Show slide ${idx + 1}: ${getItemTitle(m)}`}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === activeIndex
                      ? "w-8 bg-red-600"
                      : "w-2.5 bg-white/35 hover:bg-white/60"
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? "Play hero slideshow" : "Pause hero slideshow"}
                className="w-9 h-9 rounded-full bg-black/50 hover:bg-black/80 border border-white/20 text-white flex items-center justify-center backdrop-blur-md transition cursor-pointer"
              >
                {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveIndex((prev) => (prev - 1 + movies.length) % movies.length)
                }
                aria-label="Previous slide"
                className="w-9 h-9 rounded-full bg-black/50 hover:bg-black/80 border border-white/20 text-white flex items-center justify-center backdrop-blur-md transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex((prev) => (prev + 1) % movies.length)}
                aria-label="Next slide"
                className="w-9 h-9 rounded-full bg-black/50 hover:bg-black/80 border border-white/20 text-white flex items-center justify-center backdrop-blur-md transition cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Bgforherd;
