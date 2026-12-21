"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { SharedSimulationProps } from "./types";

interface BoltSegment3D {
  x1: number;
  y1: number;
  z1: number;
  x2: number;
  y2: number;
  z2: number;
}

function buildFractalBolt3D(
  x1: number,
  y1: number,
  z1: number,
  x2: number,
  y2: number,
  z2: number,
  displace: number,
  out: BoltSegment3D[],
  depth = 0
): void {
  if (displace < 0.08 || depth > 5) {
    out.push({ x1, y1, z1, x2, y2, z2 });
    return;
  }

  const mx = (x1 + x2) * 0.5 + (Math.random() - 0.5) * displace;
  const my = (y1 + y2) * 0.5 + (Math.random() - 0.5) * displace * 0.35;
  const mz = (z1 + z2) * 0.5 + (Math.random() - 0.5) * displace * 0.45;

  buildFractalBolt3D(x1, y1, z1, mx, my, mz, displace * 0.54, out, depth + 1);
  buildFractalBolt3D(mx, my, mz, x2, y2, z2, displace * 0.54, out, depth + 1);

  if (depth < 3 && Math.random() < 0.42) {
    const bx = mx + (Math.random() - 0.5) * displace * 1.45;
    const by = my - Math.abs(Math.random()) * displace * 1.1 - 0.25;
    const bz = mz + (Math.random() - 0.5) * displace * 0.6;
    buildFractalBolt3D(mx, my, mz, bx, by, bz, displace * 0.42, out, depth + 2);
  }
}

const MAX_SEGMENTS = 180;

/**
 * Real-time 3D thunder & lightning system (visual only, no audio):
 * - Procedural branching 3D electrical bolts
 * - Bright white-blue electrical core & outer volumetric glow
 * - Brief environmental light flashes illuminating both fire and water
 * - Listens to `imaginophobbic:lightning` custom event and triggers randomized strikes
 */
export const LightningSimulation: React.FC<SharedSimulationProps> = ({
  quality,
  moodTargetRef,
  lightningRef,
}) => {
  const lightRef = useRef<THREE.PointLight | null>(null);
  const coreMatRef = useRef<THREE.LineBasicMaterial | null>(null);
  const glowMatRef = useRef<THREE.LineBasicMaterial | null>(null);
  const skyFlashMatRef = useRef<THREE.MeshBasicMaterial | null>(null);

  const boltAlphaRef = useRef(0);
  const nextStrikeAtRef = useRef(2.5);

  const { boltGeo, positions } = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(MAX_SEGMENTS * 2 * 3);
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setDrawRange(0, 0);
    return { boltGeo: geo, positions: pos };
  }, []);

  useEffect(() => {
    return () => {
      boltGeo.dispose();
    };
  }, [boltGeo]);

  const triggerStrike = useMemo(() => {
    return (strong: boolean) => {
      const startX = (Math.random() - 0.5) * 8.5;
      const startY = 3.6;
      const startZ = -2.8 - Math.random() * 2.2;
      const endX = startX + (Math.random() - 0.5) * 3.4;
      const endY = -1.7 + Math.random() * 0.8;
      const endZ = startZ + (Math.random() - 0.5) * 1.2;

      const segments: BoltSegment3D[] = [];
      buildFractalBolt3D(
        startX,
        startY,
        startZ,
        endX,
        endY,
        endZ,
        strong ? 1.85 : 1.35,
        segments
      );

      const count = Math.min(segments.length, MAX_SEGMENTS);
      for (let i = 0; i < count; i++) {
        const s = segments[i];
        const idx = i * 6;
        positions[idx] = s.x1;
        positions[idx + 1] = s.y1;
        positions[idx + 2] = s.z1;
        positions[idx + 3] = s.x2;
        positions[idx + 4] = s.y2;
        positions[idx + 5] = s.z2;
      }

      const attr = boltGeo.getAttribute("position") as THREE.BufferAttribute;
      attr.needsUpdate = true;
      boltGeo.setDrawRange(0, count * 2);

      boltAlphaRef.current = strong ? 1.0 : 0.78;
      lightningRef.current.flash = strong ? 0.95 : 0.65;
      lightningRef.current.position.set(
        (startX + endX) * 0.5,
        1.2,
        (startZ + endZ) * 0.5
      );
    };
  }, [boltGeo, positions, lightningRef]);

  useEffect(() => {
    const onCustomLightning = () => {
      triggerStrike(true);
    };
    window.addEventListener("imaginophobbic:lightning", onCustomLightning);
    return () => {
      window.removeEventListener("imaginophobbic:lightning", onCustomLightning);
    };
  }, [triggerStrike]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const rate = moodTargetRef.current.lightningRate;

    if (rate > 0.05 && t >= nextStrikeAtRef.current) {
      const strong = Math.random() < 0.35;
      triggerStrike(strong);
      const baseWait = quality === "low" ? 11 : 6.5;
      nextStrikeAtRef.current = t + (baseWait + Math.random() * 8) / Math.max(0.35, rate);
    }

    // Decay bolt alpha & environmental flash
    if (boltAlphaRef.current > 0.001) {
      boltAlphaRef.current = Math.max(0, boltAlphaRef.current - delta * 3.8);
    } else {
      boltAlphaRef.current = 0;
      boltGeo.setDrawRange(0, 0);
    }

    if (lightningRef.current.flash > 0.001) {
      lightningRef.current.flash = Math.max(0, lightningRef.current.flash - delta * 4.4);
    } else {
      lightningRef.current.flash = 0;
    }

    const flash = lightningRef.current.flash;
    const alpha = boltAlphaRef.current;

    if (coreMatRef.current) {
      coreMatRef.current.opacity = alpha;
    }
    if (glowMatRef.current) {
      glowMatRef.current.opacity = alpha * 0.42;
    }
    if (skyFlashMatRef.current) {
      skyFlashMatRef.current.opacity = flash * 0.16;
    }
    if (lightRef.current) {
      lightRef.current.position.copy(lightningRef.current.position);
      lightRef.current.intensity = flash * 9.5;
    }
  });

  return (
    <group>
      {/* Dynamic white-blue environmental flash light */}
      <pointLight
        ref={lightRef}
        color="#bae6fd"
        intensity={0}
        distance={22}
        decay={1.6}
      />

      {/* Subtle volumetric sky flash */}
      <mesh position={[0, 1.2, -5.5]}>
        <planeGeometry args={[24, 14]} />
        <meshBasicMaterial
          ref={skyFlashMatRef}
          color="#e0f2fe"
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Outer electrical glow */}
      <lineSegments geometry={boltGeo} frustumCulled={false}>
        <lineBasicMaterial
          ref={glowMatRef}
          color="#38bdf8"
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>

      {/* Bright white-blue core bolt */}
      <lineSegments geometry={boltGeo} frustumCulled={false} position={[0, 0, 0.04]}>
        <lineBasicMaterial
          ref={coreMatRef}
          color="#f0f9ff"
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>
    </group>
  );
};
