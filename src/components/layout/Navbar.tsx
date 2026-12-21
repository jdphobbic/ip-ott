"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Flame,
  Sparkles,
  Volume2,
  VolumeX,
  Menu,
  X,
  Globe,
  Search,
  Gauge,
} from "lucide-react";
import { DICTIONARY, UI_LANGUAGES } from "@/lib/i18n";
import type { SectionMood, UiLang } from "@/types/ott";

interface NavbarProps {
  mood: SectionMood;
  onMoodChange: (mood: SectionMood) => void;
  lang: UiLang;
  onLangChange: (lang: UiLang) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  dataSaver: boolean;
  onToggleDataSaver: () => void;
  effectsEnabled: boolean;
  onToggleEffects: () => void;
  isMuted: boolean;
  volume: number;
  onToggleMute: () => void;
  onVolumeChange: (val: number) => void;
  fpsBadge?: string;
}

export function Navbar({
  mood,
  onMoodChange,
  lang,
  onLangChange,
  searchQuery,
  onSearchChange,
  dataSaver,
  onToggleDataSaver,
  effectsEnabled,
  onToggleEffects,
  isMuted,
  volume,
  onToggleMute,
  onVolumeChange,
  fpsBadge,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const t = DICTIONARY[lang];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const navItems: { id: SectionMood; label: string }[] = [
    { id: "all", label: t.nav.home },
    { id: "anime", label: t.nav.anime },
    { id: "manga", label: t.nav.manga },
    { id: "podcast", label: t.nav.podcasts },
    { id: "news", label: t.nav.news },
  ];

  const tickerText =
    "🔥 FEATURED MANGA: Maravan Irumporai — Chapter 1 • ⚡ Real-Time 3D Fire, Water & Lightning Engine Active • 📡 Optimized for Mobile";

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--panel-border)] bg-[#0b0507]/85 backdrop-blur-xl">
      {/* Top Breaking / Live Ticker Strip */}
      <div className="border-b border-white/10 bg-black/55 overflow-hidden py-1 text-[11px] font-mono text-orange-200/90">
        <div className="animate-ticker whitespace-nowrap">
          <span className="px-6">{tickerText}</span>
          <span className="px-6">{tickerText}</span>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onMoodChange("all")}
          className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 rounded-lg shrink-0"
        >
          <img
            src="/favicon.jpg"
            alt="IP"
            className="h-9 w-9 rounded-lg border border-orange-500/50 object-cover shadow-[0_0_16px_rgba(255,90,31,0.35)]"
          />
          <div>
            <span className="font-display block text-base sm:text-lg font-extrabold tracking-widest text-white">
              IP
            </span>
            {fpsBadge && (
              <span className="hidden sm:block text-[10px] font-mono text-[#d4b8ba]">
                {fpsBadge}
              </span>
            )}
          </div>
        </button>

        {/* Desktop Section Mood Tabs */}
        <nav
          aria-label="Primary sections"
          className="hidden lg:flex items-center gap-1 rounded-full border border-white/10 bg-black/45 p-1"
        >
          {navItems.map((item) => {
            const active = mood === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onMoodChange(item.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? item.id === "podcast"
                      ? "bg-cyan-500/25 text-cyan-200 border border-cyan-400/40 shadow-[0_0_12px_rgba(34,211,238,0.25)]"
                      : "bg-orange-500/25 text-orange-200 border border-orange-400/40 shadow-[0_0_12px_rgba(255,90,31,0.25)]"
                    : "text-[#d4b8ba] hover:text-white hover:bg-white/5"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Instant Search Bar (Desktop & Tablet) */}
        <div className="hidden sm:flex items-center flex-1 max-w-xs relative">
          <Search className="h-3.5 w-3.5 text-[#d4b8ba] absolute left-3 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search titles, genres… (/)"
            aria-label="Search titles and genres"
            className="w-full rounded-full border border-white/15 bg-black/45 pl-8 pr-3 py-1.5 text-xs text-white placeholder:text-[#d4b8ba]/70 focus:outline-none focus:border-orange-400/60"
          />
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* 4G Data Saver Pill */}
          <button
            type="button"
            onClick={onToggleDataSaver}
            title="4G Data Saver Mode"
            className={`hidden xl:inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-mono font-semibold transition ${
              dataSaver
                ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                : "border-white/15 bg-black/40 text-[#d4b8ba] hover:text-white"
            }`}
          >
            <Gauge className="h-3.5 w-3.5" />
            <span>{dataSaver ? "4G SAVER" : "AUTO HD"}</span>
          </button>

          {/* Language Switcher */}
          <label className="flex items-center gap-1 rounded-full border border-white/15 bg-black/45 px-2.5 py-1.5 text-xs text-white">
            <Globe className="h-3.5 w-3.5 text-orange-300" />
            <span className="sr-only">UI Language</span>
            <select
              value={lang}
              onChange={(e) => onLangChange(e.target.value as UiLang)}
              className="bg-transparent text-xs font-medium text-white focus:outline-none cursor-pointer"
            >
              {UI_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code} className="bg-[#120709]">
                  {l.native}
                </option>
              ))}
            </select>
          </label>

          {/* Effects On/Off Toggle */}
          <button
            type="button"
            onClick={onToggleEffects}
            className={`hidden sm:inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-semibold transition ${
              effectsEnabled
                ? "border-orange-500/45 bg-orange-500/15 text-orange-200"
                : "border-white/15 bg-white/5 text-[#d4b8ba]"
            }`}
          >
            {effectsEnabled ? (
              <Flame className="h-3.5 w-3.5 text-orange-400" />
            ) : (
              <Sparkles className="h-3.5 w-3.5 opacity-60" />
            )}
            <span className="hidden md:inline">
              {effectsEnabled ? t.nav.effectsOn : t.nav.effectsOff}
            </span>
          </button>

          {/* Audio Mute & Volume */}
          <div className="flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-2.5 py-1.5">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? "Unmute audio" : "Mute audio"}
              className="text-white hover:text-orange-300 transition"
            >
              {isMuted ? (
                <VolumeX className="h-4 w-4 text-red-400" />
              ) : (
                <Volume2 className="h-4 w-4 text-orange-300" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              onChange={(e) => onVolumeChange(Number(e.target.value))}
              aria-label="Master Volume"
              className="hidden xl:block w-14 accent-orange-500 cursor-pointer"
            />
          </div>

          {/* Mobile Drawer Trigger (for Search & Settings on small phones) */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle search and settings"
            className="sm:hidden rounded-full border border-white/15 bg-black/45 p-2 text-white"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Search + Quick Controls Drawer */}
      {mobileOpen && (
        <div className="sm:hidden border-t border-white/10 bg-[#0d0507]/95 px-4 py-3 space-y-3">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-[#d4b8ba] absolute left-3 top-2.5 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search titles, genres…"
              className="w-full rounded-full border border-white/15 bg-black/55 pl-8 pr-3 py-2 text-xs text-white focus:outline-none focus:border-orange-400"
            />
          </div>
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onToggleEffects}
              className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/40 bg-orange-500/15 px-3 py-1.5 text-xs font-semibold text-orange-200"
            >
              <Flame className="h-3.5 w-3.5" />
              <span>{effectsEnabled ? t.nav.effectsOn : t.nav.effectsOff}</span>
            </button>
            <button
              type="button"
              onClick={onToggleDataSaver}
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-mono font-semibold ${
                dataSaver
                  ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                  : "border-white/15 bg-white/5 text-[#d4b8ba]"
              }`}
            >
              <Gauge className="h-3.5 w-3.5" />
              <span>{dataSaver ? "4G SAVER" : "AUTO HD"}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
