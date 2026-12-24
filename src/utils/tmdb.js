const TMDB_BASE = "https://api.themoviedb.org/3";
const TMDB_TOKEN =
  import.meta.env.VITE_TMDB_TOKEN ||
  "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiIxNzQ1Y2JjN2Y4NTBmMzA2OWNjOGVkMjgxYzhhNzg4YSIsIm5iZiI6MTc3Mzk4MzQyMC43NDQsInN1YiI6IjY5YmNkNmJjYTRhZmM4NDA1MmVhMzc0NiIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.kDA24DOPaSq7wieMN2qLmw0C_HlktWOeJyb8s5VvSFo";

const HEADERS = {
  Authorization: `Bearer ${TMDB_TOKEN}`,
  "Content-Type": "application/json",
};

// Resilient in-memory + sessionStorage cache & in-flight deduplication
const memoryCache = new Map();
const inflightRequests = new Map();
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

export const IMG_BASE = "https://image.tmdb.org/t/p";

export const getPosterUrl = (path, size = "w500") =>
  path ? `${IMG_BASE}/${size}${path}` : null;

export const getBackdropUrl = (path, size = "original") =>
  path ? `${IMG_BASE}/${size}${path}` : null;

export const GENRE_MAP = {
  28: "Action",
  12: "Adventure",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  99: "Documentary",
  18: "Drama",
  10751: "Family",
  14: "Fantasy",
  36: "History",
  27: "Horror",
  10402: "Music",
  9648: "Mystery",
  10749: "Romance",
  878: "Sci-Fi",
  10770: "TV Movie",
  53: "Thriller",
  10752: "War",
  37: "Western",
  10759: "Action & Adventure",
  10762: "Kids",
  10763: "News",
  10764: "Reality",
  10765: "Sci-Fi & Fantasy",
  10766: "Soap",
  10767: "Talk",
  10768: "War & Politics",
};

// Map unified UI genre IDs to TV genre equivalents where TMDB differs
export const MOVIE_TO_TV_GENRE = {
  28: 10759, // Action -> Action & Adventure
  12: 10759, // Adventure -> Action & Adventure
  878: 10765, // Sci-Fi -> Sci-Fi & Fantasy
  14: 10765, // Fantasy -> Sci-Fi & Fantasy
  53: 9648, // Thriller -> Mystery
  10752: 10768, // War -> War & Politics
};

export const UI_GENRES = [
  { id: null, label: "All Genres" },
  { id: 28, label: "Action" },
  { id: 10749, label: "Romance" },
  { id: 35, label: "Comedy" },
  { id: 53, label: "Thriller" },
  { id: 878, label: "Sci-Fi" },
  { id: 18, label: "Drama" },
  { id: 27, label: "Horror" },
  { id: 14, label: "Fantasy" },
  { id: 80, label: "Crime" },
  { id: 16, label: "Animation" },
];

export const INDUSTRIES = [
  { id: "all", label: "All Regions" },
  { id: "hollywood", label: "Hollywood" },
  { id: "bollywood", label: "Bollywood" },
  { id: "tollywood", label: "Tollywood" },
  { id: "kdrama", label: "Korean" },
  { id: "cdrama", label: "Chinese" },
  { id: "jdrama", label: "Japanese" },
  { id: "spanish", label: "Spanish" },
  { id: "german", label: "German" },
  { id: "french", label: "French" },
  { id: "anime", label: "Anime" },
];

export const FORMATS = [
  { id: "all", label: "All" },
  { id: "movie", label: "Movies" },
  { id: "tv", label: "Web Series" },
  { id: "short", label: "Short Films" },
];

export const CATEGORIES = [
  { id: "watch_today", label: "Watch Today" },
  { id: "recent", label: "Recent Releases" },
  { id: "trending", label: "Trending" },
  { id: "top_rated", label: "Top Rated" },
  { id: "upcoming", label: "Upcoming" },
];

