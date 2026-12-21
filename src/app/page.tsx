"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { EffectsController } from "@/components/background/EffectsController";
import { TapToEnterOverlay } from "@/components/intro/TapToEnterOverlay";
import { Navbar } from "@/components/layout/Navbar";
import { MobileBottomBar } from "@/components/layout/MobileBottomBar";
import { Footer } from "@/components/layout/Footer";
import { HeroBanner } from "@/components/ott/HeroBanner";
import { ContentRow } from "@/components/ott/ContentRow";
import { TitleDetailSheet } from "@/components/ott/TitleDetailSheet";
import { MOCK_CATALOG } from "@/data/mockCatalog";
import { audioEngine } from "@/lib/audioEngine";
import { DICTIONARY } from "@/lib/i18n";
import type { MediaTitle, SectionMood, UiLang } from "@/types/ott";

const GENRE_FILTERS = [
  "All",
  "Action",
  "Dark Fantasy",
  "Sci-Fi",
  "Mystery",
  "Creator Talk",
  "Industry",
];

export default function HomePage() {
  const [introVisible, setIntroVisible] = useState(true);
  const [mood, setMood] = useState<SectionMood>("all");
  const [lang, setLang] = useState<UiLang>("en");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("All");
  const [dataSaver, setDataSaver] = useState(false);
  const [effectsEnabled, setEffectsEnabled] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.65);
  const [fpsBadge, setFpsBadge] = useState<string>("");
  const [watchlist, setWatchlist] = useState<string[]>(["mng-maravan-irumporai"]);
  const [selectedTitle, setSelectedTitle] = useState<MediaTitle | null>(null);

  useEffect(() => {
    setIsMuted(audioEngine.isMuted());
    setVolume(audioEngine.getVolume());
  }, []);

  const handleFpsUpdate = useCallback(
    (fps: number, quality: "high" | "medium" | "low") => {
      setFpsBadge(`${fps} FPS • ${quality.toUpperCase()}`);
    },
    []
  );

  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    audioEngine.setMuted(next);
  };

  const handleVolumeChange = (val: number) => {
    setVolume(val);
    if (val > 0 && isMuted) {
      setIsMuted(false);
      audioEngine.setMuted(false);
    }
    audioEngine.setVolume(val);
  };

  const handleToggleDataSaver = () => {
    const next = !dataSaver;
    setDataSaver(next);
    if (next) {
      setEffectsEnabled(false);
    }
  };

  const handleToggleWatchlist = (id: string) => {
    setWatchlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const t = DICTIONARY[lang];

  const scopedCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MOCK_CATALOG.filter((item) => {
      if (mood !== "all" && item.type !== mood) return false;
      if (
        selectedGenre !== "All" &&
        !item.genres.some((g) => g.toLowerCase() === selectedGenre.toLowerCase())
      ) {
        return false;
      }
      if (q) {
        const hay = `${item.title} ${item.tagline} ${item.genres.join(" ")} ${item.languages.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [mood, selectedGenre, searchQuery]);

  const featuredItems = useMemo(() => {
    const picks = scopedCatalog.filter((item) => item.isFeatured);
    return picks.length > 0 ? picks : scopedCatalog.slice(0, 3);
  }, [scopedCatalog]);

  const continueWatching = useMemo(
    () => scopedCatalog.filter((i) => typeof i.progressPercent === "number"),
    [scopedCatalog]
  );
  const newEpisodes = useMemo(
    () => scopedCatalog.filter((i) => i.type === "anime" && i.isNew),
    [scopedCatalog]
  );
  const trending = useMemo(
    () => scopedCatalog.filter((i) => i.isTrending),
    [scopedCatalog]
  );
  const top10 = useMemo(
    () =>
      [...scopedCatalog]
        .filter((i) => typeof i.topRank === "number")
        .sort((a, b) => (a.topRank ?? 99) - (b.topRank ?? 99)),
    [scopedCatalog]
  );
  const newChapters = useMemo(
    () => scopedCatalog.filter((i) => i.type === "manga"),
    [scopedCatalog]
  );
  const latestPodcasts = useMemo(
    () => scopedCatalog.filter((i) => i.type === "podcast"),
    [scopedCatalog]
  );
  const breakingNews = useMemo(
    () => scopedCatalog.filter((i) => i.type === "news"),
    [scopedCatalog]
  );

  return (
    <>
      <EffectsController
        mood={mood}
        effectsEnabled={effectsEnabled}
        dataSaver={dataSaver}
        onFpsUpdate={handleFpsUpdate}
      />

      <TapToEnterOverlay
        visible={introVisible}
        lang={lang}
        onEnter={(muted) => {
          setIsMuted(muted);
          setIntroVisible(false);
        }}
      />

      <Navbar
        mood={mood}
        onMoodChange={setMood}
        lang={lang}
        onLangChange={setLang}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        dataSaver={dataSaver}
        onToggleDataSaver={handleToggleDataSaver}
        effectsEnabled={effectsEnabled}
        onToggleEffects={() => setEffectsEnabled((v) => !v)}
        isMuted={isMuted}
        volume={volume}
        onToggleMute={handleToggleMute}
        onVolumeChange={handleVolumeChange}
        fpsBadge={effectsEnabled ? fpsBadge : "EFFECTS OFF"}
      />

      <main className="relative z-10 flex-1 mx-auto w-full max-w-[1600px] px-4 py-5 sm:px-6 space-y-6">
        {/* Genre Pill Filter Bar */}
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
          {GENRE_FILTERS.map((genre) => {
            const active = selectedGenre === genre;
            return (
              <button
                key={genre}
                type="button"
                onClick={() => setSelectedGenre(genre)}
                className={`shrink-0 rounded-full border px-3.5 py-1 text-xs font-semibold transition ${
                  active
                    ? "border-orange-400/60 bg-orange-500/25 text-orange-100 shadow-[0_0_14px_rgba(255,90,31,0.25)]"
                    : "border-white/10 bg-black/40 text-[#d4b8ba] hover:border-white/25 hover:text-white"
                }`}
              >
                {genre}
              </button>
            );
          })}
        </div>

        {featuredItems.length > 0 && (
          <HeroBanner
            items={featuredItems}
            lang={lang}
            watchlist={watchlist}
            onToggleWatchlist={handleToggleWatchlist}
            onSelectTitle={setSelectedTitle}
          />
        )}

        <div className="space-y-8 rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)] backdrop-blur-sm p-4 sm:p-6">
          {scopedCatalog.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <p className="font-display text-lg font-bold text-white">
                No matching titles found
              </p>
              <p className="text-xs text-[#d4b8ba]">
                Try clearing your search or switching back to All genres.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedGenre("All");
                  setMood("all");
                }}
                className="rounded-full bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:brightness-110 transition"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <ContentRow
                title={t.rows.continueWatching}
                items={continueWatching}
                showProgress
                onSelectTitle={setSelectedTitle}
              />

              <ContentRow
                title={t.rows.top10}
                items={top10}
                showTopRank
                onSelectTitle={setSelectedTitle}
              />

              <ContentRow
                title={t.rows.newEpisodes}
                items={newEpisodes}
                onSelectTitle={setSelectedTitle}
              />

              <ContentRow
                title={t.rows.trending}
                items={trending}
                onSelectTitle={setSelectedTitle}
              />

              <ContentRow
                title={t.rows.newChapters}
                items={newChapters}
                onSelectTitle={setSelectedTitle}
              />

              <ContentRow
                title={t.rows.latestPodcasts}
                items={latestPodcasts}
                onSelectTitle={setSelectedTitle}
              />

              <ContentRow
                title={t.rows.breakingNews}
                items={breakingNews}
                onSelectTitle={setSelectedTitle}
              />
            </>
          )}
        </div>
      </main>

      <Footer />

      <MobileBottomBar
        mood={mood}
        onMoodChange={setMood}
        lang={lang}
      />

      <TitleDetailSheet
        item={selectedTitle}
        lang={lang}
        inWatchlist={
          selectedTitle ? watchlist.includes(selectedTitle.id) : false
        }
        onToggleWatchlist={handleToggleWatchlist}
        onClose={() => setSelectedTitle(null)}
      />
    </>
  );
}
