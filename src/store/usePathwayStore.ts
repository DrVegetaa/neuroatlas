import { create } from "zustand";

interface PathwayState {
  activePathwayId: string | null;
  activeNodeId:    string | null;                         // which node marker was clicked
  isPanelOpen:     boolean;                               // is the PathwayPanel shown (P key toggles)
  setActivePathway: (id: string | null) => void;
  setActiveNode:    (id: string | null) => void;
  togglePanel:      () => void;
}

export const usePathwayStore = create<PathwayState>((set) => ({
  activePathwayId: null,
  activeNodeId:    null,
  isPanelOpen:     true,
  setActivePathway: (id) => set({ activePathwayId: id, activeNodeId: null }),
  setActiveNode:    (id) => set({ activeNodeId: id }),
  togglePanel:      () => set((s) => ({ isPanelOpen: !s.isPanelOpen })),
}));
