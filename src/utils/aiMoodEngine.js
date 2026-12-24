import { discoverByAiIntent, searchMulti } from "./tmdb";

export const MOOD_PRESETS = [
  {
    id: "hollywood-tonight",
    label: "Hollywood Action Tonight",
    prompt: "popular recent hollywood action adventure movie to watch today",
    tag: "Watch Tonight",
  },
  {
    id: "funny-romcom-webseries",
    label: "Funny & Romantic Web Series",
    prompt: "funny romantic web series with great chemistry",
    tag: "Rom-Com Series",
  },
  {
    id: "fighting-kdrama",
    label: "Action & Fighting K-Drama",
    prompt: "intense fighting action martial arts k-drama",
    tag: "K-Drama Action",
  },
  {
    id: "bollywood-masala",
    label: "Bollywood Feel-Good Hit",
    prompt: "funny heartwarming bollywood comedy drama movie",
    tag: "Bollywood",
  },
  {
    id: "tollywood-action",
    label: "Tollywood Blockbuster",
    prompt: "epic action adventure tollywood movie",
    tag: "Tollywood",
  },
  {
    id: "mind-bending",
    label: "Mind-Bending Sci-Fi",
    prompt: "mind-bending sci-fi thriller with plot twists",
    tag: "Mind-Bender",
  },
  {
    id: "dark-mystery",
    label: "Dark Crime Web Series",
    prompt: "dark crime mystery detective thriller web series",
    tag: "Dark Mystery",
  },
  {
    id: "spanish-thriller",
    label: "Spanish Crime & Thriller",
    prompt: "intense spanish crime thriller web series",
    tag: "Spanish",
  },
];

const MOOD_RULES = [
  {
    keywords: ["funny", "comedy", "laugh", "hilarious", "humour", "humor", "romcom", "rom-com", "silly", "fun"],
    movieGenres: [35],
    tvGenres: [35],
    label: "Comedy",
  },
  {
    keywords: ["romantic", "romance", "love", "couple", "crush", "dating", "heart", "sweet", "romcom", "rom-com"],
    movieGenres: [10749],
    tvGenres: [10749, 18],
    label: "Romance",
  },
  {
    keywords: ["fighting", "fight", "martial", "action", "brawl", "gangster", "combat", "assassin", "revenge", "kick", "punch", "hero", "vigilante"],
    movieGenres: [28],
    tvGenres: [10759],
    label: "Action & Fighting",
  },
  {
    keywords: ["sci-fi", "scifi", "space", "future", "cyber", "alien", "time travel", "mind-bending", "mind bending", "matrix", "ai", "robot"],
    movieGenres: [878],
    tvGenres: [10765],
    label: "Sci-Fi",
  },
  {
    keywords: ["thriller", "suspense", "twist", "intense", "psychological", "survival", "mind-bending", "mind bending"],
    movieGenres: [53],
    tvGenres: [9648, 80],
    label: "Thriller",
  },
  {
    keywords: ["horror", "scary", "ghost", "zombie", "demon", "creepy", "haunted", "slasher", "monster"],
    movieGenres: [27],
    tvGenres: [9648, 10765],
    label: "Horror",
  },
  {
    keywords: ["mystery", "detective", "murder", "whodunit", "investigation", "clue", "crime", "mafia", "heist"],
    movieGenres: [9648, 80],
    tvGenres: [9648, 80],
    label: "Crime & Mystery",
  },
  {
    keywords: ["sad", "cry", "emotional", "tear", "heartbreak", "tragic", "deep", "drama", "life"],
    movieGenres: [18],
    tvGenres: [18],
    label: "Emotional Drama",
  },
  {
    keywords: ["fantasy", "magic", "dragon", "witch", "supernatural", "myth", "isekai", "historical"],
    movieGenres: [14],
    tvGenres: [10765],
    label: "Fantasy",
  },
  {
    keywords: ["cozy", "feel good", "feel-good", "heartwarming", "wholesome", "chill", "comfort", "family", "relax"],
    movieGenres: [35, 10751],
    tvGenres: [35, 10751],
    label: "Feel-Good",
  },
  {
    keywords: ["adventure", "journey", "epic", "quest", "explore"],
    movieGenres: [12],
    tvGenres: [10759],
    label: "Adventure",
  },
];

