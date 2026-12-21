"use client";

import React, { useEffect, useRef, useState } from "react";
import type { SectionMood } from "@/types/ott";

interface VolcanicCanvasProps {
  mood: SectionMood;
  effectsEnabled: boolean;
  onFpsUpdate?: (fps: number, quality: "high" | "medium" | "low") => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  kind: "core" | "flame" | "spark" | "smoke" | "steam" | "droplet";
  seed: number;
}

interface BoltSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
}

interface LightningBolt {
  segments: BoltSegment[];
  alpha: number;
  flash: number;
}

type Vec4 = [number, number, number, number];

// 16 vertices of a 4D Tesseract (Hypercube)
const TESSERACT_VERTS: Vec4[] = [];
for (let i = 0; i < 16; i++) {
  TESSERACT_VERTS.push([
    i & 1 ? 1 : -1,
    i & 2 ? 1 : -1,
    i & 4 ? 1 : -1,
    i & 8 ? 1 : -1,
  ]);
}

// 32 edges connecting vertices that differ by 1 bit
const TESSERACT_EDGES: [number, number][] = [];
for (let i = 0; i < 16; i++) {
  for (let bit = 0; bit < 4; bit++) {
    const j = i ^ (1 << bit);
    if (i < j) TESSERACT_EDGES.push([i, j]);
  }
}

function rotateAndProject4D(
  v: Vec4,
  axw: number,
  ayw: number,
  azw: number,
  axy: number,
  cx: number,
  cy: number,
  scale: number
): { x: number; y: number; wDepth: number } {
  let [x, y, z, w] = v;

  // XY rotation
  const cxy = Math.cos(axy);
  const sxy = Math.sin(axy);
  [x, y] = [x * cxy - y * sxy, x * sxy + y * cxy];

  // XW 4D rotation
  const cxw = Math.cos(axw);
  const sxw = Math.sin(axw);
  [x, w] = [x * cxw - w * sxw, x * sxw + w * cxw];

  // YW 4D rotation
  const cyw = Math.cos(ayw);
  const syw = Math.sin(ayw);
  [y, w] = [y * cyw - w * syw, y * syw + w * cyw];

  // ZW 4D rotation (ana / kata dimensional travel)
  const czw = Math.cos(azw);
  const szw = Math.sin(azw);
  [z, w] = [z * czw - w * szw, z * szw + w * czw];

  // Stereographic 4D -> 3D projection
  const dist4 = 2.65;
  const wFactor = dist4 / (dist4 - w);
  const x3 = x * wFactor;
  const y3 = y * wFactor;
  const z3 = z * wFactor;

  // Perspective 3D -> 2D projection
  const dist3 = 3.8;
  const zFactor = dist3 / (dist3 - z3);

  return {
    x: cx + x3 * zFactor * scale,
    y: cy + y3 * zFactor * scale,
    wDepth: w,
  };
}

/** Pre-render radial sprites once at startup so we NEVER create gradients per particle per frame. */
function createSprite(
  size: number,
  stops: [number, string][]
): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d");
  if (!g) return c;
  const half = size / 2;
  const grad = g.createRadialGradient(half, half, 0, half, half, half);
  for (const [offset, color] of stops) {
    grad.addColorStop(offset, color);
  }
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return c;
}

function buildFractalBolt(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  displace: number,
  width: number,
  out: BoltSegment[],
  depth = 0
): void {
  if (displace < 4 || depth > 5) {
    out.push({ x1, y1, x2, y2, width });
    return;
  }
  const midX = (x1 + x2) / 2 + (Math.random() - 0.5) * displace;
  const midY = (y1 + y2) / 2 + (Math.random() - 0.5) * displace * 0.45;
  buildFractalBolt(x1, y1, midX, midY, displace * 0.52, width, out, depth + 1);
  buildFractalBolt(midX, midY, x2, y2, displace * 0.52, width, out, depth + 1);

  if (depth < 3 && Math.random() < 0.38) {
    const branchX = midX + (Math.random() - 0.5) * displace * 1.4;
    const branchY = midY + Math.random() * displace * 1.2 + 25;
    buildFractalBolt(
      midX,
      midY,
      branchX,
      branchY,
      displace * 0.45,
      Math.max(0.7, width * 0.55),
      out,
      depth + 2
    );
  }
}

