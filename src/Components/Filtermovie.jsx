import React, { useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, SearchX, SlidersHorizontal, X } from "lucide-react";
import MovieBox from "./MovieBox";
import {
  CATEGORIES,
  FORMATS,
  INDUSTRIES,
  UI_GENRES,
  fetchFilteredCatalog,
  searchMulti,
} from "../utils/tmdb";

const Filtermovie = ({
  theme = "dark",
  searchQuery = "",
  onClearSearch,
  onSelectMovie,
  watchlistIds,
  onToggleWatchlist,
}) => {
  const [movies, setMovies] = useState([]);
  const [industry, setIndustry] = useState("all");
  const [format, setFormat] = useState("all");
  const [category, setCategory] = useState("watch_today");
  const [activeGenre, setActiveGenre] = useState(null);
  const [sortBy, setSortBy] = useState("popularity.desc");
  const [loadedKey, setLoadedKey] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(10);
  const [debouncedQuery, setDebouncedQuery] = useState(searchQuery);

  const sectionRef = useRef(null);
  const isDark = theme === "dark";

  // Debounce search query and reset to page 1 for fresh searches
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQuery(searchQuery);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const requestKey = `${industry}-${format}-${category}-${activeGenre}-${sortBy}-${page}-${debouncedQuery}`;
  const loading = loadedKey !== requestKey;

  useEffect(() => {
    let cancelled = false;

    const run = debouncedQuery.trim()
      ? searchMulti(debouncedQuery, page)
      : fetchFilteredCatalog({
          industry,
          format,
          category,
          genreId: activeGenre,
          sortBy,
          page,
        });

    run
      .then((data) => {
        if (!cancelled) {
          setMovies(data.results || []);
          setTotalPages(data.totalPages || 1);
          setLoadedKey(requestKey);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setMovies([]);
          setLoadedKey(requestKey);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [industry, format, category, activeGenre, sortBy, page, debouncedQuery, requestKey]);

  const handlePageChange = (newPage) => {
    setPage(newPage);
    sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Compute visible page window (up to 7 buttons)
  const pageNumbers = (() => {
    const max = Math.min(totalPages, 15);
    if (max <= 7) return Array.from({ length: max }, (_, i) => i + 1);
    const start = Math.max(1, Math.min(page - 3, max - 6));
    return Array.from({ length: 7 }, (_, i) => start + i);
  })();

  return (
    <section
      id="discover"
      ref={sectionRef}
      className={`min-h-screen w-full px-5 sm:px-10 py-10 transition-colors ${
        isDark ? "bg-zinc-950 text-white" : "bg-zinc-50 text-zinc-900"
      }`}
    >
      <div className="max-w-7xl mx-auto">
        {/* Search Banner if searching */}
        {searchQuery.trim() ? (
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8 p-4 rounded-2xl bg-red-600/10 border border-red-500/25">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-red-400">
                Search Results
              </p>
              <h2 className="text-xl sm:text-2xl font-bold mt-0.5">
                Showing matches for “{searchQuery}”
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setPage(1);
                onClearSearch?.();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold transition cursor-pointer"
            >
              <X className="w-4 h-4" />
              Back to Filters
            </button>
          </div>
        ) : (
          <>
            {/* Top Region & Format Filter Bar */}
            <div className="flex flex-col gap-4 mb-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                    Explore & Filter
                  </h2>
                  <p className={`text-sm mt-1 ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>
                    Browse Movies, Web Series & Short Films across global regions.
                  </p>
                </div>

                {/* Format Pills: All / Movies / Web Series / Short Films */}
                <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-zinc-900/70 border border-zinc-800/80 self-start sm:self-auto">
                  {FORMATS.map((fmt) => {
                    const active = format === fmt.id;
                    return (
                      <button
                        key={fmt.id}
                        type="button"
                        onClick={() => {
                          setFormat(fmt.id);
                          setPage(1);
                        }}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                          active
                            ? "bg-red-600 text-white shadow"
                            : "text-zinc-300 hover:text-white hover:bg-zinc-800"
                        }`}
                      >
                        {fmt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Region Pills */}
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {INDUSTRIES.map((ind) => {
                  const active = industry === ind.id;
                  return (
                    <button
                      key={ind.id}
                      type="button"
                      onClick={() => {
                        setIndustry(ind.id);
                        setPage(1);
                      }}
                      className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border whitespace-nowrap transition-all duration-200 cursor-pointer ${
                        active
                          ? "bg-red-600 border-red-600 text-white shadow-lg shadow-red-600/25"
                          : isDark
                          ? "bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-600 hover:text-white"
                          : "bg-white border-zinc-300 text-zinc-700 hover:border-zinc-500"
                      }`}
                    >
                      {ind.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Category Tabs + Sort */}
            <div
              className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 mb-5 border-b ${
                isDark ? "border-zinc-800/80" : "border-zinc-200"
              }`}
            >
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
                {CATEGORIES.map((cat) => {
                  const active = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setCategory(cat.id);
                        setPage(1);
                      }}
                      className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
                        active
                          ? isDark
                            ? "bg-white text-black"
                            : "bg-zinc-900 text-white"
                          : isDark
                          ? "text-zinc-400 hover:text-white hover:bg-zinc-900"
                          : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/70"
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <SlidersHorizontal className="w-4 h-4 text-zinc-400" />
                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value);
                    setPage(1);
                  }}
                  aria-label="Sort results"
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border outline-none cursor-pointer ${
                    isDark
                      ? "bg-zinc-900 border-zinc-800 text-zinc-200"
                      : "bg-white border-zinc-300 text-zinc-800"
                  }`}
                >
                  <option value="popularity.desc">Most Popular</option>
                  <option value="vote_average.desc">Highest Rated</option>
                  <option value="primary_release_date.desc">Newest Release</option>
                </select>
              </div>
            </div>

            {/* Genre Pills */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 mb-6">
              {UI_GENRES.map(({ id, label }) => {
                const active = activeGenre === id;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      setActiveGenre(id);
                      setPage(1);
                    }}
                    className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold border whitespace-nowrap transition cursor-pointer ${
                      active
                        ? "bg-red-600 border-red-600 text-white"
                        : isDark
                        ? "bg-transparent border-zinc-700 text-zinc-300 hover:border-white hover:text-white"
                        : "bg-white border-zinc-300 text-zinc-700 hover:border-zinc-900"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* Movie Grid */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className={`aspect-[2/3] rounded-xl animate-pulse ${
                  isDark ? "bg-zinc-800/80" : "bg-zinc-200"
                }`}
              />
            ))}
          </div>
        ) : movies.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5">
            {movies.map((movie, idx) => (
              <MovieBox
                key={`${movie.media_type || "movie"}-${movie.id}`}
                a={movie}
                index={idx}
                theme={theme}
                isInWatchlist={watchlistIds.has(`${movie.media_type || "movie"}-${movie.id}`)}
                onToggleWatchlist={onToggleWatchlist}
                onClick={() => onSelectMovie(movie)}
              />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center flex flex-col items-center">
            <SearchX className="w-12 h-12 text-zinc-500 mb-3" />
            <h3 className="text-lg font-bold">No titles matched this filter</h3>
            <p className="text-sm text-zinc-400 mt-1 max-w-md">
              Try switching the genre to “All Genres” or changing the category tab.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveGenre(null);
                setCategory("trending");
                setPage(1);
              }}
              className="mt-4 px-5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-semibold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && movies.length > 0 && (
          <div className="flex flex-wrap justify-center items-center gap-2 mt-12">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => handlePageChange(page - 1)}
              className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-sm font-semibold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                isDark
                  ? "bg-zinc-900 text-white hover:bg-zinc-800 border border-zinc-800"
                  : "bg-white text-zinc-900 hover:bg-zinc-100 border border-zinc-300"
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
              Prev
            </button>

            {pageNumbers.map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => handlePageChange(num)}
                className={`w-9 h-9 rounded-lg text-sm font-semibold transition cursor-pointer ${
                  page === num
                    ? "bg-red-600 text-white shadow-md shadow-red-600/30"
                    : isDark
                    ? "bg-zinc-900 text-zinc-300 hover:bg-zinc-800 border border-zinc-800"
                    : "bg-white text-zinc-700 hover:bg-zinc-100 border border-zinc-300"
                }`}
              >
                {num}
              </button>
            ))}

            <button
              type="button"
              disabled={page >= Math.min(totalPages, 15)}
              onClick={() => handlePageChange(page + 1)}
              className={`inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-sm font-semibold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                isDark
                  ? "bg-zinc-900 text-white hover:bg-zinc-800 border border-zinc-800"
                  : "bg-white text-zinc-900 hover:bg-zinc-100 border border-zinc-300"
              }`}
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default Filtermovie;
