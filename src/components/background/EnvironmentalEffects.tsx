"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { SectionMood } from "@/types/ott";
import { FireSimulation } from "./FireSimulation";
import { WaterSimulation } from "./WaterSimulation";
import { LightningSimulation } from "./LightningSimulation";
import type { LightningState, MoodTarget, QualityTier } from "./types";

interface EnvironmentalEffectsProps {
  mood: SectionMood;
  quality: QualityTier;
  isMobile: boolean;
  paused: boolean;
  onWebGLFail?: () => void;
  onFpsSample?: (fps: number) => void;
}

const MOOD_PRESETS: Record<SectionMood, MoodTarget> = {
  all: {
    fireIntensity: 1.0,
    waterIntensity: 1.0,
    lightningRate: 1.0,
    tintR: 1.0,
    tintG: 0.45,
    tintB: 0.25,
  },
  anime: {
    fireIntensity: 1.2,
    waterIntensity: 0.9,
    lightningRate: 1.25,
    tintR: 1.0,
    tintG: 0.38,
    tintB: 0.18,
  },
  manga: {
    fireIntensity: 1.05,
    waterIntensity: 0.85,
    lightningRate: 0.9,
    tintR: 0.95,
    tintG: 0.32,
    tintB: 0.22,
  },
  podcast: {
    fireIntensity: 0.65,
    waterIntensity: 1.25,
    lightningRate: 0.6,
    tintR: 0.2,
    tintG: 0.82,
    tintB: 0.95,
  },
  news: {
    fireIntensity: 0.45,
    waterIntensity: 0.75,
    lightningRate: 0.0,
    tintR: 0.6,
    tintG: 0.68,
    tintB: 0.78,
  },
};

function hasWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

class WebGLErrorBoundary extends React.Component<
  { onError: () => void; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { onError: () => void; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(): void {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

interface SceneRigProps {
  mood: SectionMood;
  quality: QualityTier;
  isMobile: boolean;
  onFpsSample?: (fps: number) => void;
}

const SceneRig: React.FC<SceneRigProps> = ({
  mood,
  quality,
  isMobile,
  onFpsSample,
}) => {
  const { camera } = useThree();
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollIntensityRef = useRef(0.2);
  const moodTargetRef = useRef<MoodTarget>({ ...MOOD_PRESETS.all });
  const lightningRef = useRef<LightningState>({
    flash: 0,
    position: new THREE.Vector3(0, 2, -3),
  });

  const frameCountRef = useRef(0);
  const lastSampleTimeRef = useRef(performance.now());

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      pointerRef.current.x = nx;
      pointerRef.current.y = ny;
    };

    const onScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      scrollIntensityRef.current = Math.min(1, window.scrollY / maxScroll);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useFrame((_, delta) => {
    // Smoothly interpolate mood parameters
    const target = MOOD_PRESETS[mood];
    const cur = moodTargetRef.current;
    const lerpSpeed = Math.min(1, delta * 2.5);
    cur.fireIntensity += (target.fireIntensity - cur.fireIntensity) * lerpSpeed;
    cur.waterIntensity += (target.waterIntensity - cur.waterIntensity) * lerpSpeed;
    cur.lightningRate += (target.lightningRate - cur.lightningRate) * lerpSpeed;

    // Subtle 3D camera parallax from mouse movement
    const targetCamX = pointerRef.current.x * (isMobile ? 0.14 : 0.38);
    const targetCamY = 0.25 - pointerRef.current.y * (isMobile ? 0.08 : 0.22);
    camera.position.x += (targetCamX - camera.position.x) * Math.min(1, delta * 3.5);
    camera.position.y += (targetCamY - camera.position.y) * Math.min(1, delta * 3.5);
    camera.lookAt(0, -0.35, -3.0);

    // FPS sampling every ~1 second
    frameCountRef.current += 1;
    const now = performance.now();
    const elapsed = now - lastSampleTimeRef.current;
    if (elapsed >= 1000) {
      const fps = Math.round((frameCountRef.current * 1000) / elapsed);
      frameCountRef.current = 0;
      lastSampleTimeRef.current = now;
      onFpsSample?.(fps);
    }
  });

  return (
    <>
      <ambientLight intensity={0.22} color="#3b1d28" />
      <FireSimulation
        quality={quality}
        isMobile={isMobile}
        scrollIntensityRef={scrollIntensityRef}
        moodTargetRef={moodTargetRef}
        lightningRef={lightningRef}
      />
      <WaterSimulation
        quality={quality}
        isMobile={isMobile}
        scrollIntensityRef={scrollIntensityRef}
        moodTargetRef={moodTargetRef}
        lightningRef={lightningRef}
      />
      <LightningSimulation
        quality={quality}
        isMobile={isMobile}
        scrollIntensityRef={scrollIntensityRef}
        moodTargetRef={moodTargetRef}
        lightningRef={lightningRef}
      />
    </>
  );
};

/**
 * Real-time Three.js / React Three Fiber 3D environment combining
 * Fire, Water, and Lightning in layered depth over the background video.
 */
export const EnvironmentalEffects: React.FC<EnvironmentalEffectsProps> = ({
  mood,
  quality,
  isMobile,
  paused,
  onWebGLFail,
  onFpsSample,
}) => {
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    const supported = hasWebGLSupport();
    if (!supported) {
      onWebGLFail?.();
    }
    setWebglReady(supported);
  }, [onWebGLFail]);

  const dpr = useMemo<[number, number]>(() => {
    if (quality === "low" || isMobile) return [1, 1];
    if (quality === "medium") return [1, 1.25];
    return [1, 1.5];
  }, [quality, isMobile]);

  if (!webglReady) {
    return null;
  }

  return (
    <WebGLErrorBoundary onError={() => onWebGLFail?.()}>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1]"
      >
        <Canvas
          dpr={dpr}
          frameloop={paused ? "never" : "always"}
          camera={{ position: [0, 0.25, 3.2], fov: 50, near: 0.1, far: 30 }}
          gl={{
            alpha: true,
            antialias: quality === "high" && !isMobile,
            powerPreference: "high-performance",
            depth: true,
          }}
          style={{ pointerEvents: "none", background: "transparent" }}
        >
          <SceneRig
            mood={mood}
            quality={quality}
            isMobile={isMobile}
            onFpsSample={onFpsSample}
          />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
};
