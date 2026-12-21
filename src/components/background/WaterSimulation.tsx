"use client";

import React, { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { SharedSimulationProps } from "./types";

const WATER_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying float vWaveHeight;
  varying vec3 vNormalDir;
  varying vec3 vWorldPos;

  uniform float uTime;
  uniform float uWaterIntensity;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Layered Gerstner-inspired ocean swells
    float w1 = sin(pos.x * 1.15 + uTime * 1.35) * cos(pos.y * 0.75 + uTime * 0.85) * 0.14;
    float w2 = sin(pos.x * 2.4 - uTime * 1.9 + pos.y * 1.2) * 0.065;
    float w3 = cos(pos.x * 4.2 + pos.y * 3.1 - uTime * 2.4) * 0.025;

    float disp = (w1 + w2 + w3) * uWaterIntensity;
    pos.z += disp;
    vWaveHeight = disp;

    // Analytical surface normal approximation for crisp specular highlights
    float dx = cos(pos.x * 1.15 + uTime * 1.35) * 1.15 * 0.14
             + cos(pos.x * 2.4 - uTime * 1.9 + pos.y * 1.2) * 2.4 * 0.065;
    float dy = -sin(pos.y * 0.75 + uTime * 0.85) * 0.75 * 0.14
             + cos(pos.x * 2.4 - uTime * 1.9 + pos.y * 1.2) * 1.2 * 0.065;

    vNormalDir = normalize(vec3(-dx * uWaterIntensity, -dy * uWaterIntensity, 1.0));

    vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const WATER_FRAGMENT_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying float vWaveHeight;
  varying vec3 vNormalDir;
  varying vec3 vWorldPos;

  uniform float uTime;
  uniform float uWaterIntensity;
  uniform float uFireIntensity;
  uniform float uLightningFlash;
  uniform vec3 uLightningPos;

  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    vec3 normal = normalize(vNormalDir);

    // Fresnel term for realistic ocean depth & surface reflection
    float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 3.0);

    vec3 deepOcean = vec3(0.015, 0.09, 0.22);
    vec3 cyanCrest = vec3(0.08, 0.62, 0.84);
    vec3 foamTint = vec3(0.55, 0.92, 1.0);

    float crestFactor = smoothstep(-0.08, 0.18, vWaveHeight);
    vec3 baseColor = mix(deepOcean, cyanCrest, crestFactor * 0.75 + fresnel * 0.35);

    // Volcanic fire reflection on the water surface (fire-water interaction)
    vec3 fireLightPos = vec3(-2.8, -1.2, -2.0);
    vec3 fireDir = normalize(fireLightPos - vWorldPos);
    vec3 fireHalf = normalize(fireDir + viewDir);
    float fireSpec = pow(max(dot(normal, fireHalf), 0.0), 28.0);
    float fireProximity = smoothstep(7.5, 0.5, length(vWorldPos.xz - fireLightPos.xz));
    baseColor += vec3(1.0, 0.38, 0.12) * (fireSpec * 0.65 + fireProximity * 0.18) * uFireIntensity;

    // Lightning reflection across the waves
    vec3 boltDir = normalize(uLightningPos - vWorldPos);
    vec3 boltHalf = normalize(boltDir + viewDir);
    float boltSpec = pow(max(dot(normal, boltHalf), 0.0), 36.0);
    baseColor += vec3(0.75, 0.92, 1.0) * (boltSpec * 1.4 + 0.35) * uLightningFlash;

    // Subtle crest foam shimmer
    float foam = smoothstep(0.11, 0.22, vWaveHeight + sin(vUv.x * 24.0 + uTime * 2.0) * 0.02);
    baseColor = mix(baseColor, foamTint, foam * 0.25);

    // Edge vignette so video remains visible behind the water layer
    float edgeX = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
    float edgeY = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
    float alpha = (0.24 + fresnel * 0.32 + crestFactor * 0.12) * edgeX * edgeY * uWaterIntensity;

    gl_FragColor = vec4(baseColor, clamp(alpha, 0.0, 0.68));
  }
