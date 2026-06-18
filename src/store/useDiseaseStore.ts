import { create } from "zustand";
import type { DiseaseStage } from "../data/diseases";

interface DiseaseState {
  activeDiseaseId: string | null;
  stage: DiseaseStage;
  isDiseaseBarVisible: boolean; // is the bottom DiseaseBar shown (D key toggles)
  setDisease: (id: string | null) => void;
  setStage: (stage: DiseaseStage) => void;
  toggleDiseaseBar: () => void;
}

export const useDiseaseStore = create<DiseaseState>((set) => ({
  activeDiseaseId: null,
  stage: 1,
  isDiseaseBarVisible: true,
  // Opening a (different) disease always resets the slider back to stage 1 so
  // the user starts at "early" and watches the progression unfold.
  setDisease: (id) => set({ activeDiseaseId: id, stage: 1 }),
  setStage: (stage) => set({ stage }),
  toggleDiseaseBar: () => set((s) => ({ isDiseaseBarVisible: !s.isDiseaseBarVisible })),
}));
