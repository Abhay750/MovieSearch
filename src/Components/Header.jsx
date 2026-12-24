import React, { useEffect, useMemo, useState } from "react";
import Nevbar from "./Nevbar";
import Bgforherd from "./Bgforherd";
import AiMoodFinder from "./AiMoodFinder";
import Filtermovie from "./Filtermovie";
import Footer from "./Footer";
import MovieDetailModal from "./MovieDetailModal";
import WatchlistModal from "./WatchlistModal";
import {
  fetchHeroShowcase,
  fetchMediaDetails,
  getMediaType,
  pickSurpriseTitle,
} from "../utils/tmdb";

const WATCHLIST_KEY = "cinemood_wishlist";

const Header = ({ theme, setTheme }) => {
  const [heroMovies, setHeroMovies] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedMovie, setSelectedMovie] = useState(null);
  const [openWithTrailer, setOpenWithTrailer] = useState(false);
  const [watchlistOpen, setWatchlistOpen] = useState(false);

  const [watchlist, setWatchlist] = useState(() => {
    try {
      const saved =
        localStorage.getItem(WATCHLIST_KEY) ||
        localStorage.getItem("cinemood_watchlist");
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

  // Support deep-linked ?watch=movie-123 or ?watch=tv-123 from shared Insta/chat links
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const watchParam = params.get("watch");
    if (!watchParam) return;
    const match = watchParam.match(/^(movie|tv)-(\d+)$/);
    if (!match) return;
    const [, type, id] = match;
    fetchMediaDetails(id, type)
      .then((data) => {
        if (data?.id) setSelectedMovie(data);
      })
      .catch(() => {});
  }, []);

  // Keep URL ?watch= synced when modal opens/closes
  useEffect(() => {
    const url = new URL(window.location.href);
    if (selectedMovie?.id) {
      url.searchParams.set("watch", `${getMediaType(selectedMovie)}-${selectedMovie.id}`);
    } else {
      url.searchParams.delete("watch");
    }
    window.history.replaceState({}, "", url.toString());
  }, [selectedMovie]);

  const handleSurpriseMe = async () => {
    try {
      const pick = await pickSurpriseTitle("all");
      if (pick) {
        setOpenWithTrailer(false);
        setSelectedMovie(pick);
      }
    } catch {
      // ignore
    }
  };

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
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        watchlistCount={watchlist.length}
        onOpenWatchlist={() => setWatchlistOpen(true)}
      />

      <Bgforherd
        movies={heroMovies}
        onSelectMovie={handleOpenDetails}
        onWatchTrailer={handleWatchTrailer}
        onSurpriseMe={handleSurpriseMe}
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
