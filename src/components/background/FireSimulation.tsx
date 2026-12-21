"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { SharedSimulationProps } from "./types";

const LAVA_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying float vElevation;
  uniform float uTime;
  uniform float uIntensity;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    vUv = uv;
    vec3 pos = position;
    float wave = noise(uv * 5.0 + vec2(uTime * 0.25, -uTime * 0.18)) * 0.22;
    float ripple = sin(uv.x * 10.0 + uTime * 1.4) * 0.05;
    pos.z += (wave + ripple) * uIntensity;
    vElevation = wave + ripple;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const LAVA_FRAGMENT_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying float vElevation;
  uniform float uTime;
  uniform float uIntensity;
  uniform float uLightningFlash;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.05;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    // Heat distortion UV warp
    vec2 warp = vec2(
      fbm(vUv * 4.5 + vec2(uTime * 0.14, -uTime * 0.22)),
      fbm(vUv * 4.5 + vec2(-uTime * 0.18, uTime * 0.12) + 3.1)
    );
    float magma = fbm(vUv * 6.0 + warp * 1.45 - vec2(0.0, uTime * 0.16));

    // Glowing magma veins
    float veins = smoothstep(0.46, 0.78, magma);
    float core = smoothstep(0.68, 0.92, magma);

    vec3 crustColor = vec3(0.14, 0.02, 0.03);
    vec3 redColor = vec3(0.75, 0.12, 0.04);
    vec3 orangeColor = vec3(1.0, 0.38, 0.08);
    vec3 hotColor = vec3(1.0, 0.84, 0.42);

    vec3 color = mix(crustColor, redColor, smoothstep(0.25, 0.52, magma));
    color = mix(color, orangeColor, veins);
    color = mix(color, hotColor, core);

    // Orange-blue contrast when lightning illuminates the volcanic rim
    vec3 lightningTint = vec3(0.55, 0.78, 1.0) * uLightningFlash * 0.45;
    color += lightningTint * (1.0 - core * 0.5);

    // Soft edge fade so the anime video remains dominant
    float edgeFade = smoothstep(0.0, 0.28, vUv.x) * smoothstep(1.0, 0.72, vUv.x);
    float verticalFade = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.18, vUv.y);
    float alpha = (0.18 + veins * 0.42 + core * 0.25) * edgeFade * verticalFade * uIntensity;

    gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.72));
  }
`;

const FLAME_FRAGMENT_SHADER = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uIntensity;
  uniform float uLightningFlash;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    // Rising heat distortion
    float distort = fbm(vec2(uv.x * 5.0, uv.y * 3.0 - uTime * 0.9)) - 0.5;
    uv.x += distort * 0.14 * (1.0 - uv.y);

    float n = fbm(vec2(uv.x * 4.2, uv.y * 2.8 - uTime * 1.15));
    float flameShape = (1.0 - uv.y) * 1.15 - abs(uv.x - 0.5) * 1.35;
    float flame = smoothstep(0.18, 0.72, n + flameShape * 0.58);

    vec3 deepRed = vec3(0.68, 0.08, 0.03);
    vec3 brightOrange = vec3(1.0, 0.42, 0.1);
    vec3 yellowCore = vec3(1.0, 0.85, 0.45);

    vec3 col = mix(deepRed, brightOrange, smoothstep(0.2, 0.65, flame));
    col = mix(col, yellowCore, smoothstep(0.65, 0.95, flame));
    col += vec3(0.45, 0.7, 1.0) * uLightningFlash * 0.35;

    float alpha = flame * (1.0 - uv.y) * 0.34 * uIntensity;
    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.55));
  }
`;

