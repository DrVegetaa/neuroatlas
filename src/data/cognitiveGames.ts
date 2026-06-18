// TODO: replace placeholder norms with validated population data

import type { Audience } from "./clinicalScales";
import type { ToolsMode } from "../store/useAssessmentStore";

export type GameKind =
  | "memory-span"
  | "reaction-time"
  | "visual-memory-grid"
  | "word-association"
  | "spatial-rotation"
  | "emotion-match"
  | "verbal-fluency"
  | "sustained-attention";

// One normative band: the expected mean score for an age group, used to tell the
// player whether they scored above / around / below average.
export interface AgeNorm {
  ageMin: number;
  ageMax: number;
  mean: number; // expected average score for this age band
  sd: number;   // rough spread; score within ±1 sd ≈ "around average"
}

export interface CognitiveGame {
  id: string;
  name: string;
  tagline: string;        // friendly one-liner shown on the card
  kind: GameKind;
  regionId: string;       // mesh id this game lights up / belongs to
  instructions: string;
  higherIsBetter: boolean;
  norms: AgeNorm[];       // normative reference ranges by age group
  audience: Audience;     // which mode surfaces this game (all "public" for now)
}

// 1. Memory span game → hippocampus
const memorySpan: CognitiveGame = {
  id: "memory_span",
  name: "Memory Span",
  tagline: "How long a sequence can you hold in your head?",
  kind: "memory-span",
  regionId: "hippocampus",
  audience: "public",
  instructions:
    "Watch the sequence of tiles light up, then tap them back in the same order. Each round adds one more tile. Your score is the longest sequence you repeat correctly.",
  higherIsBetter: true,
  // Score = longest correct span. Placeholder norms (digit-span-like).
  norms: [
    { ageMin: 18, ageMax: 35, mean: 7, sd: 1.3 },
    { ageMin: 36, ageMax: 55, mean: 6.5, sd: 1.3 },
    { ageMin: 56, ageMax: 99, mean: 6, sd: 1.4 },
  ],
};

// 2. Reaction-time game → precentral gyrus (motor cortex)
const reactionTime: CognitiveGame = {
  id: "reaction_time",
  name: "Quick Tap",
  tagline: "Test how fast your brain turns sight into action.",
  kind: "reaction-time",
  regionId: "precentral_gyrus",
  audience: "public",
  instructions:
    "Wait for the circle to turn green, then tap as fast as you can. Don't jump early! Your score is your average reaction time in milliseconds across 5 rounds.",
  higherIsBetter: false, // lower ms = faster = better
  // Score = mean reaction time (ms). Placeholder norms.
  norms: [
    { ageMin: 18, ageMax: 35, mean: 270, sd: 40 },
    { ageMin: 36, ageMax: 55, mean: 300, sd: 45 },
    { ageMin: 56, ageMax: 99, mean: 340, sd: 55 },
  ],
};

// 3. Visual memory grid → occipital lobe
const visualMemoryGrid: CognitiveGame = {
  id: "visual_memory_grid",
  name: "Pattern Recall",
  tagline: "Remember which squares lit up.",
  kind: "visual-memory-grid",
  regionId: "occipital_lobe",
  audience: "public",
  instructions:
    "A grid of squares flashes — some light up briefly. After they fade, tap the squares that were lit. Each round lights one more square. Your score is the largest pattern you reproduce correctly.",
  higherIsBetter: true,
  // Score = largest correctly recalled pattern (number of cells).
  // Placeholder norms — flagged as estimates, not validated population data.
  norms: [
    { ageMin: 18, ageMax: 35, mean: 8, sd: 1.5 },
    { ageMin: 36, ageMax: 55, mean: 7, sd: 1.5 },
    { ageMin: 56, ageMax: 99, mean: 6, sd: 1.6 },
  ],
};

// 4. Word association speed → superior temporal gyrus
const wordAssociation: CognitiveGame = {
  id: "word_association",
  name: "Quick Categories",
  tagline: "Sort words into the right group as fast as you can.",
  kind: "word-association",
  regionId: "superior_temporal_gyrus",
  audience: "public",
  instructions:
    "A word appears — tap the category it belongs to (animal, food, tool...) as fast as you can. You get 60 seconds. Your score is the number of correct sorts.",
  higherIsBetter: true,
  // Score = correct categorisations in 60s. Placeholder norms.
  norms: [
    { ageMin: 18, ageMax: 35, mean: 32, sd: 6 },
    { ageMin: 36, ageMax: 55, mean: 28, sd: 6 },
    { ageMin: 56, ageMax: 99, mean: 24, sd: 7 },
  ],
};