export function parseMoodLocally(promptText, overrides = {}) {
  const text = (promptText || "").toLowerCase().trim();

  let language = overrides.language || null;
  let mediaType = overrides.mediaType || "both";
  let recentOnly = overrides.recentOnly || false;
  const movieGenres = new Set();
  const tvGenres = new Set();
  const matchedLabels = [];

  // Detect industry / language
  if (!language) {
    if (/(k-?drama|kdrama|korean|korea|seoul)/.test(text)) {
      language = "ko";
      if (!overrides.mediaType) mediaType = "tv";
    } else if (/(c-?drama|cdrama|chinese|china)/.test(text)) {
      language = "zh";
      if (!overrides.mediaType) mediaType = "tv";
    } else if (/(j-?drama|jdrama)/.test(text)) {
      language = "ja";
      if (!overrides.mediaType) mediaType = "tv";
    } else if (/(hollywood|american|english|us movie)/.test(text)) {
      language = "en";
      if (!overrides.mediaType) mediaType = "movie";
    } else if (/(tollywood|telugu)/.test(text)) {
      language = "te";
      if (!overrides.mediaType) mediaType = "movie";
    } else if (/(bollywood|hindi|indian)/.test(text)) {
      language = "hi";
      if (!overrides.mediaType) mediaType = "movie";
    } else if (/(spanish|spain|latino)/.test(text)) {
      language = "es";
    } else if (/(german|germany)/.test(text)) {
      language = "de";
    } else if (/(french|france)/.test(text)) {
      language = "fr";
    } else if (/(anime|japanese|japan)/.test(text)) {
      language = "ja";
      movieGenres.add(16);
      tvGenres.add(16);
    }
  }

  // Detect explicit format
  if (!overrides.mediaType) {
    if (/\b(movie|movies|film|films|cinema|short film|short films)\b/.test(text) && !/\b(series|webseries|web series|show|drama|kdrama|k-drama)\b/.test(text)) {
      mediaType = "movie";
    } else if (/\b(series|webseries|web series|show|shows|drama|dramas|kdrama|k-drama|cdrama|jdrama|episodes)\b/.test(text)) {
      mediaType = "tv";
    }
  }

  // Detect timeframe
  if (/(new|recent|latest|today|tonight|2025|2026|this year|this week)/.test(text)) {
    recentOnly = true;
  }

  // Match mood rules
  for (const rule of MOOD_RULES) {
    if (rule.keywords.some((kw) => text.includes(kw))) {
      rule.movieGenres.forEach((g) => movieGenres.add(g));
      rule.tvGenres.forEach((g) => tvGenres.add(g));
      if (!matchedLabels.includes(rule.label)) {
        matchedLabels.push(rule.label);
      }
    }
  }

  // Fallback if no genre matched
  const hasMoodMatch = matchedLabels.length > 0;
  if (movieGenres.size === 0 && tvGenres.size === 0) {
    movieGenres.add(18);
    tvGenres.add(18);
    matchedLabels.push("Top Picks");
  }

  const sortBy = /(best|top|greatest|masterpiece|highest|cry|emotional)/.test(text)
    ? "vote_average.desc"
    : "popularity.desc";

  const industryLabel =
    language === "ko"
      ? "Korean"
      : language === "zh"
      ? "Chinese"
      : language === "te"
      ? "Tollywood"
      : language === "en"
      ? "Hollywood"
      : language === "ja"
      ? "Japanese / Anime"
      : language === "hi"
      ? "Bollywood"
      : language === "es"
      ? "Spanish"
      : language === "de"
      ? "German"
      : language === "fr"
      ? "French"
      : "Global";

  const formatLabel =
    mediaType === "tv" ? "Web Series" : mediaType === "movie" ? "Movies" : "Movies & Web Series";

  const summaryParts = [industryLabel, ...matchedLabels, formatLabel];
  if (recentOnly) summaryParts.push("Recent");

  return {
    language,
    mediaType,
    movieGenres: Array.from(movieGenres).slice(0, 2),
    tvGenres: Array.from(tvGenres).slice(0, 2),
    sortBy,
    recentOnly,
    hasMoodMatch,
    explanation: summaryParts.join(" • "),
    matchTag: matchedLabels.slice(0, 2).join(" & ") || "AI Pick",
  };
}

