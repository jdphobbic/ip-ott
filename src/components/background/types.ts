import type { MutableRefObject } from "react";
import type * as THREE from "three";

export type QualityTier = "high" | "medium" | "low";

export interface LightningState {
  /** Current flash intensity [0..1] decaying rapidly after a strike. */
  flash: number;
  /** World-space origin of the active strike for water/fire reflections. */
  position: THREE.Vector3;
}

export interface MoodTarget {
  fireIntensity: number;
  waterIntensity: number;
  lightningRate: number;
  tintR: number;
  tintG: number;
  tintB: number;
}

export interface SharedSimulationProps {
  quality: QualityTier;
  isMobile: boolean;
  scrollIntensityRef: MutableRefObject<number>;
  moodTargetRef: MutableRefObject<MoodTarget>;
  lightningRef: MutableRefObject<LightningState>;
}
