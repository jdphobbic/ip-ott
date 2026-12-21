"use client";

import React, { useEffect, useRef, useState } from "react";

interface CinematicVideoBackgroundProps {
  /** Disables video playback to conserve mobile data when Data Saver is active. */
  dataSaver?: boolean;
  /** Reduces motion or pauses background video when false. */
  effectsEnabled?: boolean;
}

/**
 * Primary full-bleed cinematic background video for Imaginophobbic.
 * Plays `/videos/imaginophobbic-background.mp4` muted & inline behind all UI,
 * with smooth loop crossfade, visibility-aware pausing, and static fallback.
 */
export const CinematicVideoBackground = React.memo(
  function CinematicVideoBackground({
    dataSaver = false,
    effectsEnabled = true,
  }: CinematicVideoBackgroundProps) {
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const [videoFailed, setVideoFailed] = useState(false);
    const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
    const [loopOpacity, setLoopOpacity] = useState(1);

    useEffect(() => {
      if (typeof window === "undefined") return;
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      setPrefersReducedMotion(mq.matches);
      const onChange = (e: MediaQueryListEvent) => {
        setPrefersReducedMotion(e.matches);
      };
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    }, []);

    const shouldPlayVideo = !videoFailed && !dataSaver && !prefersReducedMotion;

    // Pause video when tab is hidden or effects are paused; resume when visible
    useEffect(() => {
      const video = videoRef.current;
      if (!video || !shouldPlayVideo) return;

      const syncPlayback = () => {
        if (document.hidden || !effectsEnabled) {
          video.pause();
        } else {
          video.play().catch(() => {
            // Autoplay might be blocked on strict browsers; keep fallback ready
          });
        }
      };

      syncPlayback();
      document.addEventListener("visibilitychange", syncPlayback);
      return () => {
        document.removeEventListener("visibilitychange", syncPlayback);
      };
    }, [shouldPlayVideo, effectsEnabled]);

    // Smooth crossfade dip at the loop seam so restarts feel cinematic
    useEffect(() => {
      const video = videoRef.current;
      if (!video || !shouldPlayVideo) return;

      const onTimeUpdate = () => {
        const dur = video.duration;
        if (!dur || !Number.isFinite(dur) || dur < 2) return;
        const cur = video.currentTime;
        const fadeWindow = 0.65;
        if (dur - cur < fadeWindow) {
          const t = Math.max(0, (dur - cur) / fadeWindow);
          setLoopOpacity(0.25 + 0.75 * t);
        } else if (cur < fadeWindow) {
          const t = Math.min(1, cur / fadeWindow);
          setLoopOpacity(0.25 + 0.75 * t);
        } else if (loopOpacity !== 1) {
          setLoopOpacity(1);
        }
      };

      video.addEventListener("timeupdate", onTimeUpdate);
      return () => video.removeEventListener("timeupdate", onTimeUpdate);
    }, [shouldPlayVideo, loopOpacity]);

    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#080304]"
      >
        {/* Static volcanic fallback always underneath */}
        <div className="absolute inset-0 volcanic-haze-bg" />

        {shouldPlayVideo && (
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover transition-opacity duration-300"
            style={{ opacity: loopOpacity }}
            src="/videos/imaginophobbic-background.mp4"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onError={() => setVideoFailed(true)}
          />
        )}

        {/* Subtle dark cinematic overlay & edge vignettes for OTT text readability */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 90% 70% at 50% 42%, rgba(10, 4, 6, 0.28) 0%, rgba(10, 4, 6, 0.62) 72%, rgba(6, 2, 3, 0.84) 100%)",
          }}
        />
        <div
          className="absolute inset-x-0 top-0 h-28"
          style={{
            background:
              "linear-gradient(180deg, rgba(8, 3, 4, 0.72) 0%, transparent 100%)",
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-36"
          style={{
            background:
              "linear-gradient(0deg, rgba(7, 2, 3, 0.88) 0%, transparent 100%)",
          }}
        />
      </div>
    );
  }
);
