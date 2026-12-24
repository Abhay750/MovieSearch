import React, { useEffect, useMemo, useState } from "react";
import Nevbar from "./Nevbar";
import Bgforherd from "./Bgforherd";
import AiMoodFinder from "./AiMoodFinder";
import Filtermovie from "./Filtermovie";
import Footer from "./Footer";
import MovieDetailModal from "./MovieDetailModal";
import WatchlistModal from "./WatchlistModal";
import { fetchHeroShowcase, getMediaType } from "../utils/tmdb";

const WATCHLIST_KEY = "cinemood_watchlist";

const Header = ({ theme, setTheme }) => {
  const [heroMovies, setHeroMovies] = useState([]);
  const [user] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("currentUser"));
    } catch {
      return null;
    }
  });
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedMovie, setSelectedMovie] = useState(null);
  const [openWithTrailer, setOpenWithTrailer] = useState(false);
  const [watchlistOpen, setWatchlistOpen] = useState(false);

  const [watchlist, setWatchlist] = useState(() => {
    try {
      const saved = localStorage.getItem(WATCHLIST_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    fetchHeroShowcase()
      .then(setHeroMovies)
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(WATCHLIST_KEY, JSON.stringify(watchlist));
    } catch {
      // ignore storage quota errors
    }
  }, [watchlist]);

  const watchlistIds = useMemo(
    () =>
      new Set(
        watchlist.map((item) => `${getMediaType(item)}-${item.id}`)
      ),
    [watchlist]
  );

  const toggleWatchlist = (item) => {
    if (!item) return;
    const type = getMediaType(item);
    const key = `${type}-${item.id}`;
    setWatchlist((prev) => {
      const exists = prev.some((w) => `${getMediaType(w)}-${w.id}` === key);
      if (exists) {
        return prev.filter((w) => `${getMediaType(w)}-${w.id}` !== key);
      }
      return [{ ...item, media_type: type }, ...prev];
    });
  };

  const handleOpenDetails = (movie) => {
    setOpenWithTrailer(false);
    setSelectedMovie(movie);
  };

  const handleWatchTrailer = (movie) => {
    setOpenWithTrailer(true);
    setSelectedMovie(movie);
  };

  return (
    <div className={theme === "dark" ? "bg-zinc-950 text-white" : "bg-zinc-50 text-zinc-900"}>
      <Nevbar
        theme={theme}
        setTheme={setTheme}
        user={user}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        watchlistCount={watchlist.length}
        onOpenWatchlist={() => setWatchlistOpen(true)}
      />

      <Bgforherd
        movies={heroMovies}
        onSelectMovie={handleOpenDetails}
        onWatchTrailer={handleWatchTrailer}
        watchlistIds={watchlistIds}
        onToggleWatchlist={toggleWatchlist}
      />

      <AiMoodFinder
        theme={theme}
        onSelectMovie={handleOpenDetails}
        watchlistIds={watchlistIds}
        onToggleWatchlist={toggleWatchlist}
      />

      <Filtermovie
        theme={theme}
        searchQuery={searchQuery}
        onClearSearch={() => setSearchQuery("")}
        onSelectMovie={handleOpenDetails}
        watchlistIds={watchlistIds}
        onToggleWatchlist={toggleWatchlist}
      />

      <Footer theme={theme} />

      <MovieDetailModal
        movie={selectedMovie}
        initialShowTrailer={openWithTrailer}
        onClose={() => setSelectedMovie(null)}
        onSelectMovie={handleOpenDetails}
        isInWatchlist={
          selectedMovie
            ? watchlistIds.has(`${getMediaType(selectedMovie)}-${selectedMovie.id}`)
            : false
        }
        onToggleWatchlist={toggleWatchlist}
      />

      <WatchlistModal
        open={watchlistOpen}
        onClose={() => setWatchlistOpen(false)}
        items={watchlist}
        onSelectMovie={handleOpenDetails}
        onRemoveItem={toggleWatchlist}
      />
    </div>
  );
};

export default Header;
