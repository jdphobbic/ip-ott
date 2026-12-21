"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import type { SectionMood } from "@/types/ott";
import { CinematicVideoBackground } from "./CinematicVideoBackground";
import { EnvironmentalEffects } from "./EnvironmentalEffects";
import type { QualityTier } from "./types";

interface EffectsControllerProps {
  mood: SectionMood;
  effectsEnabled: boolean;
  dataSaver?: boolean;
  onFpsUpdate?: (fps: number, quality: QualityTier) => void;
}

/**
 * Top-level background engine controller for Imaginophobbic.
 * Coordinates the primary HTML5 background video, real-time 3D WebGL effects,
 * adaptive FPS quality scaling, mobile/data-saver optimizations,
 * `prefers-reduced-motion`, and tab visibility pausing.
 */
export const EffectsController: React.FC<EffectsControllerProps> = ({
  mood,
  effectsEnabled,
  dataSaver = false,
  onFpsUpdate,
}) => {
  const [isMobile, setIsMobile] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [quality, setQuality] = useState<QualityTier>("high");

  const lowFpsStreakRef = useRef(0);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const updateMobile = () => {
      const mobile =
        window.innerWidth < 768 ||
        window.matchMedia("(pointer: coarse)").matches;
      setIsMobile(mobile);
      if (mobile) {
        setQuality((prev) => (prev === "high" ? "medium" : prev));
      }
    };

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(motionQuery.matches);
    const onMotionChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    const onVisibility = () => {
      setTabHidden(document.hidden);
    };

    updateMobile();
    onVisibility();

    window.addEventListener("resize", updateMobile);
    motionQuery.addEventListener("change", onMotionChange);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.removeEventListener("resize", updateMobile);
      motionQuery.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const handleFpsSample = useCallback(
    (fps: number) => {
      let nextQuality = quality;
      if (fps < 28) {
        lowFpsStreakRef.current += 1;
        if (lowFpsStreakRef.current >= 2) {
          if (quality === "high") nextQuality = "medium";
          else if (quality === "medium") nextQuality = "low";
          lowFpsStreakRef.current = 0;
          if (nextQuality !== quality) {
            setQuality(nextQuality);
          }
        }
      } else {
        lowFpsStreakRef.current = 0;
      }
      onFpsUpdate?.(fps, nextQuality);
    },
    [quality, onFpsUpdate]
  );

  const shouldRender3D =
    effectsEnabled && !dataSaver && !prefersReducedMotion && !webglFailed;

  return (
    <>
      <CinematicVideoBackground
        dataSaver={dataSaver}
        effectsEnabled={effectsEnabled}
      />

      {shouldRender3D && (
        <EnvironmentalEffects
          mood={mood}
          quality={quality}
          isMobile={isMobile}
          paused={tabHidden}
          onWebGLFail={() => setWebglFailed(true)}
          onFpsSample={handleFpsSample}
        />
      )}
    </>
  );
};