async function parseMoodWithGemini(promptText, apiKey) {
  const systemPrompt = `You are a movie & K-drama mood parser. Given a user's mood or description, return ONLY valid JSON with these exact keys:
{
  "language": "ko" | "en" | "ja" | "hi" | null,
  "mediaType": "movie" | "tv" | "both",
  "movieGenres": number[], // TMDB movie genre IDs (28 Action, 12 Adventure, 16 Animation, 35 Comedy, 80 Crime, 18 Drama, 10751 Family, 14 Fantasy, 27 Horror, 9648 Mystery, 10749 Romance, 878 Sci-Fi, 53 Thriller)
  "tvGenres": number[], // TMDB TV genre IDs (10759 Action & Adventure, 16 Animation, 35 Comedy, 80 Crime, 18 Drama, 10751 Family, 9648 Mystery, 10765 Sci-Fi & Fantasy, 10749 Romance)
  "sortBy": "popularity.desc" | "vote_average.desc",
  "recentOnly": boolean,
  "explanation": string, // short 4-7 word summary like "K-Drama • Comedy & Romance • Series"
  "matchTag": string // short 2-3 word badge like "Funny K-Drama"
}`;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: `${systemPrompt}\n\nUser request: "${promptText}"` }],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.2,
        },
      }),
    }
  );

  if (!res.ok) throw new Error("Gemini request failed");
  const data = await res.json();
  const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!raw) throw new Error("Empty Gemini response");
  return JSON.parse(raw);
}

export async function runAiMoodSearch(promptText, overrides = {}) {
  const cleanPrompt = (promptText || "").trim();
  const geminiKey = typeof window !== "undefined" ? localStorage.getItem("gemini_api_key") : null;

  let intent;
  let usedLlm = false;

  if (geminiKey && cleanPrompt) {
    try {
      const parsed = await parseMoodWithGemini(cleanPrompt, geminiKey);
      intent = {
        ...parsed,
        language: overrides.language || parsed.language || null,
        mediaType: overrides.mediaType || parsed.mediaType || "both",
        recentOnly: overrides.recentOnly ?? parsed.recentOnly ?? false,
      };
      usedLlm = true;
    } catch {
      intent = parseMoodLocally(cleanPrompt, overrides);
    }
  } else {
    intent = parseMoodLocally(cleanPrompt, overrides);
  }

  let results = [];

  // If no mood/industry keywords matched, treat it as a title/topic search first
  if (!usedLlm && !intent.hasMoodMatch && !intent.language && cleanPrompt) {
    const direct = await searchMulti(cleanPrompt);
    results = direct.results.filter((item) => item.poster_path);
    if (results.length > 0) {
      intent = {
        ...intent,
        explanation: `Title Match • "${cleanPrompt}"`,
        matchTag: "Title Match",
      };
    }
  }

  if (results.length === 0) {
    results = await discoverByAiIntent(intent);
  }

  // If results are sparse and user typed a specific title/phrase, supplement with searchMulti
  if (results.length < 4 && cleanPrompt) {
    const fallback = await searchMulti(cleanPrompt);
    const seen = new Set(results.map((r) => `${r.media_type}-${r.id}`));
    for (const item of fallback.results) {
      if (item.poster_path && !seen.has(`${item.media_type}-${item.id}`)) {
        results.push(item);
      }
    }
  }

  return {
    intent,
    usedLlm,
    results: results.slice(0, 15).map((item) => ({
      ...item,
      aiMatchTag: intent.matchTag,
    })),
  };
}
