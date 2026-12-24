import React, { useEffect, useRef, useState } from "react";
import {
  Bookmark,
  Calendar,
  Check,
  Clock,
  ExternalLink,
  Globe,
  Loader2,
  Play,
  Share2,
  Star,
  Tv,
  X,
} from "lucide-react";
import {
  fetchMediaDetails,
  formatReleaseDate,
  getBackdropUrl,
  getIndustryBadge,
  getItemDate,
  getItemTitle,
  getMediaType,
  getPosterUrl,
} from "../utils/tmdb";

const MovieDetailModal = ({
  movie,
  onClose,
  onSelectMovie,
  isInWatchlist,
  onToggleWatchlist,
  initialShowTrailer = false,
}) => {
  const dialogRef = useRef(null);
  const [details, setDetails] = useState(null);
  const [showTrailer, setShowTrailer] = useState(initialShowTrailer);
  const [copied, setCopied] = useState(false);
  const loading = Boolean(movie && details?.id !== movie.id);

  const handleShare = async () => {
    if (!active) return;
    const type = getMediaType(active);
    const shareUrl = `${window.location.origin}/?watch=${type}-${active.id}`;
    const shareTitle = `${getItemTitle(active)} — CineMood`;
    const shareText = `Check out "${getItemTitle(active)}" on CineMood:`;

    if (navigator.share) {
      try {
        await navigator.share({ title: shareTitle, text: shareText, url: shareUrl });
        return;
      } catch {
        // user cancelled or unsupported; fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  // Open/close native <dialog>
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (movie) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [movie]);

  // Light-dismiss fallback for browsers without native closedby="any" (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    const outside = (e) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e) => {
      pressedOutside = outside(e);
    };
    const onPointerUp = (e) => {
      if (pressedOutside && outside(e)) {
        dialog.close();
      }
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  // Fetch rich details when movie changes
  useEffect(() => {
    if (!movie) return;
    let cancelled = false;

    const type = getMediaType(movie);
    fetchMediaDetails(movie.id, type)
      .then((data) => {
        if (!cancelled) {
          setDetails(data);
          setShowTrailer(initialShowTrailer);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setDetails(movie);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [movie, initialShowTrailer]);

  const active = details || movie;
  const title = getItemTitle(active);
  const dateStr = getItemDate(active);
  const backdropUrl = getBackdropUrl(active?.backdrop_path, "w1280");
  const posterUrl = getPosterUrl(active?.poster_path, "w500");

  // Find YouTube trailer
  const videos = details?.videos?.results || [];
  const trailer =
    videos.find((v) => v.site === "YouTube" && v.type === "Trailer" && v.official) ||
    videos.find((v) => v.site === "YouTube" && v.type === "Trailer") ||
    videos.find((v) => v.site === "YouTube");

  // Watch providers (check US, IN, KR fallback)
  const providerRegions = details?.["watch/providers"]?.results || {};
  const providerData =
    providerRegions.US ||
    providerRegions.IN ||
    providerRegions.KR ||
    Object.values(providerRegions)[0];
  const streamingProviders = providerData?.flatrate || providerData?.free || [];

  const cast = (details?.credits?.cast || []).slice(0, 10);
  const recommendations = (details?.recommendations?.results || [])
    .filter((r) => r.poster_path)
    .slice(0, 6);

  const runtimeLabel = (() => {
    if (details?.runtime) {
      const h = Math.floor(details.runtime / 60);
      const m = details.runtime % 60;
      return h > 0 ? `${h}h ${m}m` : `${m}m`;
    }
    if (details?.number_of_seasons) {
      return `${details.number_of_seasons} Season${
        details.number_of_seasons > 1 ? "s" : ""
      } • ${details.number_of_episodes || "?"} Eps`;
    }
    return null;
  })();

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="movie-detail-title"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = "";
        onClose?.();
      }}
      className="cine-dialog m-auto w-[95vw] max-w-4xl max-h-[90vh] rounded-2xl bg-zinc-950 text-white border border-zinc-800 shadow-2xl p-0 overflow-hidden"
    >
      {active && (
        <div className="flex flex-col max-h-[90vh] overflow-y-auto">
          {/* Top Visual / Trailer Header */}
          <div className="relative w-full aspect-video max-h-[400px] bg-zinc-900 shrink-0 overflow-hidden">
            {showTrailer && loading ? (
              <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-zinc-300 bg-zinc-950">
                <Loader2 className="w-8 h-8 animate-spin text-red-500" />
                <span className="text-xs font-medium">Loading trailer...</span>
              </div>
            ) : showTrailer && trailer ? (
              <iframe
                title={`${title} Trailer`}
                src={`https://www.youtube.com/embed/${trailer.key}?autoplay=1&rel=0&modestbranding=1`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="w-full h-full border-0"
              />
            ) : backdropUrl ? (
              <>
                <img
                  src={backdropUrl}
                  alt={title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-black/40" />
              </>
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-zinc-900 to-zinc-950" />
            )}

            {/* Close button */}
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close movie details"
              className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-black/70 hover:bg-red-600 text-white flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Play Trailer overlay button when not playing */}
            {!showTrailer && trailer && (
              <button
                type="button"
                onClick={() => setShowTrailer(true)}
                className="absolute bottom-14 right-5 z-20 flex items-center gap-2 px-4 py-2.5 rounded-full bg-red-600 hover:bg-red-500 text-white text-sm font-semibold shadow-lg transition-transform hover:scale-105 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-white" />
                Play Trailer
              </button>
            )}
          </div>

          {/* Open in YouTube fallback bar when trailer is active */}
          {showTrailer && !loading && (
            <div className="px-6 sm:px-8 py-2 bg-zinc-900/90 border-b border-zinc-800 flex items-center justify-between text-xs text-zinc-400">
              <span>
                {trailer
                  ? `Playing: ${trailer.name || "Official Trailer"}`
                  : "No embedded trailer found on TMDB for this title."}
              </span>
              <a
                href={
                  trailer
                    ? `https://www.youtube.com/watch?v=${trailer.key}`
                    : `https://www.youtube.com/results?search_query=${encodeURIComponent(
                        `${title} official trailer`
                      )}`
                }
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-red-400 hover:text-red-300 font-semibold"
              >
                Watch on YouTube
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          {/* Main Details Body */}
          <div className={`p-6 sm:p-8 relative z-10 ${showTrailer ? "mt-0" : "-mt-12"}`}>
            <div className="flex flex-col sm:flex-row gap-6">
              {/* Poster */}
              {posterUrl && (
                <img
                  src={posterUrl}
                  alt={title}
                  className="hidden sm:block w-36 h-54 object-cover rounded-xl shadow-2xl border border-zinc-800 shrink-0"
                />
              )}

              {/* Title & Meta */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-md text-xs font-bold uppercase tracking-wider bg-red-600 text-white">
                    {getIndustryBadge(active)}
                  </span>
                  {details?.status && (
                    <span className="px-2.5 py-0.5 rounded-md text-xs font-medium bg-zinc-800 text-zinc-300 border border-zinc-700">
                      {details.status}
                    </span>
                  )}
                  {active.aiMatchTag && (
                    <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      {active.aiMatchTag}
                    </span>
                  )}
                </div>

                <h1
                  id="movie-detail-title"
                  className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white"
                >
                  {title}
                </h1>

                {details?.tagline && (
                  <p className="text-sm italic text-zinc-400 mt-1">
                    “{details.tagline}”
                  </p>
                )}

                {/* Key Stats Row */}
                <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-zinc-300">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-amber-400">
                    <Star className="w-4 h-4 fill-amber-400" />
                    {active.vote_average ? active.vote_average.toFixed(1) : "NR"}
                    {active.vote_count ? (
                      <span className="text-xs text-zinc-500 font-normal">
                        ({active.vote_count.toLocaleString()})
                      </span>
                    ) : null}
                  </span>

                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-zinc-400" />
                    {formatReleaseDate(dateStr)}
                  </span>

                  {runtimeLabel && (
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-zinc-400" />
                      {runtimeLabel}
                    </span>
                  )}

                  {active.original_language && (
                    <span className="inline-flex items-center gap-1.5 uppercase text-xs font-semibold px-2 py-0.5 rounded bg-zinc-800 text-zinc-300">
                      <Globe className="w-3.5 h-3.5 text-zinc-400" />
                      {active.original_language}
                    </span>
                  )}
                </div>

                {/* Genres */}
                {details?.genres?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {details.genres.map((g) => (
                      <span
                        key={g.id}
                        className="px-3 py-1 rounded-full text-xs font-medium bg-zinc-900 text-zinc-300 border border-zinc-800"
                      >
                        {g.name}
                      </span>
                    ))}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-3 mt-5">
                  {trailer ? (
                    <button
                      type="button"
                      onClick={() => setShowTrailer((s) => !s)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white text-black font-semibold text-sm hover:bg-zinc-200 transition cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-black" />
                      {showTrailer ? "Hide Trailer" : "Watch Trailer"}
                    </button>
                  ) : (
                    <a
                      href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                        `${title} official trailer`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white text-black font-semibold text-sm hover:bg-zinc-200 transition"
                    >
                      <Play className="w-4 h-4 fill-black" />
                      Find Trailer on YouTube
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => onToggleWatchlist?.(active)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm border transition cursor-pointer ${
                      isInWatchlist
                        ? "bg-red-600/20 border-red-500 text-red-400 hover:bg-red-600/30"
                        : "bg-zinc-900 border-zinc-700 text-zinc-200 hover:border-white"
                    }`}
                  >
                    <Bookmark
                      className={`w-4 h-4 ${isInWatchlist ? "fill-red-400" : ""}`}
                    />
                    {isInWatchlist ? "In Wishlist" : "Add to Wishlist"}
                  </button>

                  <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm border bg-zinc-900 border-zinc-700 text-zinc-200 hover:border-white transition cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-400" />
                        Link Copied
                      </>
                    ) : (
                      <>
                        <Share2 className="w-4 h-4" />
                        Share
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Overview */}
            <div className="mt-6">
              <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-400 mb-2">
                Storyline
              </h2>
              <p className="text-sm sm:text-base text-zinc-200 leading-relaxed">
                {active.overview || "No overview available for this title."}
              </p>
            </div>

            {/* Where to Watch Today */}
            <div className="mt-6 p-4 rounded-xl bg-zinc-900/80 border border-zinc-800">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-2">
                  <Tv className="w-4 h-4 text-red-500" />
                  Where to Watch Today
                </h2>
                {providerData?.link && (
                  <a
                    href={providerData.link}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-red-400 hover:underline"
                  >
                    View all options →
                  </a>
                )}
              </div>

              {loading ? (
                <div className="h-10 w-48 bg-zinc-800 rounded animate-pulse" />
              ) : streamingProviders.length > 0 ? (
                <div className="flex flex-wrap gap-3">
                  {streamingProviders.slice(0, 6).map((p) => (
                    <div
                      key={p.provider_id}
                      className="flex items-center gap-2 pr-3 pl-1.5 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800"
                    >
                      <img
                        src={getPosterUrl(p.logo_path, "w92")}
                        alt={p.provider_name}
                        className="w-7 h-7 rounded-md object-cover"
                      />
                      <span className="text-xs font-medium text-zinc-200">
                        {p.provider_name}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-zinc-400">
                  Check local theaters or streaming platforms (Netflix, Viki, Prime Video, Apple TV) for availability in your region.
                </p>
              )}
            </div>

            {/* Top Cast */}
            {cast.length > 0 && (
              <div className="mt-6">
                <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-400 mb-3">
                  Top Cast
                </h2>
                <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
                  {cast.map((person) => (
                    <div
                      key={person.credit_id || person.id}
                      className="w-24 shrink-0 text-center"
                    >
                      <div className="w-20 h-20 mx-auto rounded-full overflow-hidden bg-zinc-800 border border-zinc-700">
                        {person.profile_path ? (
                          <img
                            src={getPosterUrl(person.profile_path, "w185")}
                            alt={person.name}
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs font-bold text-zinc-500">
                            {person.name?.charAt(0)}
                          </div>
                        )}
                      </div>
                      <p className="text-xs font-semibold text-zinc-200 mt-2 line-clamp-1">
                        {person.name}
                      </p>
                      <p className="text-[11px] text-zinc-500 line-clamp-1">
                        {person.character}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recommendations */}
            {recommendations.length > 0 && (
              <div className="mt-6">
                <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-400 mb-3">
                  You Might Also Like
                </h2>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                  {recommendations.map((rec) => (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() =>
                        onSelectMovie?.({
                          ...rec,
                          media_type: rec.media_type || getMediaType(active),
                        })
                      }
                      className="group text-left cursor-pointer"
                    >
                      <div className="aspect-[2/3] rounded-lg overflow-hidden bg-zinc-800 border border-zinc-800 group-hover:border-red-500 transition">
                        <img
                          src={getPosterUrl(rec.poster_path, "w342")}
                          alt={getItemTitle(rec)}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <p className="text-xs font-medium text-zinc-300 mt-1.5 line-clamp-1 group-hover:text-white">
                        {getItemTitle(rec)}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
};

export default MovieDetailModal;
