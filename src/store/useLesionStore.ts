import { create } from "zustand";
import { strokeTerritoryMap, penumbraForStroke } from "../data/strokeTerritories";

// Where to draw the floating context menu, and what it's targeting.
export interface ContextMenuState {
  x: number; // screen px (clientX of the right-click)
  y: number; // screen px (clientY of the right-click)
  regionId: string; // mesh id that was right-clicked
}

interface LesionState {
  // The active lesion
  lesionRegionId: string | null;
  vesselId: string | null;
  // Pre-computed at stroke time — only the anatomically adjacent regions within
  // the vessel territory. Checked per-frame in Brain.tsx via Set.has() (O(1)).
  penumbraIds: Set<string>;
  simulateStroke: (regionId: string, vesselId: string) => void;
  clearStroke: () => void;

  // Right-click context menu
  contextMenu: ContextMenuState | null;
  openContextMenu: (menu: ContextMenuState) => void;
  closeContextMenu: () => void;
}

export const useLesionStore = create<LesionState>((set) => ({
  lesionRegionId: null,
  vesselId: null,
  penumbraIds: new Set<string>(),
  simulateStroke: (regionId, vesselId) => {
    const vessel = strokeTerritoryMap[vesselId];
    const penumbraIds = vessel
      ? new Set(penumbraForStroke(regionId, vessel))
      : new Set<string>();
    set({ lesionRegionId: regionId, vesselId, penumbraIds, contextMenu: null });
  },
  clearStroke: () =>
    set({ lesionRegionId: null, vesselId: null, penumbraIds: new Set() }),

  contextMenu: null,
  openContextMenu: (menu) => set({ contextMenu: menu }),
  closeContextMenu: () => set({ contextMenu: null }),
}));