const FLAME_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const EMBER_VERTEX_SHADER = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  attribute float aSpeed;
  varying float vAlpha;
  varying float vHeat;
  uniform float uTime;
  uniform float uIntensity;
  uniform float uPixelRatio;

  void main() {
    vec3 pos = position;
    float cycle = fract(aPhase + uTime * aSpeed * (0.65 + uIntensity * 0.55));
    pos.y = mix(-2.8, 3.8, cycle);
    pos.x += sin(uTime * 1.3 + aPhase * 12.0 + cycle * 6.0) * 0.38;
    pos.z += cos(uTime * 0.9 + aPhase * 8.0) * 0.25;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float fade = sin(cycle * 3.14159265);
    vAlpha = fade * (0.45 + 0.55 * sin(uTime * 4.0 + aPhase * 20.0) * 0.5 + 0.5) * uIntensity;
    vHeat = 1.0 - cycle * 0.65;

    gl_PointSize = aScale * uPixelRatio * (18.0 / max(1.0, -mvPosition.z));
  }
`;

const EMBER_FRAGMENT_SHADER = /* glsl */ `
  varying float vAlpha;
  varying float vHeat;
  uniform float uLightningFlash;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    float glow = pow(1.0 - dist * 2.0, 2.2);
    vec3 coolEmber = vec3(0.92, 0.22, 0.04);
    vec3 hotEmber = vec3(1.0, 0.78, 0.32);
    vec3 col = mix(coolEmber, hotEmber, vHeat);
    col += vec3(0.5, 0.75, 1.0) * uLightningFlash * 0.25;

    gl_FragColor = vec4(col, glow * vAlpha);
  }
`;

const SMOKE_VERTEX_SHADER = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  varying float vAlpha;
  uniform float uTime;
  uniform float uIntensity;
  uniform float uPixelRatio;

  void main() {
    vec3 pos = position;
    float cycle = fract(aPhase + uTime * 0.045);
    pos.y = mix(-2.2, 3.6, cycle);
    pos.x += sin(uTime * 0.35 + aPhase * 9.0) * 0.55;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    vAlpha = sin(cycle * 3.14159265) * 0.11 * uIntensity;
    gl_PointSize = aScale * uPixelRatio * (75.0 / max(1.0, -mvPosition.z));
  }
`;

const SMOKE_FRAGMENT_SHADER = /* glsl */ `
  varying float vAlpha;
  uniform float uLightningFlash;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;

    float soft = smoothstep(0.5, 0.05, dist);
    vec3 smokeCol = mix(vec3(0.18, 0.07, 0.08), vec3(0.55, 0.72, 0.95), uLightningFlash * 0.55);
    gl_FragColor = vec4(smokeCol, soft * vAlpha);
  }
`;

/**
 * Real-time 3D volcanic fire environment:
 * - Flowing lava plane with GLSL FBM magma veins and heat distortion
 * - Volumetric-looking animated flame ribbons
 * - Depth-based floating glowing embers
 * - Subtle rising volumetric-looking smoke
 * - Dynamic flickering warm point light
 */
