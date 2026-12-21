"use client";

import React from "react";
import { Home, Flame, BookOpen, Headphones, Newspaper } from "lucide-react";
import { DICTIONARY } from "@/lib/i18n";
import type { SectionMood, UiLang } from "@/types/ott";

interface MobileBottomBarProps {
  mood: SectionMood;
  onMoodChange: (mood: SectionMood) => void;
  lang: UiLang;
}

export function MobileBottomBar({
  mood,
  onMoodChange,
  lang,
}: MobileBottomBarProps) {
  const t = DICTIONARY[lang];

  const tabs: { id: SectionMood; label: string; icon: React.ReactNode }[] = [
    { id: "all", label: t.nav.home, icon: <Home className="h-4 w-4" /> },
    { id: "anime", label: t.nav.anime, icon: <Flame className="h-4 w-4" /> },
    { id: "manga", label: t.nav.manga, icon: <BookOpen className="h-4 w-4" /> },
    { id: "podcast", label: t.nav.podcasts, icon: <Headphones className="h-4 w-4" /> },
    { id: "news", label: t.nav.news, icon: <Newspaper className="h-4 w-4" /> },
  ];

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[var(--panel-border)] bg-[#0b0507]/92 backdrop-blur-lg px-2 py-1.5"
    >
      <div className="grid grid-cols-5 gap-1">
        {tabs.map((tab) => {
          const active = mood === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onMoodChange(tab.id)}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold transition ${
                active
                  ? tab.id === "podcast"
                    ? "text-cyan-300 bg-cyan-500/15"
                    : "text-orange-300 bg-orange-500/15"
                  : "text-[#d4b8ba] hover:text-white"
              }`}
            >
              {tab.icon}
              <span className="truncate max-w-full px-1">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