export function VolcanicCanvas({
  mood,
  effectsEnabled,
  onFpsUpdate,
}: VolcanicCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const moodRef = useRef<SectionMood>(mood);
  const [fallbackMode, setFallbackMode] = useState(false);
  const [shakeActive, setShakeActive] = useState(false);

  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  useEffect(() => {
    if (!effectsEnabled) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    let rafId = 0;
    let isHidden = document.hidden;

    try {
      const ctx = canvas.getContext("2d", { alpha: true });
      if (!ctx) {
        setFallbackMode(true);
        return;
      }

      const isMobile =
        window.innerWidth < 768 ||
        window.matchMedia("(pointer: coarse)").matches;

      // Mobile performance rule: ~300 particles, DPR 1
      let quality: "high" | "medium" | "low" = isMobile ? "low" : "high";
      const dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.75);

      let width = window.innerWidth;
      let height = window.innerHeight;

      const resize = () => {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();
      window.addEventListener("resize", resize);

      // Pre-rendered sprites (created once)
      const coreSprite = createSprite(64, [
        [0, "rgba(255, 255, 245, 1)"],
        [0.25, "rgba(255, 224, 130, 0.9)"],
        [0.6, "rgba(255, 115, 29, 0.4)"],
        [1, "rgba(255, 50, 0, 0)"],
      ]);
      const flameSprite = createSprite(64, [
        [0, "rgba(255, 200, 90, 0.85)"],
        [0.35, "rgba(255, 90, 20, 0.6)"],
        [0.7, "rgba(180, 22, 12, 0.22)"],
        [1, "rgba(60, 5, 5, 0)"],
      ]);
      const sparkSprite = createSprite(32, [
        [0, "rgba(255, 245, 200, 1)"],
        [0.4, "rgba(255, 150, 40, 0.85)"],
        [1, "rgba(255, 60, 0, 0)"],
      ]);
      const smokeSprite = createSprite(96, [
        [0, "rgba(24, 12, 14, 0.28)"],
        [0.5, "rgba(18, 8, 10, 0.14)"],
        [1, "rgba(10, 4, 6, 0)"],
      ]);
      const steamSprite = createSprite(96, [
        [0, "rgba(220, 240, 255, 0.18)"],
        [0.55, "rgba(148, 210, 235, 0.08)"],
        [1, "rgba(56, 189, 248, 0)"],
      ]);
      const dropletSprite = createSprite(32, [
        [0, "rgba(165, 243, 252, 0.9)"],
        [0.5, "rgba(34, 211, 238, 0.45)"],
        [1, "rgba(14, 116, 144, 0)"],
      ]);

      const maxPool = isMobile ? 300 : 1400;
      const particles: Particle[] = [];

      const spawnParticle = (p?: Particle): Particle => {
        const currentMood = moodRef.current;
        const r = Math.random();
        let kind: Particle["kind"] = "flame";

        if (currentMood === "podcast") {
          kind = r < 0.42 ? "droplet" : r < 0.72 ? "steam" : "spark";
        } else if (currentMood === "news") {
          kind = r < 0.5 ? "steam" : "spark";
        } else {
          if (r < 0.18) kind = "core";
          else if (r < 0.62) kind = "flame";
          else if (r < 0.82) kind = "spark";
          else if (r < 0.92) kind = "smoke";
          else kind = "steam";
        }

        const item: Particle = p || {
          x: 0,
          y: 0,
          vx: 0,
          vy: 0,
          size: 12,
          life: 0,
          maxLife: 1,
          kind,
          seed: Math.random() * 100,
        };

        item.kind = kind;
        item.x = Math.random() * width;
        item.y =
          kind === "droplet"
            ? height - Math.random() * (height * 0.25)
            : height - Math.random() * 34;
        item.life = 0;

        if (kind === "core") {
          item.vx = (Math.random() - 0.5) * 0.6;
          item.vy = -(1.4 + Math.random() * 2.1);
          item.size = 18 + Math.random() * 22;
          item.maxLife = 0.45 + Math.random() * 0.45;
        } else if (kind === "flame") {
          item.vx = (Math.random() - 0.5) * 0.9;
          item.vy = -(1.2 + Math.random() * 2.6);
          item.size = 24 + Math.random() * 34;
          item.maxLife = 0.7 + Math.random() * 0.9;
        } else if (kind === "spark") {
          item.vx = (Math.random() - 0.5) * 2.4;
          item.vy = -(2.2 + Math.random() * 3.8);
          item.size = 6 + Math.random() * 9;
          item.maxLife = 0.8 + Math.random() * 1.1;
        } else if (kind === "smoke") {
          item.vx = (Math.random() - 0.5) * 0.7;
          item.vy = -(0.8 + Math.random() * 1.3);
          item.size = 48 + Math.random() * 54;
          item.maxLife = 1.4 + Math.random() * 1.4;
        } else if (kind === "steam") {
          item.vx = (Math.random() - 0.5) * 0.9;
          item.vy = -(0.6 + Math.random() * 1.1);
          item.size = 42 + Math.random() * 44;
          item.maxLife = 1.2 + Math.random() * 1.1;
        } else {
          // droplet
          item.vx = (Math.random() - 0.5) * 1.2;
          item.vy = -(1.4 + Math.random() * 2.2);
          item.size = 8 + Math.random() * 10;
          item.maxLife = 0.7 + Math.random() * 0.8;
        }

        return item;
      };

      for (let i = 0; i < maxPool; i++) {
        const p = spawnParticle();
        p.life = Math.random() * p.maxLife;
        p.y -= p.life * 140;
        particles.push(p);
      }

      let activeBolt: LightningBolt | null = null;
      let nextBoltAt = performance.now() + 5500 + Math.random() * 7000;

      const triggerLightning = (big = false) => {
        const startX = width * (0.15 + Math.random() * 0.7);
        const endX = startX + (Math.random() - 0.5) * 240;
        const endY = height * (0.45 + Math.random() * 0.35);
        const segs: BoltSegment[] = [];
        buildFractalBolt(startX, 0, endX, endY, 130, big ? 3.2 : 2.1, segs);
        activeBolt = {
          segments: segs,
          alpha: 1,
          flash: big ? 0.42 : 0.24,
        };
        if (big) {
          setShakeActive(true);
          window.setTimeout(() => setShakeActive(false), 280);
        }
      };

      const onCustomLightning = () => triggerLightning(true);
      window.addEventListener("imaginophobbic:lightning", onCustomLightning);

      // 4D Tesseract interactive state (XW, YW via pointer; ZW ana/kata via scroll)
      let targetXW = 0;
      let targetYW = 0;
      let targetZW = 0;
      let curXW = 0;
      let curYW = 0;
      let curZW = 0;

      const onPointerMove = (e: PointerEvent) => {
        targetXW = ((e.clientX / Math.max(1, width)) - 0.5) * 1.6;
        targetYW = ((e.clientY / Math.max(1, height)) - 0.5) * 1.6;
      };
      const onScroll = () => {
        targetZW = (window.scrollY || 0) * 0.0045;
      };
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });

      const onVisibility = () => {
        isHidden = document.hidden;
      };
      document.addEventListener("visibilitychange", onVisibility);

      let lastTime = performance.now();
      let fpsFrames = 0;
      let fpsTimer = performance.now();

      const render = (now: number) => {
        rafId = requestAnimationFrame(render);
        if (isHidden) {
          lastTime = now;
          return;
        }

        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        // Adaptive quality loop: step down if FPS drops below 40
        fpsFrames++;
        if (now - fpsTimer >= 1000) {
          const fps = Math.round((fpsFrames * 1000) / (now - fpsTimer));
          if (fps < 40 && quality === "high") quality = "medium";
          else if (fps < 36 && quality === "medium") quality = "low";
          onFpsUpdate?.(fps, quality);
          fpsFrames = 0;
          fpsTimer = now;
        }

        ctx.clearRect(0, 0, width, height);

        const currentMood = moodRef.current;
        const targetCount =
          currentMood === "news"
            ? Math.floor(maxPool * 0.22)
            : quality === "high"
            ? maxPool
            : quality === "medium"
            ? Math.floor(maxPool * 0.6)
            : Math.min(300, maxPool);

        // 1. Layered Water Waves & Caustic Light (stronger in podcast/home)
        const waterAlpha =
          currentMood === "podcast" ? 0.36 : currentMood === "news" ? 0.12 : 0.22;
        const waveCount = quality === "low" ? 2 : 3;
        for (let w = 0; w < waveCount; w++) {
          ctx.beginPath();
          const baseY = height - 48 - w * 22;
          ctx.moveTo(0, height);
          for (let x = 0; x <= width; x += 28) {
            const waveY =
              baseY +
              Math.sin(x * 0.008 + now * 0.0016 * (w + 1) + w) * (10 + w * 4) +
              Math.cos(x * 0.015 - now * 0.0011) * 5;
            ctx.lineTo(x, waveY);
          }
          ctx.lineTo(width, height);
          ctx.closePath();
          ctx.fillStyle =
            w === 0
              ? `rgba(14, 116, 144, ${waterAlpha})`
              : `rgba(34, 211, 238, ${waterAlpha * 0.45})`;
          ctx.fill();
        }

        // 2. Glowing Lava Strip along bottom
        const lavaPulse = 0.65 + Math.sin(now * 0.004) * 0.2;
        const lavaOpacity =
          currentMood === "podcast"
            ? 0.25
            : currentMood === "news"
            ? 0.12
            : 0.72 * lavaPulse;
        ctx.fillStyle = `rgba(255, 88, 22, ${lavaOpacity})`;
        ctx.fillRect(0, height - 6, width, 6);
        ctx.fillStyle = `rgba(255, 210, 120, ${lavaOpacity * 0.65})`;
        ctx.fillRect(0, height - 2, width, 2);

        // 3. Particles (additive blending for fire & sparks)
        for (let i = 0; i < targetCount; i++) {
          const p = particles[i];
          p.life += dt;
          if (p.life >= p.maxLife || p.y < -60) {
            spawnParticle(p);
          }

          // Layered-noise turbulence
          const turb =
            Math.sin(p.y * 0.025 + now * 0.003 + p.seed) * 0.6 +
            Math.cos(p.x * 0.02 + now * 0.002) * 0.35;
          p.x += (p.vx + turb) * dt * 60;
          p.y += p.vy * dt * 60;

          if (p.kind === "droplet") {
            p.vy += 0.06; // gravity for water droplets
          }

          const progress = p.life / p.maxLife;
          const fade = Math.sin(Math.min(1, progress) * Math.PI);
          // Taper flames as they rise
          const scale =
            p.kind === "flame" || p.kind === "core"
              ? Math.max(0.25, 1 - progress * 0.72)
              : 1;
          const drawSize = p.size * scale;

          ctx.globalAlpha = Math.max(0, Math.min(1, fade * 0.9));

          if (p.kind === "smoke" || p.kind === "steam") {
            ctx.globalCompositeOperation = "source-over";
            ctx.drawImage(
              p.kind === "smoke" ? smokeSprite : steamSprite,
              p.x - drawSize / 2,
              p.y - drawSize / 2,
              drawSize,
              drawSize
            );
          } else {
            ctx.globalCompositeOperation = "lighter";
            const sprite =
              p.kind === "core"
                ? coreSprite
                : p.kind === "flame"
                ? flameSprite
                : p.kind === "droplet"
                ? dropletSprite
                : sparkSprite;
            ctx.drawImage(
              sprite,
              p.x - drawSize / 2,
              p.y - drawSize / 2,
              drawSize,
              drawSize
            );
          }
        }

        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;

        // 3b. 4D Tesseract Stereographic Projection (XW, YW, ZW interactive)
        curXW += (targetXW - curXW) * 0.06;
        curYW += (targetYW - curYW) * 0.06;
        curZW += (targetZW - curZW) * 0.08;

        const tSec = now * 0.00055;
        const tScale = Math.min(width, height) * (isMobile ? 0.19 : 0.16);
        const tCx = width * 0.5;
        const tCy = height * 0.42;
        const surge = activeBolt ? 1 + activeBolt.alpha * 0.9 : 1;

        const projected = TESSERACT_VERTS.map((v) =>
          rotateAndProject4D(
            v,
            tSec * 0.9 + curXW,
            tSec * 0.65 + curYW,
            tSec * 0.45 + curZW,
            tSec * 0.25,
            tCx,
            tCy,
            tScale
          )
        );

        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (const [a, b] of TESSERACT_EDGES) {
          const p1 = projected[a];
          const p2 = projected[b];
          const avgW = (p1.wDepth + p2.wDepth) * 0.5;
          const depthAlpha = Math.max(0.08, Math.min(0.48, (0.24 + avgW * 0.11) * surge));
          ctx.strokeStyle =
            currentMood === "podcast"
              ? `rgba(34, 211, 238, ${depthAlpha})`
              : currentMood === "news"
              ? `rgba(148, 163, 184, ${depthAlpha * 0.7})`
              : `rgba(255, 110, 48, ${depthAlpha})`;
          ctx.lineWidth = Math.max(0.8, (1.4 + avgW * 0.55) * surge);
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
        // Subtle glowing 4D vertices
        for (const p of projected) {
          const vAlpha = Math.max(0.15, Math.min(0.75, (0.35 + p.wDepth * 0.15) * surge));
          ctx.fillStyle =
            currentMood === "podcast"
              ? `rgba(165, 243, 252, ${vAlpha})`
              : `rgba(255, 210, 140, ${vAlpha})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(1.5, 2.5 + p.wDepth * 0.8), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // 4. Random subtle lightning (visual only, no thunder audio)
        if (currentMood !== "news" && now >= nextBoltAt) {
          triggerLightning(false);
          nextBoltAt = now + 7000 + Math.random() * 9000;
        }

        if (activeBolt) {
          // Screen flash + cloud illumination afterglow
          if (activeBolt.flash > 0.01) {
            ctx.fillStyle = `rgba(255, 215, 230, ${activeBolt.flash})`;
            ctx.fillRect(0, 0, width, height);
            activeBolt.flash *= 0.84;
          }

          ctx.save();
          ctx.globalCompositeOperation = "lighter";
          ctx.lineCap = "round";
          for (const seg of activeBolt.segments) {
            ctx.strokeStyle = `rgba(255, 190, 220, ${activeBolt.alpha * 0.55})`;
            ctx.lineWidth = seg.width * 3.2;
            ctx.beginPath();
            ctx.moveTo(seg.x1, seg.y1);
            ctx.lineTo(seg.x2, seg.y2);
            ctx.stroke();

            ctx.strokeStyle = `rgba(255, 250, 255, ${activeBolt.alpha})`;
            ctx.lineWidth = seg.width;
            ctx.beginPath();
            ctx.moveTo(seg.x1, seg.y1);
            ctx.lineTo(seg.x2, seg.y2);
            ctx.stroke();
          }
          ctx.restore();

          activeBolt.alpha -= dt * 3.2;
          if (activeBolt.alpha <= 0) {
            activeBolt = null;
          }
        }
      };

      rafId = requestAnimationFrame(render);

      return () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener("resize", resize);
        window.removeEventListener("imaginophobbic:lightning", onCustomLightning);
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("scroll", onScroll);
        document.removeEventListener("visibilitychange", onVisibility);
      };
    } catch {
      setFallbackMode(true);
    }
  }, [effectsEnabled, onFpsUpdate]);

  if (!effectsEnabled || fallbackMode) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 volcanic-haze-bg"
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 ${
        shakeActive ? "animate-lightning-shake" : ""
      }`}
    />
  );
}
