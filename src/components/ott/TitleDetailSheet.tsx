"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Play, Plus, Check, Languages } from "lucide-react";
import { DICTIONARY } from "@/lib/i18n";
import { audioEngine } from "@/lib/audioEngine";
import type { MediaTitle, UiLang } from "@/types/ott";

interface TitleDetailSheetProps {
  item: MediaTitle | null;
  lang: UiLang;
  inWatchlist: boolean;
  onToggleWatchlist: (id: string) => void;
  onClose: () => void;
}

export function TitleDetailSheet({
  item,
  lang,
  inWatchlist,
  onToggleWatchlist,
  onClose,
}: TitleDetailSheetProps) {
  const t = DICTIONARY[lang];

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm sm:p-4"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={item.title}
        >
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-xl rounded-t-2xl sm:rounded-2xl border border-[var(--panel-border)] bg-[#120709] overflow-hidden shadow-2xl"
          >
            <div
              className="relative h-44 sm:h-52 p-5 flex flex-col justify-between overflow-hidden"
              style={{ background: item.posterGradient }}
            >
              {item.posterImage && (
                <>
                  <img
                    src={item.posterImage}
                    alt={item.title}
                    className="absolute inset-0 h-full w-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#120709] via-[#120709]/45 to-black/35" />
                </>
              )}
              <div className="relative z-10 flex items-center justify-between">
                <span className="rounded-full bg-black/65 px-3 py-1 text-xs font-bold uppercase text-white">
                  {item.type} • {item.rating}
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t.common.close}
                  className="rounded-full bg-black/65 p-1.5 text-white hover:bg-black/85"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <h3 className="relative z-10 text-2xl font-extrabold text-white drop-shadow">
                {item.title}
              </h3>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#d4b8ba]">
                <span>{item.year}</span>
                <span>•</span>
                <span>{item.durationOrCount}</span>
                <span>•</span>
                <span>{item.genres.join(", ")}</span>
              </div>

              <p className="text-sm text-[#f3e8e9] leading-relaxed">
                {item.description}
              </p>

              <div className="rounded-xl border border-white/10 bg-black/35 p-3 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-orange-300">
                  <Languages className="h-3.5 w-3.5" />
                  <span>{t.common.audioTracks}</span>
                </div>
                <p className="text-xs text-[#d4b8ba]">
                  {item.languages.join(" • ")}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playUiPulse();
                    window.dispatchEvent(new CustomEvent("imaginophobbic:lightning"));
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 px-4 py-2.5 text-sm font-bold text-white hover:brightness-110 transition"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>{t.hero.play} (Stage 3/4)</span>
                </button>
                <button
                  type="button"
                  onClick={() => onToggleWatchlist(item.id)}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition"
                >
                  {inWatchlist ? (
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
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