export const FireSimulation: React.FC<SharedSimulationProps> = ({
  quality,
  isMobile,
  scrollIntensityRef,
  moodTargetRef,
  lightningRef,
}) => {
  const fireLightRef = useRef<THREE.PointLight | null>(null);

  const emberCount = useMemo(() => {
    if (quality === "low") return isMobile ? 45 : 70;
    if (quality === "medium") return isMobile ? 80 : 140;
    return isMobile ? 110 : 220;
  }, [quality, isMobile]);

  const smokeCount = useMemo(() => {
    if (quality === "low") return 12;
    if (quality === "medium") return 22;
    return 36;
  }, [quality, isMobile]);

  const lavaUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 1 },
      uLightningFlash: { value: 0 },
    }),
    []
  );

  const flameUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 1 },
      uLightningFlash: { value: 0 },
    }),
    []
  );

  const emberUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 1 },
      uLightningFlash: { value: 0 },
      uPixelRatio: {
        value: typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 1.5) : 1,
      },
    }),
    []
  );

  const smokeUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 1 },
      uLightningFlash: { value: 0 },
      uPixelRatio: {
        value: typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 1.5) : 1,
      },
    }),
    []
  );

  const emberGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(emberCount * 3);
    const scales = new Float32Array(emberCount);
    const phases = new Float32Array(emberCount);
    const speeds = new Float32Array(emberCount);

    for (let i = 0; i < emberCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 6;
      positions[i * 3 + 2] = -0.5 - Math.random() * 5.5;
      scales[i] = 0.65 + Math.random() * 1.45;
      phases[i] = Math.random();
      speeds[i] = 0.08 + Math.random() * 0.14;
    }

    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    geo.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));
    return geo;
  }, [emberCount]);

  const smokeGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(smokeCount * 3);
    const scales = new Float32Array(smokeCount);
    const phases = new Float32Array(smokeCount);

    for (let i = 0; i < smokeCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 12;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 5;
      positions[i * 3 + 2] = -2.2 - Math.random() * 3.5;
      scales[i] = 1.4 + Math.random() * 2.2;
      phases[i] = Math.random();
    }

    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    return geo;
  }, [smokeCount]);

  useEffect(() => {
    return () => {
      emberGeo.dispose();
      smokeGeo.dispose();
    };
  }, [emberGeo, smokeGeo]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const fireIntensity =
      moodTargetRef.current.fireIntensity * (0.85 + scrollIntensityRef.current * 0.35);
    const flash = lightningRef.current.flash;

    lavaUniforms.uTime.value = t;
    lavaUniforms.uIntensity.value = fireIntensity;
    lavaUniforms.uLightningFlash.value = flash;

    flameUniforms.uTime.value = t;
    flameUniforms.uIntensity.value = fireIntensity;
    flameUniforms.uLightningFlash.value = flash;

    emberUniforms.uTime.value = t;
    emberUniforms.uIntensity.value = fireIntensity;
    emberUniforms.uLightningFlash.value = flash;

    smokeUniforms.uTime.value = t;
    smokeUniforms.uIntensity.value = fireIntensity;
    smokeUniforms.uLightningFlash.value = flash;

    if (fireLightRef.current) {
      const flicker = 0.85 + Math.sin(t * 7.3) * 0.1 + Math.cos(t * 13.1) * 0.05;
      fireLightRef.current.intensity = 2.4 * fireIntensity * flicker;
    }
  });

  return (
    <group>
      {/* Flickering volcanic illumination */}
      <pointLight
        ref={fireLightRef}
        position={[-2.8, -1.6, -1.5]}
        color="#ff5a1f"
        intensity={2.4}
        distance={14}
        decay={2}
      />

      {/* Flowing lava rim plane */}
      <mesh position={[-1.4, -2.05, -2.9]} rotation={[-Math.PI / 2.35, 0, 0.08]}>
        <planeGeometry args={[12, 4.5, quality === "low" ? 20 : 40, quality === "low" ? 12 : 24]} />
        <shaderMaterial
          vertexShader={LAVA_VERTEX_SHADER}
          fragmentShader={LAVA_FRAGMENT_SHADER}
          uniforms={lavaUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Layered volumetric-looking flame ribbons */}
      <mesh position={[-3.2, -0.8, -3.4]} rotation={[0, 0.18, 0]}>
        <planeGeometry args={[6.5, 4.2]} />
        <shaderMaterial
          vertexShader={FLAME_VERTEX_SHADER}
          fragmentShader={FLAME_FRAGMENT_SHADER}
          uniforms={flameUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {quality !== "low" && (
        <mesh position={[2.8, -1.1, -3.9]} rotation={[0, -0.22, 0]}>
          <planeGeometry args={[5.5, 3.6]} />
          <shaderMaterial
            vertexShader={FLAME_VERTEX_SHADER}
            fragmentShader={FLAME_FRAGMENT_SHADER}
            uniforms={flameUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      )}

      {/* Depth-based glowing embers */}
      <points geometry={emberGeo} frustumCulled={false}>
        <shaderMaterial
          vertexShader={EMBER_VERTEX_SHADER}
          fragmentShader={EMBER_FRAGMENT_SHADER}
          uniforms={emberUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Volumetric-looking rising smoke */}
      <points geometry={smokeGeo} frustumCulled={false}>
        <shaderMaterial
          vertexShader={SMOKE_VERTEX_SHADER}
          fragmentShader={SMOKE_FRAGMENT_SHADER}
          uniforms={smokeUniforms}
          transparent
          depthWrite={false}
        />
      </points>
    </group>
  );
};
