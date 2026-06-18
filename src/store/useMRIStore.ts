import { create } from "zustand";

export type MRIView = "axial" | "coronal" | "sagittal" | "3d";
export type MRIModality = "MRI" | "CT";

interface MRIState {
  isOpen: boolean;
  view: MRIView;
  slice: number;
  modality: MRIModality;
  windowWidth: number;
  windowLevel: number;
  open: () => void;
  close: () => void;
  setView: (v: MRIView) => void;
  setSlice: (n: number) => void;
  setModality: (m: MRIModality) => void;
  setWindow: (w: number, l: number) => void;
}

export const MRI_VIEW_META: Record<MRIView, { label: string; count: number; path: string }> = {
  axial:    { label: "Axial",    count: 75, path: "/mri/healthy/axial/" },
  coronal:  { label: "Coronal",  count: 75, path: "/mri/healthy/coronal/" },
  sagittal: { label: "Sagittal", count: 80, path: "/mri/healthy/sagittal/" },
  "3d":     { label: "3D Recon", count: 90, path: "/mri/healthy/3d/" },
};

// Standard radiology windowing presets (W = width, L = level/center)
export const WINDOW_PRESETS: Record<MRIModality, { label: string; w: number; l: number }[]> = {
  MRI: [
    { label: "Brain",       w: 80,  l: 40 },
    { label: "White Matter", w: 120, l: 50 },
    { label: "FLAIR",       w: 160, l: 55 },
  ],
  CT: [
    { label: "Brain",       w: 80,  l: 40 },
    { label: "Subdural",    w: 200, l: 75 },
    { label: "Bone",        w: 350, l: 50 },
  ],
};

function clampSlice(view: MRIView, n: number): number {
  const { count } = MRI_VIEW_META[view];
  return Math.max(0, Math.min(count - 1, n));
}

export const useMRIStore = create<MRIState>((set, get) => ({
  isOpen: false,
  view: "axial",
  slice: 37,
  modality: "MRI",
  windowWidth: 80,
  windowLevel: 40,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
  setView: (view) => set({ view, slice: Math.floor(MRI_VIEW_META[view].count / 2) }),
  setSlice: (slice) => set({ slice: clampSlice(get().view, slice) }),
  setModality: (modality) => {
    const preset = WINDOW_PRESETS[modality][0];
    set({ modality, windowWidth: preset.w, windowLevel: preset.l });
  },
  setWindow: (windowWidth, windowLevel) => set({ windowWidth, windowLevel }),
}));
