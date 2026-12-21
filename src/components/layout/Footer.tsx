import React from "react";

export function Footer() {
  return (
    <footer className="relative z-10 mt-12 border-t border-[var(--panel-border)] bg-[#090405]/85 backdrop-blur-md">
      <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#d4b8ba]">
        <div className="space-y-1">
          <p className="font-bold text-white">
            IP • Cinematic Streaming &amp; 3D Volcanic Engine
          </p>
          <p>
            All titles &amp; gradient posters are original mock placeholders. Owner must hold rights to all uploaded content.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <span className="opacity-75">Drafts (Lawyer Review Pending):</span>
          <span className="text-white/90">About</span>
          <span className="text-white/90">Contact</span>
          <span className="text-white/90">DMCA / Takedown</span>
          <span className="text-white/90">Privacy</span>
          <span className="text-white/90">Terms</span>
        </div>
      </div>
    </footer>
  );
}
