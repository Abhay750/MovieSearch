import React, { useEffect, useRef } from "react";
import { Bookmark, Star, Trash2, X } from "lucide-react";
import {
  formatReleaseDate,
  getIndustryBadge,
  getItemDate,
  getItemTitle,
  getPosterUrl,
} from "../utils/tmdb";

const WatchlistModal = ({
  open,
  onClose,
  items = [],
  onSelectMovie,
  onRemoveItem,
}) => {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Safari light-dismiss fallback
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
    const down = (e) => {
      pressedOutside = outside(e);
    };
    const up = (e) => {
      if (pressedOutside && outside(e)) dialog.close();
    };
    dialog.addEventListener("pointerdown", down);
    dialog.addEventListener("pointerup", up);
    return () => {
      dialog.removeEventListener("pointerdown", down);
      dialog.removeEventListener("pointerup", up);
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="watchlist-title"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = "";
        onClose?.();
      }}
      className="cine-dialog m-auto w-[92vw] max-w-2xl max-h-[85vh] rounded-2xl bg-zinc-950 text-white border border-zinc-800 shadow-2xl p-0 overflow-hidden"
    >
      <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
        <h1
          id="watchlist-title"
          className="text-lg font-bold flex items-center gap-2"
        >
          <Bookmark className="w-5 h-5 text-red-500 fill-red-500" />
          My Wishlist ({items.length})
        </h1>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close wishlist"
          className="w-8 h-8 rounded-full bg-zinc-900 hover:bg-zinc-800 flex items-center justify-center text-zinc-300 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-6 overflow-y-auto max-h-[calc(85vh-68px)]">
        {items.length === 0 ? (
          <div className="py-12 text-center text-zinc-400">
            <Bookmark className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p className="text-sm font-medium text-zinc-300">
              Your wishlist is empty
            </p>
            <p className="text-xs mt-1">
              Click the bookmark icon on any movie, web series, or short film to save it in your browser.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => {
              const title = getItemTitle(item);
              const poster = getPosterUrl(item.poster_path, "w185");
              return (
                <div
                  key={`${item.media_type || "movie"}-${item.id}`}
                  className="flex items-center gap-4 p-3 rounded-xl bg-zinc-900/70 border border-zinc-800 hover:border-zinc-700 transition"
                >
                  <button
                    type="button"
                    onClick={() => {
                      dialogRef.current?.close();
                      onSelectMovie?.(item);
                    }}
                    className="flex items-center gap-4 flex-1 text-left cursor-pointer min-w-0"
                  >
                    {poster && (
                      <img
                        src={poster}
                        alt={title}
                        className="w-12 h-18 object-cover rounded-lg shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-red-400">
                        {getIndustryBadge(item)}
                      </span>
                      <h2 className="text-sm font-bold text-white truncate">
                        {title}
                      </h2>
                      <p className="text-xs text-zinc-400 mt-0.5 flex items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 text-amber-400 font-medium">
                          <Star className="w-3 h-3 fill-amber-400" />
                          {item.vote_average ? item.vote_average.toFixed(1) : "NR"}
                        </span>
                        <span>•</span>
                        <span>{formatReleaseDate(getItemDate(item))}</span>
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onRemoveItem?.(item)}
                    aria-label={`Remove ${title} from watchlist`}
                    className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-zinc-800 transition cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </dialog>
  );
};

export default WatchlistModal;
