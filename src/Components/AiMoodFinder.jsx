import React, { useState } from "react";
import { KeyRound, Loader2, Sparkles, Wand2, X } from "lucide-react";
import { MOOD_PRESETS, runAiMoodSearch } from "../utils/aiMoodEngine";
import MovieBox from "./MovieBox";

const AiMoodFinder = ({
  onSelectMovie,
  watchlistIds,
  onToggleWatchlist,
  theme = "dark",
}) => {
  const [prompt, setPrompt] = useState("");
  const [industryOverride, setIndustryOverride] = useState("");
  const [formatOverride, setFormatOverride] = useState("");
  const [recentOnly, setRecentOnly] = useState(false);

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [intentInfo, setIntentInfo] = useState(null);
  const [error, setError] = useState("");

  const [showKeyBox, setShowKeyBox] = useState(false);
  const [geminiKey, setGeminiKey] = useState(
    () => (typeof window !== "undefined" ? localStorage.getItem("gemini_api_key") || "" : "")
  );

  const isDark = theme === "dark";

  const executeSearch = async (queryText, customOverrides = null) => {
    const q = (queryText ?? prompt).trim();
    if (!q) return;

    setLoading(true);
    setError("");
    try {
      const overrides = customOverrides || {
        language: industryOverride || null,
        mediaType: formatOverride || null,
        recentOnly,
      };
      const data = await runAiMoodSearch(q, overrides);
      setResults(data.results);
      setIntentInfo({ ...data.intent, usedLlm: data.usedLlm, query: q });
    } catch {
      setError("Could not fetch AI recommendations right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    executeSearch(prompt);
  };

  const handlePresetClick = (preset) => {
    setPrompt(preset.prompt);
    setIndustryOverride("");
    setFormatOverride("");
    executeSearch(preset.prompt, {
      language: null,
      mediaType: null,
      recentOnly,
    });
  };

  const saveGeminiKey = () => {
    if (geminiKey.trim()) {
      localStorage.setItem("gemini_api_key", geminiKey.trim());
    } else {
      localStorage.removeItem("gemini_api_key");
    }
    setShowKeyBox(false);
  };

  return (
    <section
      id="ai-mood-finder"
      className={`w-full px-5 sm:px-10 py-10 border-b ${
        isDark
          ? "bg-gradient-to-b from-zinc-950 via-zinc-900/90 to-zinc-950 border-zinc-800/80"
          : "bg-gradient-to-b from-zinc-100 via-white to-zinc-100 border-zinc-200"
      }`}
    >
      <div className="max-w-7xl mx-auto">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-red-600/15 text-red-500 border border-red-500/25 mb-2.5">
              <Sparkles className="w-3.5 h-3.5" />
              AI Mood & Watch-Today Finder
            </div>
            <h2
              className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${
                isDark ? "text-white" : "text-zinc-900"
              }`}
            >
              Describe your mood, get instant picks
            </h2>
            <p className={`text-sm mt-1 ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>
              Tell the AI what you feel like watching — e.g.{" "}
              <span className="italic text-red-400">“funny romantic from k-drama”</span> or{" "}
              <span className="italic text-red-400">“fighting action from kdrama”</span>.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowKeyBox((s) => !s)}
            className={`self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
              isDark
                ? "bg-zinc-900 border-zinc-700 text-zinc-300 hover:border-zinc-500"
                : "bg-white border-zinc-300 text-zinc-700 hover:border-zinc-500"
            }`}
          >
            <KeyRound className="w-3.5 h-3.5 text-red-500" />
            {geminiKey ? "Gemini AI Connected" : "Optional: Gemini Key"}
          </button>
        </div>

        {/* Optional Gemini API Key Drawer */}
        {showKeyBox && (
          <div
            className={`mb-5 p-4 rounded-xl border flex flex-col sm:flex-row items-stretch sm:items-center gap-3 ${
              isDark ? "bg-zinc-900 border-zinc-800" : "bg-white border-zinc-200"
            }`}
          >
            <input
              type="password"
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              placeholder="Paste optional Gemini API key (works out of the box without one)"
              className={`flex-1 px-3.5 py-2 rounded-lg text-sm border outline-none ${
                isDark
                  ? "bg-zinc-950 border-zinc-700 text-white focus:border-red-500"
                  : "bg-zinc-50 border-zinc-300 text-zinc-900 focus:border-red-500"
              }`}
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={saveGeminiKey}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold cursor-pointer"
              >
                Save Key
              </button>
              <button
                type="button"
                onClick={() => setShowKeyBox(false)}
                className="px-3 py-2 rounded-lg bg-zinc-800 text-zinc-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* AI Prompt Form */}
        <form
          onSubmit={handleSubmit}
          className={`p-2 sm:p-2.5 rounded-2xl border shadow-xl transition-colors ${
            isDark
              ? "bg-zinc-900/95 border-zinc-700/80 focus-within:border-red-500/80"
              : "bg-white border-zinc-300 focus-within:border-red-500"
          }`}
        >
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1 flex items-center">
              <Wand2 className="w-5 h-5 text-red-500 ml-3 shrink-0" />
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="What do you want to watch today? (e.g. funny romantic kdrama, fighting kdrama, mind-bending sci-fi...)"
                aria-label="Describe what movie or K-drama you want to watch"
                className={`w-full px-3 py-3 bg-transparent text-sm sm:text-base outline-none ${
                  isDark
                    ? "text-white placeholder:text-zinc-500"
                    : "text-zinc-900 placeholder:text-zinc-400"
                }`}
              />
              {prompt && (
                <button
                  type="button"
                  onClick={() => setPrompt("")}
                  aria-label="Clear prompt"
                  className="p-1.5 mr-1 rounded-full text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || !prompt.trim()}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-semibold text-sm transition cursor-pointer shrink-0"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Finding...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Find My Match
                </>
              )}
            </button>
          </div>

          {/* Optional Mode Selectors */}
          <div
            className={`flex flex-wrap items-center gap-2 px-3 pt-2.5 pb-1 mt-2 border-t text-xs ${
              isDark ? "border-zinc-800" : "border-zinc-200"
            }`}
          >
            <span className={isDark ? "text-zinc-500" : "text-zinc-500"}>Mode:</span>
            <select
              value={industryOverride}
              onChange={(e) => setIndustryOverride(e.target.value)}
              aria-label="Industry filter"
              className={`px-2.5 py-1 rounded-lg border outline-none cursor-pointer ${
                isDark
                  ? "bg-zinc-950 border-zinc-800 text-zinc-300"
                  : "bg-zinc-100 border-zinc-300 text-zinc-800"
              }`}
            >
              <option value="">Any Industry (Auto)</option>
              <option value="ko">🇰🇷 K-Drama / Korean</option>
              <option value="en">🎬 Hollywood</option>
              <option value="hi">🇮🇳 Bollywood</option>
              <option value="ja">🇯🇵 Anime</option>
            </select>

            <select
              value={formatOverride}
              onChange={(e) => setFormatOverride(e.target.value)}
              aria-label="Format filter"
              className={`px-2.5 py-1 rounded-lg border outline-none cursor-pointer ${
                isDark
                  ? "bg-zinc-950 border-zinc-800 text-zinc-300"
                  : "bg-zinc-100 border-zinc-300 text-zinc-800"
              }`}
            >
              <option value="">Movies & Series (Auto)</option>
              <option value="movie">Movies Only</option>
              <option value="tv">Series / K-Dramas Only</option>
            </select>

            <label className="inline-flex items-center gap-1.5 cursor-pointer select-none ml-1">
              <input
                type="checkbox"
                checked={recentOnly}
                onChange={(e) => setRecentOnly(e.target.checked)}
                className="accent-red-600 rounded cursor-pointer"
              />
              <span className={isDark ? "text-zinc-300" : "text-zinc-700"}>
                Recent Releases Only
              </span>
            </label>
          </div>
        </form>

        {/* Quick Mood Chips */}
        <div className="flex flex-wrap gap-2 mt-4">
          {MOOD_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handlePresetClick(preset)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${
                prompt === preset.prompt
                  ? "bg-red-600 border-red-600 text-white shadow-md shadow-red-600/25"
                  : isDark
                  ? "bg-zinc-900/80 border-zinc-800 text-zinc-300 hover:border-zinc-600 hover:text-white"
                  : "bg-white border-zinc-300 text-zinc-700 hover:border-zinc-500"
              }`}
            >
              <span>{preset.emoji}</span>
              <span>{preset.label}</span>
            </button>
          ))}
        </div>

        {/* Error */}
        {error && (
          <p className="mt-4 text-sm text-red-400 font-medium">{error}</p>
        )}

        {/* AI Results */}
        {intentInfo && (
          <div className="mt-8">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                  <Sparkles className="w-3.5 h-3.5" />
                  {intentInfo.usedLlm ? "Gemini AI" : "Smart Mood AI"}: {intentInfo.explanation}
                </span>
                <span className={`text-xs ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>
                  {results.length} picks for today
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setResults([]);
                  setIntentInfo(null);
                  setPrompt("");
                }}
                className="text-xs font-medium text-zinc-400 hover:text-red-400 transition cursor-pointer"
              >
                Clear AI Picks ✕
              </button>
            </div>

            {results.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
                {results.map((item, idx) => (
                  <MovieBox
                    key={`${item.media_type}-${item.id}`}
                    a={item}
                    index={idx}
                    theme={theme}
                    isInWatchlist={watchlistIds.has(`${item.media_type || "movie"}-${item.id}`)}
                    onToggleWatchlist={onToggleWatchlist}
                    onClick={() => onSelectMovie(item)}
                  />
                ))}
              </div>
            ) : (
              <p className="text-sm text-zinc-400 py-6">
                No exact matches found. Try a broader mood like “funny romantic kdrama” or “action thriller”.
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

export default AiMoodFinder;
