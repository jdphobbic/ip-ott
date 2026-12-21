"use client";

import React, { useRef } from "react";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import type { MediaTitle } from "@/types/ott";

interface ContentRowProps {
  title: string;
  items: MediaTitle[];
  showTopRank?: boolean;
  showProgress?: boolean;
  onSelectTitle: (item: MediaTitle) => void;
}

export function ContentRow({
  title,
  items,
  showTopRank = false,
  showProgress = false,
  onSelectTitle,
}: ContentRowProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  if (items.length === 0) return null;

  const scrollByAmount = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(280, el.clientWidth * 0.75), behavior: "smooth" });
  };

  return (
    <section aria-label={title} className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <h3 className="font-display text-base sm:text-xl font-bold tracking-tight text-white">
          {title}
        </h3>
        <div className="hidden sm:flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => scrollByAmount(-1)}
            aria-label={`Scroll ${title} left`}
            className="rounded-lg border border-white/15 bg-black/50 p-1.5 text-white hover:bg-white/10 transition"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount(1)}
            aria-label={`Scroll ${title} right`}
            className="rounded-lg border border-white/15 bg-black/50 p-1.5 text-white hover:bg-white/10 transition"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollerRef}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") scrollByAmount(1);
          if (e.key === "ArrowLeft") scrollByAmount(-1);
        }}
        className="no-scrollbar flex gap-3 sm:gap-4 overflow-x-auto snap-x snap-mandatory pb-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 rounded-xl"
      >
        {items.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectTitle(item)}
            className="group relative snap-start shrink-0 w-[160px] sm:w-[210px] text-left rounded-xl border border-white/10 bg-[#120709]/85 overflow-hidden transition-transform duration-200 hover:-translate-y-1 hover:border-orange-400/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
          >
            {/* Poster */}
            <div
              className="relative h-[215px] sm:h-[260px] w-full flex flex-col justify-between p-3 overflow-hidden"
              style={{ background: item.posterGradient }}
            >
              {item.posterImage && (
                <img
                  src={item.posterImage}
                  alt={item.title}
                  className="absolute inset-0 h-full w-full object-cover object-top"
                />
              )}
              <div className="relative z-10 flex items-center justify-between">
                <span className="rounded-md bg-black/65 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  {item.type}
                </span>
                {item.isNew && (
                  <span className="rounded-md bg-orange-500 px-1.5 py-0.5 text-[10px] font-extrabold text-black">
                    NEW
                  </span>
                )}
              </div>

              {showTopRank && (
                <span className="top10-num self-end text-5xl sm:text-6xl font-black leading-none select-none">
                  {item.topRank ?? idx + 1}
                </span>
              )}

              {/* Desktop Hover Overlay */}
              <div className="hidden sm:flex absolute inset-0 items-center justify-center bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-orange-600 text-white shadow-lg">
                  <Play className="h-5 w-5 fill-current ml-0.5" />
                </span>
              </div>
            </div>

            {/* Continue Watching Progress Bar */}
            {showProgress && typeof item.progressPercent === "number" && (
              <div className="h-1 w-full bg-white/15">
                <div
                  className="h-full bg-gradient-to-r from-orange-500 to-amber-400"
                  style={{ width: `${item.progressPercent}%` }}
                />
              </div>
            )}

            {/* Metadata Panel */}
            <div className="p-2.5 space-y-1">
              <p className="text-xs sm:text-sm font-bold text-white truncate">
                {item.title}
              </p>
              <p className="text-[11px] text-[#d4b8ba] truncate">
                {item.durationOrCount}
              </p>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
