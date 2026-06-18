import { create } from "zustand";

interface BrainState {
  hoveredId: string | null; // region the pointer is currently over
  selectedId: string | null; // region the user has clicked

  setHovered: (id: string | null) => void;
  select: (id: string | null) => void;
  clearSelection: () => void;
}

export const useBrainStore = create<BrainState>((set) => ({
  hoveredId: null,
  selectedId: null,

  setHovered: (id) => set({ hoveredId: id }),
  select: (id) => set({ selectedId: id }),
  clearSelection: () => set({ selectedId: null }),
}));
