import React from "react";
import { Bookmark, Film, Sparkles, Star } from "lucide-react";
import {
  formatReleaseDate,
  getIndustryBadge,
  getItemDate,
  getItemTitle,
  getPosterUrl,
  isRecentRelease,
} from "../utils/tmdb";

const MovieBox = ({
  a,
  onClick,
  isInWatchlist = false,
  onToggleWatchlist,
  index = 0,
  theme = "dark",
}) => {
  const title = getItemTitle(a);
  const dateStr = getItemDate(a);
  const posterUrl = getPosterUrl(a?.poster_path, "w500");
  const industryBadge = getIndustryBadge(a);
  const isNew = isRecentRelease(dateStr, 60);
  const isDark = theme === "dark";

  const handleWatchlist = (e) => {
    e.stopPropagation();
    onToggleWatchlist?.(a);
  };

  return (
    <article
      style={{ animationDelay: `${Math.min(index, 12) * 35}ms` }}
      className={`animate-card-in group relative rounded-xl overflow-hidden cursor-pointer border transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-2xl ${
        isDark
          ? "bg-zinc-900 border-zinc-800/80 hover:border-red-500/60 hover:shadow-red-950/30"
          : "bg-white border-zinc-200 hover:border-red-500/60 hover:shadow-zinc-300/60"
      }`}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.();
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`View details for ${title}`}
    >
      {/* Poster container */}
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-zinc-800">
        {posterUrl ? (
          <img
            src={posterUrl}
            alt={title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-zinc-500 p-4 text-center">
            <Film className="w-10 h-10 mb-2 opacity-60" />
            <span className="text-xs font-medium">{title}</span>
          </div>
        )}

        {/* Top gradient for badge legibility */}
        <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/75 via-black/30 to-transparent pointer-events-none" />

        {/* Top-left badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5 max-w-[75%]">
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-black/70 backdrop-blur-md text-white border border-white/15">
            {industryBadge}
          </span>
          {isNew && (
            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-emerald-500/90 text-white shadow">
              New
            </span>
          )}
          {a?.aiMatchTag && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-red-600/90 text-white shadow">
              <Sparkles className="w-2.5 h-2.5" />
              {a.aiMatchTag}
            </span>
          )}
        </div>

        {/* Top-right watchlist button */}
        {onToggleWatchlist && (
          <button
            type="button"
            onClick={handleWatchlist}
            aria-label={isInWatchlist ? `Remove ${title} from watchlist` : `Add ${title} to watchlist`}
            className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-all duration-200 ${
              isInWatchlist
                ? "bg-red-600 text-white scale-100"
                : "bg-black/60 text-white/80 hover:bg-red-600 hover:text-white opacity-90 sm:opacity-0 sm:group-hover:opacity-100"
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isInWatchlist ? "fill-white" : ""}`} />
          </button>
        )}

        {/* Hover overview drawer */}
        <div
          className="absolute inset-x-0 bottom-0 p-3.5 pt-12 bg-gradient-to-t from-black via-black/90 to-transparent
                     translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100
                     transition-all duration-300 ease-out pointer-events-none"
        >
          <p className="text-xs text-zinc-200 line-clamp-3 leading-relaxed">
            {a.overview || "Click to explore full details, trailer, cast, and where to watch today."}
          </p>
          <span className="inline-block mt-2 text-[11px] font-semibold text-red-400">
            View Details & Trailer →
          </span>
        </div>
      </div>

      {/* Always-visible info footer */}
      <div className="p-3">
        <h3
          className={`text-sm font-semibold line-clamp-1 ${
            isDark ? "text-zinc-100" : "text-zinc-900"
          }`}
          title={title}
        >
          {title}
        </h3>
        <div
          className={`flex items-center justify-between text-xs mt-1.5 ${
            isDark ? "text-zinc-400" : "text-zinc-600"
          }`}
        >
          <span className="inline-flex items-center gap-1 font-medium text-amber-400">
            <Star className="w-3.5 h-3.5 fill-amber-400" />
            {a.vote_average ? a.vote_average.toFixed(1) : "NR"}
          </span>
          <span className="truncate">{formatReleaseDate(dateStr)}</span>
        </div>
      </div>
    </article>
  );
};

export default MovieBox;
