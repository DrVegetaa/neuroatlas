import { create } from "zustand";
import * as THREE from "three";

export type ClipMode = "none" | "axial" | "sagittal" | "coronal";

interface ClipState {
  mode: ClipMode;
  offset: number;           // -1 to 1, where the cut sits along the axis
  setMode: (m: ClipMode) => void;
  setOffset: (v: number) => void;
}

export const useClipStore = create<ClipState>((set) => ({
  mode: "none",
  offset: 0,
  setMode: (mode) => set({ mode, offset: 0 }),
  setOffset: (offset) => set({ offset }),
}));

/** Returns the active THREE.Plane[] for the current clip state, or [] if none. */
export function buildClipPlanes(mode: ClipMode, offset: number): THREE.Plane[] {
  if (mode === "none") return [];
  const o = offset;
  switch (mode) {
    case "axial":     return [new THREE.Plane(new THREE.Vector3(0, -1, 0),  o)];
    case "sagittal":  return [new THREE.Plane(new THREE.Vector3(-1, 0, 0),  o)];
    case "coronal":   return [new THREE.Plane(new THREE.Vector3(0,  0, -1), o)];
  }
}
