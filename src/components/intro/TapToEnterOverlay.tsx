"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Eye, EyeOff, Lock, ShieldAlert, Volume2, VolumeX } from "lucide-react";
import { audioEngine } from "@/lib/audioEngine";
import { DICTIONARY } from "@/lib/i18n";
import type { UiLang } from "@/types/ott";

interface TapToEnterOverlayProps {
  visible: boolean;
  lang: UiLang;
  onEnter: (muted: boolean) => void;
}

const ACCESS_PASSWORD = "tokyu ghoul";

export function TapToEnterOverlay({
  visible,
  lang,
  onEnter,
}: TapToEnterOverlayProps) {
  const t = DICTIONARY[lang];
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mutedEntry, setMutedEntry] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.trim().toLowerCase() !== ACCESS_PASSWORD) {
      setError("Incorrect password. Access denied.");
      return;
    }

    setError("");
    if (mutedEntry) {
      audioEngine.setMuted(true);
    } else {
      audioEngine.setMuted(false);
      audioEngine.playPowerUpIntro();
    }
    window.dispatchEvent(new CustomEvent("imaginophobbic:lightning"));
    onEnter(mutedEntry);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#070203]/92 backdrop-blur-xl px-6 text-center"
          role="dialog"
          aria-modal="true"
          aria-label="IP Private Access"
        >
          {/* Ambient radial glow behind the grand login card */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-[440px] w-[440px] rounded-full bg-gradient-to-tr from-red-700/25 via-orange-500/20 to-cyan-500/15 blur-3xl"
          />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="relative max-w-md w-full rounded-3xl border border-orange-500/35 bg-gradient-to-b from-[#16070a]/95 to-[#0b0406]/95 p-8 sm:p-10 shadow-[0_0_90px_rgba(255,90,31,0.3)]"
          >
            {/* Favicon Emblem Only (no 3D cube) */}
            <div className="mx-auto mb-5 h-24 w-24 overflow-hidden rounded-2xl border border-orange-400/75 shadow-[0_0_36px_rgba(255,90,31,0.55)]">
              <img
                src="/favicon.jpg"
                alt="IP"
                className="h-full w-full object-cover"
              />
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-[0.18em] text-white">
              IP
            </h1>
            <p className="mt-2 text-xs font-mono uppercase tracking-[0.24em] text-orange-300/85">
              Private Cinematic Vault
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-4 text-left">
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-orange-300/75" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder="Enter password to unlock"
                  autoFocus
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-white/15 bg-black/55 py-3.5 pl-10 pr-11 text-sm text-white placeholder:text-[#9f8285] focus:border-orange-400/80 focus:outline-none focus:ring-2 focus:ring-orange-500/30 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#b99ca0] hover:text-white transition"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>

              {error && (
                <p className="flex items-center gap-1.5 text-xs font-medium text-red-400">
                  <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                  <span>{error}</span>
                </p>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-orange-600 via-red-600 to-orange-500 px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-white shadow-[0_0_28px_rgba(255,90,31,0.5)] hover:brightness-110 active:scale-[0.98] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
              >
                <span>Enter IP</span>
                {mutedEntry ? (
                  <VolumeX className="h-4 w-4 opacity-85" />
                ) : (
                  <Volume2 className="h-4 w-4 opacity-85" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setMutedEntry((v) => !v)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-[#d4b8ba] hover:bg-white/10 hover:text-white transition"
              >
                {mutedEntry ? (
                  <>
                    <VolumeX className="h-3.5 w-3.5" />
                    <span>{t.intro.enterMuted} (On)</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Audio Enabled</span>
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