`;

const DROPLET_VERTEX_SHADER = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  varying float vAlpha;
  uniform float uTime;
  uniform float uWaterIntensity;
  uniform float uPixelRatio;

  void main() {
    vec3 pos = position;
    float cycle = fract(aPhase + uTime * 0.22);
    // Arc upward like sea spray / splashes and fall back
    float arc = sin(cycle * 3.14159265);
    pos.y += arc * 0.65;
    pos.x += cos(uTime * 0.8 + aPhase * 10.0) * 0.22;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    vAlpha = arc * 0.65 * uWaterIntensity;
    gl_PointSize = aScale * uPixelRatio * (14.0 / max(1.0, -mvPosition.z));
  }
`;

const DROPLET_FRAGMENT_SHADER = /* glsl */ `
  varying float vAlpha;
  uniform float uLightningFlash;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float glow = pow(1.0 - dist * 2.0, 1.8);
    vec3 col = mix(vec3(0.22, 0.82, 0.98), vec3(0.9, 0.97, 1.0), uLightningFlash * 0.7);
    gl_FragColor = vec4(col, glow * vAlpha);
  }
`;

/**
 * Real-time 3D ocean water simulation:
 * - Dynamic Gerstner-displaced water mesh with Fresnel depth & transparency
 * - Real-time fire reflection & lightning specular highlights
 * - Floating water droplets / splash particles
 */
export const WaterSimulation: React.FC<SharedSimulationProps> = ({
  quality,
  isMobile,
  scrollIntensityRef,
  moodTargetRef,
  lightningRef,
}) => {
  const dropletCount = useMemo(() => {
    if (quality === "low") return isMobile ? 35 : 55;
    if (quality === "medium") return isMobile ? 65 : 110;
    return isMobile ? 90 : 170;
  }, [quality, isMobile]);

  const waterUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uWaterIntensity: { value: 1 },
      uFireIntensity: { value: 1 },
      uLightningFlash: { value: 0 },
      uLightningPos: { value: new THREE.Vector3(0, 2, -3) },
    }),
    []
  );

  const dropletUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uWaterIntensity: { value: 1 },
      uLightningFlash: { value: 0 },
      uPixelRatio: {
        value: typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 1.5) : 1,
      },
    }),
    []
  );

  const dropletGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(dropletCount * 3);
    const scales = new Float32Array(dropletCount);
    const phases = new Float32Array(dropletCount);

    for (let i = 0; i < dropletCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = -2.1 + Math.random() * 0.55;
      positions[i * 3 + 2] = -0.8 - Math.random() * 4.5;
      scales[i] = 0.6 + Math.random() * 1.3;
      phases[i] = Math.random();
    }

    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    return geo;
  }, [dropletCount]);

  useEffect(() => {
    return () => {
      dropletGeo.dispose();
    };
  }, [dropletGeo]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const waterIntensity =
      moodTargetRef.current.waterIntensity * (0.85 + scrollIntensityRef.current * 0.3);
    const fireIntensity = moodTargetRef.current.fireIntensity;
    const flash = lightningRef.current.flash;

    waterUniforms.uTime.value = t;
    waterUniforms.uWaterIntensity.value = waterIntensity;
    waterUniforms.uFireIntensity.value = fireIntensity;
    waterUniforms.uLightningFlash.value = flash;
    waterUniforms.uLightningPos.value.copy(lightningRef.current.position);

    dropletUniforms.uTime.value = t;
    dropletUniforms.uWaterIntensity.value = waterIntensity;
    dropletUniforms.uLightningFlash.value = flash;
  });

  const segmentsX = quality === "low" ? 28 : quality === "medium" ? 48 : 72;
  const segmentsY = quality === "low" ? 16 : quality === "medium" ? 28 : 40;

  return (
    <group>
      {/* Dynamic 3D ocean surface */}
      <mesh position={[0.4, -1.95, -2.2]} rotation={[-Math.PI / 2.2, 0, -0.04]}>
        <planeGeometry args={[16, 6.5, segmentsX, segmentsY]} />
        <shaderMaterial
          vertexShader={WATER_VERTEX_SHADER}
          fragmentShader={WATER_FRAGMENT_SHADER}
          uniforms={waterUniforms}
          transparent
          depthWrite={false}
        />
      </mesh>

      {/* Floating water droplets and wave splashes */}
      <points geometry={dropletGeo} frustumCulled={false}>
        <shaderMaterial
          vertexShader={DROPLET_VERTEX_SHADER}
          fragmentShader={DROPLET_FRAGMENT_SHADER}
          uniforms={dropletUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
};