export function formatReleaseDate(dateStr) {
  if (!dateStr) return "TBA";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function isRecentRelease(dateStr, days = 60) {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return false;
  const now = new Date();
  const diffDays = (now - d) / (1000 * 60 * 60 * 24);
  return diffDays >= -7 && diffDays <= days;
}

export function getItemTitle(item) {
  return item?.title || item?.name || item?.original_title || item?.original_name || "Untitled";
}

export function getItemDate(item) {
  return item?.release_date || item?.first_air_date || "";
}

export function getMediaType(item) {
  if (item?.media_type) return item.media_type;
  if (item?.first_air_date || item?.name) return "tv";
  return "movie";
}

export function getIndustryBadge(item) {
  const lang = item?.original_language;
  const type = getMediaType(item);
  if (item?.isShortFilm) return "Short Film";
  if (lang === "ko") return type === "tv" ? "K-Drama" : "Korean";
  if (lang === "zh") return type === "tv" ? "C-Drama" : "Chinese";
  if (lang === "ja") {
    if (item?.genre_ids?.includes(16)) return "Anime";
    return type === "tv" ? "J-Drama" : "Japanese";
  }
  if (lang === "te") return "Tollywood";
  if (lang === "hi") return "Bollywood";
  if (lang === "es") return "Spanish";
  if (lang === "de") return "German";
  if (lang === "fr") return "French";
  if (lang === "en") return type === "tv" ? "Web Series" : "Hollywood";
  return type === "tv" ? "Web Series" : "Movie";
}

async function tmdbFetch(endpoint, params = {}, ttlMs = CACHE_TTL_MS) {
  const url = new URL(`${TMDB_BASE}${endpoint}`);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") {
      url.searchParams.set(k, String(v));
    }
  });
  const cacheKey = url.toString();
  const now = Date.now();

  // 1. Check in-memory cache
  const memHit = memoryCache.get(cacheKey);
  if (memHit && now - memHit.ts < ttlMs) {
    return memHit.data;
  }

  // 2. Check sessionStorage cache
  try {
    const raw = sessionStorage.getItem(`cm_cache_${cacheKey}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (now - parsed.ts < ttlMs) {
        memoryCache.set(cacheKey, parsed);
        return parsed.data;
      }
    }
  } catch {
    // ignore storage errors
  }

  // 3. Deduplicate identical concurrent requests
  if (inflightRequests.has(cacheKey)) {
    return inflightRequests.get(cacheKey);
  }

  const fetchWithRetry = async (attempt = 0) => {
    const res = await fetch(cacheKey, { headers: HEADERS });
    if (res.status === 429 && attempt < 2) {
      const waitMs = 450 * (attempt + 1);
      await new Promise((r) => setTimeout(r, waitMs));
      return fetchWithRetry(attempt + 1);
    }
    if (!res.ok) {
      throw new Error(`TMDB error: ${res.status}`);
    }
    return res.json();
  };

  const promise = fetchWithRetry()
    .then((data) => {
      const entry = { ts: Date.now(), data };
      memoryCache.set(cacheKey, entry);
      try {
        sessionStorage.setItem(`cm_cache_${cacheKey}`, JSON.stringify(entry));
      } catch {
        // ignore quota limits
      }
      return data;
    })
    .finally(() => {
      inflightRequests.delete(cacheKey);
    });

  inflightRequests.set(cacheKey, promise);
  return promise;
}

export async function pickSurpriseTitle(industry = "all") {
  const randomPage = Math.floor(Math.random() * 3) + 1;
  const data = await fetchFilteredCatalog({
    industry,
    category: "top_rated",
    page: randomPage,
  });
  const pool = (data.results || []).filter((item) => item.poster_path);
  if (pool.length === 0) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}

function getDateWindow(daysBack = 90) {
  const now = new Date();
  const past = new Date(now);
  past.setDate(now.getDate() - daysBack);
  return {
    lte: now.toISOString().slice(0, 10),
    gte: past.toISOString().slice(0, 10),
  };
}

export async function fetchHeroShowcase() {
  const [trending, kdrama] = await Promise.all([
    tmdbFetch("/trending/all/day", { page: 1 }),
    tmdbFetch("/discover/tv", {
      with_original_language: "ko",
      sort_by: "popularity.desc",
      "vote_count.gte": 30,
      page: 1,
    }),
  ]);
  const movies = (trending.results || [])
    .filter((m) => m.backdrop_path && (m.media_type === "movie" || m.media_type === "tv"))
    .slice(0, 5);
  const topKdrama = (kdrama.results || [])
    .filter((m) => m.backdrop_path)
    .slice(0, 2)
    .map((m) => ({ ...m, media_type: "tv" }));

  // Interleave so hero showcases both Hollywood/global hits and K-Dramas
  const combined = [];
  for (let i = 0; i < Math.max(movies.length, topKdrama.length); i++) {
    if (movies[i]) combined.push(movies[i]);
    if (topKdrama[i]) combined.push(topKdrama[i]);
  }
  return combined.slice(0, 6);
}

export async function fetchFilteredCatalog({
  industry = "all",
  format = "all",
  category = "watch_today",
  genreId = null,
  sortBy = "popularity.desc",
  page = 1,
}) {
  // Trending category uses /trending endpoint when no genre/industry/format restricts it
  if (
    category === "trending" &&
    industry === "all" &&
    format === "all" &&
    !genreId &&
    sortBy === "popularity.desc"
  ) {
    const data = await tmdbFetch("/trending/all/day", { page });
    return {
      results: (data.results || []).filter((i) => i.media_type !== "person"),
      totalPages: Math.min(data.total_pages || 1, 20),
    };
  }

  // Now Playing / Watch Today for All + Movies
  if (
    category === "watch_today" &&
    industry === "all" &&
    (format === "all" || format === "movie") &&
    !genreId &&
    sortBy === "popularity.desc"
  ) {
    const data = await tmdbFetch("/movie/now_playing", { page, region: "US" });
    return {
      results: (data.results || []).map((m) => ({ ...m, media_type: "movie" })),
      totalPages: Math.min(data.total_pages || 1, 20),
    };
  }

  if (
    category === "upcoming" &&
    industry === "all" &&
    (format === "all" || format === "movie") &&
    !genreId
  ) {
    const data = await tmdbFetch("/movie/upcoming", { page, region: "US" });
    return {
      results: (data.results || []).map((m) => ({ ...m, media_type: "movie" })),
      totalPages: Math.min(data.total_pages || 1, 20),
    };
  }

  // Determine whether to query /discover/tv (web series) or /discover/movie (movies & short films)
  const isTvFocused =
    format === "tv" ||
    (format === "all" && (industry === "kdrama" || industry === "cdrama" || industry === "jdrama" || industry === "anime"));
  const endpoint = isTvFocused ? "/discover/tv" : "/discover/movie";

  const params = {
    page,
    sort_by: sortBy,
    include_adult: false,
  };

  // Short films filter (runtime <= 45 min)
  if (format === "short") {
    params["with_runtime.gte"] = 1;
    params["with_runtime.lte"] = 45;
  }

  // Region / Industry filters
  const INDUSTRY_LANG = {
    kdrama: "ko",
    cdrama: "zh",
    jdrama: "ja",
    tollywood: "te",
    bollywood: "hi",
    spanish: "es",
    german: "de",
    french: "fr",
  };

  if (industry === "hollywood") {
    params.with_original_language = "en";
    params.with_origin_country = "US";
  } else if (industry === "anime") {
    params.with_original_language = "ja";
    params.with_genres = genreId
      ? `16,${MOVIE_TO_TV_GENRE[genreId] || genreId}`
      : "16";
  } else if (INDUSTRY_LANG[industry]) {
    params.with_original_language = INDUSTRY_LANG[industry];
  }

  // Genre filter (if not already set by anime)
  if (genreId && industry !== "anime") {
    params.with_genres = isTvFocused
      ? MOVIE_TO_TV_GENRE[genreId] || genreId
      : genreId;
  }

  // Category adjustments
  const dateField = isTvFocused ? "first_air_date" : "primary_release_date";
  if (category === "recent" || category === "watch_today") {
    const win = getDateWindow(category === "watch_today" ? 75 : 150);
    params[`${dateField}.gte`] = win.gte;
    params[`${dateField}.lte`] = win.lte;
    if (sortBy === "popularity.desc") {
      params.sort_by = `${dateField}.desc`;
      params["vote_count.gte"] = industry === "all" && format !== "short" ? 20 : 3;
    }
  } else if (category === "top_rated") {
    params.sort_by = "vote_average.desc";
    params["vote_count.gte"] = format === "short" ? 5 : isTvFocused ? 30 : 150;
  } else if (category === "upcoming") {
    const today = new Date().toISOString().slice(0, 10);
    params[`${dateField}.gte`] = today;
    params.sort_by = "popularity.desc";
  } else if (sortBy === "vote_average.desc") {
    params["vote_count.gte"] = format === "short" ? 5 : isTvFocused ? 30 : 120;
  }

  const data = await tmdbFetch(endpoint, params);
  return {
    results: (data.results || []).map((item) => ({
      ...item,
      media_type: isTvFocused ? "tv" : "movie",
      isShortFilm: format === "short",
    })),
    totalPages: Math.min(data.total_pages || 1, 20),
  };
}

export async function searchMulti(query, page = 1) {
  if (!query?.trim()) return { results: [], totalPages: 1 };
  const data = await tmdbFetch("/search/multi", {
    query: query.trim(),
    page,
    include_adult: false,
  });
  return {
    results: (data.results || []).filter(
      (i) => i.media_type === "movie" || i.media_type === "tv"
    ),
    totalPages: Math.min(data.total_pages || 1, 10),
  };
}

export async function fetchMediaDetails(id, mediaType = "movie") {
  const type = mediaType === "tv" ? "tv" : "movie";
  const data = await tmdbFetch(`/${type}/${id}`, {
    append_to_response: "videos,credits,watch/providers,recommendations",
    include_video_language: "en,ko,ja,hi,null",
  });
  return { ...data, media_type: type };
}

export async function discoverByAiIntent(intent) {
  const {
    mediaType = "both", // "movie" | "tv" | "both"
    language = null, // "ko" | "en" | "ja" | "hi" | null
    movieGenres = [],
    tvGenres = [],
    sortBy = "popularity.desc",
    recentOnly = false,
    minVoteCount = 30,
  } = intent;

  const dateWindow = recentOnly ? getDateWindow(365) : null;

  const requests = [];

  if (mediaType === "movie" || mediaType === "both") {
    const params = {
      sort_by: sortBy,
      "vote_count.gte": language === "ko" || language === "hi" ? 15 : minVoteCount,
      include_adult: false,
      page: 1,
    };
    if (language) params.with_original_language = language;
    if (movieGenres.length) params.with_genres = movieGenres.join(",");
    if (dateWindow) {
      params["primary_release_date.gte"] = dateWindow.gte;
      params["primary_release_date.lte"] = dateWindow.lte;
    }
    requests.push(
      tmdbFetch("/discover/movie", params).then((d) =>
        (d.results || []).map((m) => ({ ...m, media_type: "movie" }))
      )
    );
  }

  if (mediaType === "tv" || mediaType === "both") {
    const params = {
      sort_by: sortBy,
      "vote_count.gte": language === "ko" ? 15 : minVoteCount,
      include_adult: false,
      page: 1,
    };
    if (language) params.with_original_language = language;
    if (tvGenres.length) params.with_genres = tvGenres.join(",");
    if (dateWindow) {
      params["first_air_date.gte"] = dateWindow.gte;
      params["first_air_date.lte"] = dateWindow.lte;
    }
    requests.push(
      tmdbFetch("/discover/tv", params).then((d) =>
        (d.results || []).map((m) => ({ ...m, media_type: "tv" }))
      )
    );
  }

  const batches = await Promise.all(requests);
  const merged = batches.flat();

  // Deduplicate and sort by popularity * rating blend
  const seen = new Set();
  const unique = [];
  for (const item of merged) {
    const key = `${item.media_type}-${item.id}`;
    if (!seen.has(key) && item.poster_path) {
      seen.add(key);
      unique.push(item);
    }
  }

  unique.sort((a, b) => {
    const scoreA = (a.vote_average || 0) * 10 + Math.log10((a.popularity || 1) + 1) * 15;
    const scoreB = (b.vote_average || 0) * 10 + Math.log10((b.popularity || 1) + 1) * 15;
    return scoreB - scoreA;
  });

  return unique.slice(0, 15);
}