// 5. Spatial rotation → superior parietal lobule
const spatialRotation: CognitiveGame = {
  id: "spatial_rotation",
  name: "Shape Spinner",
  tagline: "Is it the same shape rotated, or a mirror image?",
  kind: "spatial-rotation",
  regionId: "superior_parietal_lobule",
  audience: "public",
  instructions:
    "Two shapes appear. Decide whether the second is the first one simply rotated, or a flipped (mirrored) version. Answer as many as you can in 90 seconds. Your score is the number correct.",
  higherIsBetter: true,
  // Score = correct judgements in 90s. Placeholder norms.
  norms: [
    { ageMin: 18, ageMax: 35, mean: 22, sd: 5 },
    { ageMin: 36, ageMax: 55, mean: 18, sd: 5 },
    { ageMin: 56, ageMax: 99, mean: 14, sd: 5 },
  ],
};

// 6. Emotional face match → amygdala
const emotionMatch: CognitiveGame = {
  id: "emotion_match",
  name: "Read the Room",
  tagline: "Match the feeling on each face.",
  kind: "emotion-match",
  regionId: "amygdala",
  audience: "public",
  instructions:
    "A face shows an emotion — pick the word that matches it (happy, sad, angry, afraid, surprised, disgusted). You get 60 seconds. Your score is the number you match correctly.",
  higherIsBetter: true,
  // Score = correct emotion matches in 60s. Placeholder norms.
  norms: [
    { ageMin: 18, ageMax: 35, mean: 20, sd: 4 },
    { ageMin: 36, ageMax: 55, mean: 19, sd: 4 },
    { ageMin: 56, ageMax: 99, mean: 17, sd: 5 },
  ],
};

// 7. Verbal fluency timed → inferior frontal gyrus
const verbalFluency: CognitiveGame = {
  id: "verbal_fluency",
  name: "Name That Many",
  tagline: "How many animals can you name in 60 seconds?",
  kind: "verbal-fluency",
  regionId: "inferior_frontal_gyrus",
  audience: "public",
  instructions:
    "Type as many different animals as you can in 60 seconds — one per line. Repeats and non-animals don't count. Your score is the number of unique valid answers.",
  higherIsBetter: true,
  // Score = unique valid words in 60s. Norms anchored to category-fluency
  // literature (semantic 'animals' fluency averages ~18-22 in healthy adults).
  norms: [
    { ageMin: 18, ageMax: 35, mean: 22, sd: 5 },
    { ageMin: 36, ageMax: 55, mean: 20, sd: 5 },
    { ageMin: 56, ageMax: 99, mean: 17, sd: 5 },
  ],
};

// 8. Sustained attention → cingulate gyrus
const sustainedAttention: CognitiveGame = {
  id: "sustained_attention",
  name: "Spot the X",
  tagline: "Stay sharp — catch every X in the stream.",
  kind: "sustained-attention",
  regionId: "cingulate_gyrus",
  audience: "public",
  instructions:
    "Letters stream past one at a time. Tap only when you see an X among the Os and other letters. Don't tap the rest! Your score combines hits and correctly-ignored distractors (out of 100).",
  higherIsBetter: true,
  // Score = accuracy index out of 100 (hits minus false alarms, scaled).
  // Placeholder norms.
  norms: [
    { ageMin: 18, ageMax: 35, mean: 92, sd: 6 },
    { ageMin: 36, ageMax: 55, mean: 89, sd: 7 },
    { ageMin: 56, ageMax: 99, mean: 85, sd: 8 },
  ],
};

export const cognitiveGames: CognitiveGame[] = [
  memorySpan,
  reactionTime,
  visualMemoryGrid,
  wordAssociation,
  spatialRotation,
  emotionMatch,
  verbalFluency,
  sustainedAttention,
];

export const cognitiveGameMap: Record<string, CognitiveGame> = Object.fromEntries(
  cognitiveGames.map((g) => [g.id, g])
);

// Returns the games linked to a region. When called in curious mode, only games
// whose audience is "public" or "both" are surfaced. (Clinician mode shows
// scales, not games, so it filters them all out.)
export function gamesForRegion(
  regionId: string,
  mode: ToolsMode = "curious"
): CognitiveGame[] {
  return cognitiveGames.filter(
    (g) =>
      g.regionId === regionId &&
      mode === "curious" &&
      (g.audience === "public" || g.audience === "both")
  );
}

// Compares a score to the right age band and returns a friendly verdict.
export function compareToNorm(
  game: CognitiveGame,
  score: number,
  age: number
): { verdict: "above" | "around" | "below"; message: string } | undefined {
  const norm = game.norms.find((n) => age >= n.ageMin && age <= n.ageMax);
  if (!norm) return undefined;

  // Positive z = score above the mean. Flip sign when lower is better so that
  // "above average" always reads as the GOOD direction for the player.
  let z = (score - norm.mean) / norm.sd;
  if (!game.higherIsBetter) z = -z;

  if (z >= 0.75) {
    return { verdict: "above", message: `Above average for ${norm.ageMin}–${norm.ageMax} year olds. Nicely done!` };
  }
  if (z <= -0.75) {
    return { verdict: "below", message: `A bit below average for ${norm.ageMin}–${norm.ageMax} year olds — try again to improve.` };
  }
  return { verdict: "around", message: `Right around average for ${norm.ageMin}–${norm.ageMax} year olds.` };
}
