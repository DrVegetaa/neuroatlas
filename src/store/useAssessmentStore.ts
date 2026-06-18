import { create } from "zustand";
import { persist } from "zustand/middleware";

// One completed clinical scale run.
export interface ScaleResult {
  scaleId: string;
  regionId: string;   // region the clinician was examining
  score: number;
  bandLabel: string;
  takenAt: number;    // epoch ms — lets us sort/graph over time
}

// One completed cognitive game run.
export interface GameResult {
  gameId: string;
  regionId: string;
  score: number;
  takenAt: number;
}

// Which audience the Tools panel is serving. 'clinician' shows scored bedside
// scales; 'curious' shows the gamified cognitive challenges.
export type ToolsMode = "clinician" | "curious";

interface AssessmentState {
  // Persisted history
  scaleResults: ScaleResult[];
  gameResults: GameResult[];
  playerAge: number | null; // remembered so we don't re-ask each game
  mode: ToolsMode;          // persisted audience toggle for the Tools panel

  addScaleResult: (r: ScaleResult) => void;
  addGameResult: (r: GameResult) => void;
  setPlayerAge: (age: number) => void;
  setMode: (mode: ToolsMode) => void;
  resultsForGame: (gameId: string) => GameResult[];

  // Transient runner state (NOT persisted)
  activeScaleId: string | null;
  activeGameId: string | null;
  openScale: (scaleId: string) => void;
  openGame: (gameId: string) => void;
  closeRunner: () => void;
}

export const useAssessmentStore = create<AssessmentState>()(
  persist(
    (set, get) => ({
      scaleResults: [],
      gameResults: [],
      playerAge: null,
      mode: "curious", // default audience

      addScaleResult: (r) =>
        set((s) => ({ scaleResults: [...s.scaleResults, r] })),
      addGameResult: (r) =>
        set((s) => ({ gameResults: [...s.gameResults, r] })),
      setPlayerAge: (age) => set({ playerAge: age }),
      setMode: (mode) => set({ mode }),
      resultsForGame: (gameId) =>
        get().gameResults
          .filter((r) => r.gameId === gameId)
          .sort((a, b) => a.takenAt - b.takenAt),

      activeScaleId: null,
      activeGameId: null,
      openScale: (scaleId) => set({ activeScaleId: scaleId, activeGameId: null }),
      openGame: (gameId) => set({ activeGameId: gameId, activeScaleId: null }),
      closeRunner: () => set({ activeScaleId: null, activeGameId: null }),
    }),
    {
      name: "neuroatlas-assessments", // localStorage key
      // Only persist the history + age, never the transient "which panel is open".
      partialize: (s) => ({
        scaleResults: s.scaleResults,
        gameResults: s.gameResults,
        playerAge: s.playerAge,
        mode: s.mode,
      }),
    }
  )
);
