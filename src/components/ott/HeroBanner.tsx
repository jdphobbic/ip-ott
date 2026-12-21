"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Info, Plus, Check, Zap } from "lucide-react";
import { DICTIONARY } from "@/lib/i18n";
import { audioEngine } from "@/lib/audioEngine";
import type { MediaTitle, UiLang } from "@/types/ott";

interface HeroBannerProps {
  items: MediaTitle[];
  lang: UiLang;
  watchlist: string[];
  onToggleWatchlist: (id: string) => void;
  onSelectTitle: (item: MediaTitle) => void;
}

export function HeroBanner({
  items,
  lang,
  watchlist,
  onToggleWatchlist,
  onSelectTitle,
}: HeroBannerProps) {
  const [index, setIndex] = useState(0);
  const t = DICTIONARY[lang];

  useEffect(() => {
    if (items.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % items.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [items.length]);

  const active = items[index % items.length];
  if (!active) return null;

  const inList = watchlist.includes(active.id);

  const handlePlay = () => {
    audioEngine.playUiPulse();
    window.dispatchEvent(new CustomEvent("imaginophobbic:lightning"));
    onSelectTitle(active);
  };

  return (
    <section
      aria-label="Featured Premiere"
      className="relative overflow-hidden rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-bg)] shadow-[0_20px_70px_rgba(0,0,0,0.65)]"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={active.id}
          initial={{ opacity: 0.25 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0.25 }}
          transition={{ duration: 0.45 }}
          className="relative min-h-[340px] sm:min-h-[420px] flex flex-col justify-end p-5 sm:p-8 lg:p-10"
          style={{ background: active.posterGradient }}
        >
          {active.posterImage && (
            <img
              src={active.posterImage}
              alt={active.title}
              className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
            />
          )}
          {/* Dark translucent scrim for WCAG AA contrast */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#080304] via-[#0c0507]/70 to-transparent" />

          <div className="relative z-10 max-w-2xl space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/25 border border-orange-400/40 px-2.5 py-0.5 text-orange-200">
                <Zap className="h-3 w-3" />
                {t.hero.featured}
              </span>
              <span className="rounded-full bg-black/55 border border-white/15 px-2.5 py-0.5 uppercase tracking-wider text-white/90">
                {active.type}
              </span>
              <span className="text-[#d4b8ba]">{active.durationOrCount}</span>
            </div>

            <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
              {active.title}
            </h2>

            <p className="text-sm sm:text-base text-orange-100/90 font-medium">
              {active.tagline}
            </p>
            <p className="text-xs sm:text-sm text-[#d4b8ba] line-clamp-2 sm:line-clamp-3">
              {active.description}
            </p>

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={handlePlay}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 px-5 py-2.5 text-sm font-bold text-white shadow-[0_0_24px_rgba(255,90,31,0.45)] hover:brightness-110 active:scale-[0.98] transition"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>{t.hero.play}</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectTitle(active)}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-black/60 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition"
              >
                <Info className="h-4 w-4" />
                <span>{t.hero.moreInfo}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleWatchlist(active.id)}
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-black/60 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition"
              >
                {inList ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-400" />
                    <span>{t.hero.inList}</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    <span>{t.hero.addToList}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Slide Dots */}
          <div className="relative z-10 mt-5 flex items-center gap-2">
            {items.map((item, i) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show featured title ${item.title}`}
                className={`h-1.5 rounded-full transition-all ${
                  i === index ? "w-7 bg-orange-400" : "w-2.5 bg-white/30 hover:bg-white/50"
                }`}
              />
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
