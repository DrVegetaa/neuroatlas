import { create } from "zustand";

interface CameraStore {
  resetSignal: number;
  triggerReset: () => void;
}

export const useCameraStore = create<CameraStore>((set) => ({
  resetSignal: 0,
  triggerReset: () => set((s) => ({ resetSignal: s.resetSignal + 1 })),
}));
