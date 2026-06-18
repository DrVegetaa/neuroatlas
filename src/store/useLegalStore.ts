import { create } from "zustand";

export type LegalTab = "acknowledgements" | "terms" | "privacy" | "accessibility";

interface LegalState {
  isOpen: boolean;
  tab: LegalTab;
  openLegal: (tab?: LegalTab) => void;
  closeLegal: () => void;
}

export const useLegalStore = create<LegalState>()((set) => ({
  isOpen: false,
  tab: "acknowledgements",
  openLegal: (tab = "acknowledgements") => set({ isOpen: true, tab }),
  closeLegal: () => set({ isOpen: false }),
}));
