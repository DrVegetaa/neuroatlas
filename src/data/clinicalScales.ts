// TODO: replace with validated clinical cut-offs before launch

import type { ToolsMode } from "../store/useAssessmentStore";

export type QuestionKind = "single" | "scale";

// Which audience a tool is meant for. Drives the Clinician / Curious mode toggle:
//   "clinician" — bedside scored scales, clinical terminology
//   "public"    — gamified, friendly cognitive challenges
//   "both"      — surfaced in either mode
export type Audience = "clinician" | "public" | "both";

export interface ScaleOption {
  label: string;
  points: number; // contribution to the total score
}

export interface ScaleQuestion {
  id: string;
  prompt: string;
  kind: QuestionKind;
  options: ScaleOption[];
}

export interface ScoreBand {
  min: number; // inclusive lower bound of total score
  max: number; // inclusive upper bound
  label: string; // e.g. "Normal", "Mild impairment"
  interpretation: string;
}

export interface ClinicalScale {
  id: string;
  name: string;
  abbreviation: string;
  domain: string; // e.g. "Global cognition", "Language", "Memory"
  regionIds: string[]; // mesh ids this applies to; [] === global
  description: string;
  questions: ScaleQuestion[];
  maxScore: number;
  higherIsBetter: boolean; // true: high score = healthy; false: high score = more impairment
  bands: ScoreBand[];
  audience: Audience; // which mode surfaces this tool
}

// 1. GLOBAL cognitive screen (applies to every region)
const miniCog: ClinicalScale = {
  id: "mini_cog_screen",
  name: "Brief Cognitive Screen",
  abbreviation: "BCS",
  domain: "Global cognition",
  regionIds: [], // global — always offered
  audience: "both", // global screen — relevant to either audience
  description:
    "A short orientation-and-recall screen adapted from bedside cognitive testing. Use as a first-pass check before region-specific batteries.",
  higherIsBetter: true,
  maxScore: 5,
  questions: [
    {
      id: "orientation_time",
      prompt: "Patient correctly states the current year, season, and month.",
      kind: "single",
      options: [
        { label: "All three correct", points: 2 },
        { label: "One or two correct", points: 1 },
        { label: "None correct", points: 0 },
      ],
    },
    {
      id: "registration",
      prompt: "Patient repeats three named objects immediately.",
      kind: "single",
      options: [
        { label: "All three", points: 1 },
        { label: "Fewer than three", points: 0 },
      ],
    },
    {
      id: "delayed_recall",
      prompt: "After a delay, patient recalls the three objects.",
      kind: "single",
      options: [
        { label: "All three", points: 2 },
        { label: "One or two", points: 1 },
        { label: "None", points: 0 },
      ],
    },
  ],
  bands: [
    { min: 4, max: 5, label: "No screen-level impairment", interpretation: "Performance within expected range. Proceed to region-specific testing if a focal deficit is suspected." },
    { min: 2, max: 3, label: "Possible mild impairment", interpretation: "Borderline result. Consider a fuller cognitive battery and review for delirium or mood factors." },
    { min: 0, max: 1, label: "Significant impairment", interpretation: "Marked deficit on screening. Formal neuropsychological assessment and imaging are warranted." },
  ],
};

// 2. REGION-SPECIFIC: Language battery (Wernicke's + Broca's areas)
const aphasiaScreen: ClinicalScale = {
  id: "aphasia_bedside_screen",
  name: "Bedside Aphasia Screen",
  abbreviation: "BAS",
  domain: "Language",
  // superior_temporal_gyrus = Wernicke's (comprehension);
  // inferior_frontal_gyrus = Broca's (production).
  regionIds: ["superior_temporal_gyrus", "inferior_frontal_gyrus"],
  audience: "clinician",
  description:
    "Rapid characterisation of fluency, comprehension, repetition, and naming to localise an aphasia after left-hemisphere stroke.",
  higherIsBetter: true,
  maxScore: 8,
  questions: [
    {
      id: "fluency",
      prompt: "Spontaneous speech output (rate and effort).",
      kind: "single",
      options: [
        { label: "Fluent, normal rate", points: 2 },
        { label: "Reduced / effortful", points: 1 },
        { label: "Non-fluent / minimal", points: 0 },
      ],
    },
    {
      id: "comprehension",
      prompt: "Follows a 2-step spoken command.",
      kind: "single",
      options: [
        { label: "Both steps", points: 2 },
        { label: "One step", points: 1 },
        { label: "Neither", points: 0 },
      ],
    },
    {
      id: "repetition",
      prompt: "Repeats a short phrase ('No ifs, ands, or buts').",
      kind: "single",
      options: [
        { label: "Accurate", points: 2 },
        { label: "Partial / paraphasic", points: 1 },
        { label: "Unable", points: 0 },
      ],
    },
    {
      id: "naming",
      prompt: "Names three common objects on confrontation.",
      kind: "single",
      options: [
        { label: "All three", points: 2 },
        { label: "One or two", points: 1 },
        { label: "None", points: 0 },
      ],
    },
  ],
  bands: [
    { min: 7, max: 8, label: "No significant aphasia", interpretation: "Language largely intact. If deficits were observed clinically, consider a milder anomic pattern." },
    { min: 4, max: 6, label: "Moderate aphasia", interpretation: "Mixed deficits. Pattern of fluency vs comprehension loss helps localise (Broca's: poor fluency, preserved comprehension; Wernicke's: fluent, poor comprehension)." },
    { min: 0, max: 3, label: "Severe aphasia", interpretation: "Major language disruption across domains, consistent with a large perisylvian lesion. Refer to speech-language therapy." },
  ],
};

// 3. REGION-SPECIFIC: Verbal memory (hippocampus)
const verbalMemory: ClinicalScale = {
  id: "verbal_memory_recall",
  name: "Verbal Memory Recall Test",
  abbreviation: "VMRT",
  domain: "Memory",
  regionIds: ["hippocampus"],
  audience: "clinician",
  description:
    "A word-list learning task probing immediate and delayed recall — the function most vulnerable to hippocampal damage (e.g. early Alzheimer's, temporal lobe injury).",
  higherIsBetter: true,
  maxScore: 6,
  questions: [
    {
      id: "immediate_recall",
      prompt: "Of 5 read-aloud words, how many recalled immediately?",
      kind: "single",
      options: [
        { label: "4–5 words", points: 2 },
        { label: "2–3 words", points: 1 },
        { label: "0–1 words", points: 0 },
      ],
    },
    {
      id: "delayed_recall",
      prompt: "After a 5-minute delay, how many of the 5 words recalled?",
      kind: "single",
      options: [
        { label: "4–5 words", points: 2 },
        { label: "2–3 words", points: 1 },
        { label: "0–1 words", points: 0 },
      ],
    },
    {
      id: "recognition",
      prompt: "When cued, does recognition rescue the missed words?",
      kind: "single",
      options: [
        { label: "Yes — cueing helps markedly", points: 2 },
        { label: "Partial benefit", points: 1 },
        { label: "No benefit from cueing", points: 0 },
      ],
    },
  ],
  bands: [
    { min: 5, max: 6, label: "Normal memory encoding", interpretation: "Encoding and retrieval intact. Hippocampal function preserved." },
    { min: 3, max: 4, label: "Mild memory deficit", interpretation: "Reduced recall partially rescued by cueing suggests a retrieval rather than storage problem — less specific for hippocampal damage." },
    { min: 0, max: 2, label: "Amnestic pattern", interpretation: "Poor recall NOT rescued by cueing points to a storage/encoding failure — the hallmark of hippocampal (medial temporal) amnesia. Consider MRI of the hippocampi." },
  ],
};

// 4. REGION-SPECIFIC: Motor strength (precentral gyrus / motor cortex)
const motorStrength: ClinicalScale = {
  id: "motor_strength_grade",
  name: "Motor Strength Grading",
  abbreviation: "MRC",
  domain: "Motor function",
  regionIds: ["precentral_gyrus"],
  audience: "clinician",
  description:
    "MRC-style grading of contralateral limb power — the deficit produced by primary motor cortex (corticospinal) injury after stroke.",
  higherIsBetter: true,
  maxScore: 5,
  questions: [
    {
      id: "power_grade",
      prompt: "Best power in the most affected contralateral limb (MRC grade).",
      kind: "single",
      options: [
        { label: "Grade 5 — normal power", points: 5 },
        { label: "Grade 4 — movement against resistance", points: 4 },
        { label: "Grade 3 — movement against gravity only", points: 3 },
        { label: "Grade 2 — movement with gravity eliminated", points: 2 },
        { label: "Grade 1 — flicker of contraction", points: 1 },
        { label: "Grade 0 — no contraction", points: 0 },
      ],
    },
  ],
  bands: [
    { min: 4, max: 5, label: "Minimal / no weakness", interpretation: "Power near normal. Any subtle deficit may reflect a small or recovering lesion." },
    { min: 2, max: 3, label: "Moderate hemiparesis", interpretation: "Clear contralateral weakness consistent with motor cortex or corticospinal tract involvement. Prioritise rehab referral." },
    { min: 0, max: 1, label: "Severe hemiplegia / plegia", interpretation: "Profound weakness indicating a large motor-pathway lesion. Assess for aspiration risk and early rehabilitation planning." },
  ],
};

// 5. GLOBAL: Simplified NIHSS stroke scale
const nihss: ClinicalScale = {
  id: "nihss_simplified",
  name: "Stroke Severity Scale (simplified NIHSS)",
  abbreviation: "NIHSS",
  domain: "Global / stroke",
  regionIds: [], // global — a stroke can affect any region
  audience: "clinician",
  description:
    "A simplified 6-item bedside adaptation of the NIH Stroke Scale used to quantify acute stroke severity and guide thrombolysis/thrombectomy decisions. NOTE: higher score = MORE severe deficit.",
  higherIsBetter: false,
  maxScore: 16,
  questions: [
    {
      id: "loc",
      prompt: "Level of consciousness (responds to voice / commands).",
      kind: "single",
      options: [
        { label: "Alert, fully responsive", points: 0 },
        { label: "Drowsy, rouses to voice", points: 1 },
        { label: "Responds only to pain / stupor", points: 2 },
        { label: "Unresponsive / reflex only", points: 3 },
      ],
    },
    {
      id: "gaze_fields",
      prompt: "Best gaze and visual fields.",
      kind: "single",
      options: [
        { label: "Normal", points: 0 },
        { label: "Partial gaze palsy or field cut", points: 1 },
        { label: "Forced deviation or hemianopia", points: 2 },
      ],
    },
    {
      id: "facial_palsy",
      prompt: "Facial movement.",
      kind: "single",
      options: [
        { label: "Symmetrical", points: 0 },
        { label: "Minor flattening of nasolabial fold", points: 1 },
        { label: "Partial / complete lower-face palsy", points: 2 },
      ],
    },
    {
      id: "motor_limb",
      prompt: "Worst limb motor drift (arm or leg).",
      kind: "single",
      options: [
        { label: "No drift, holds against gravity", points: 0 },
        { label: "Drifts but does not hit bed", points: 1 },
        { label: "Some effort against gravity", points: 2 },
        { label: "No movement against gravity", points: 3 },
      ],
    },
    {
      id: "language_aphasia",
      prompt: "Language (naming, comprehension, fluency).",
      kind: "single",
      options: [
        { label: "Normal", points: 0 },
        { label: "Mild–moderate aphasia", points: 1 },
        { label: "Severe / global aphasia", points: 2 },
      ],
    },
    {
      id: "sensory_neglect",
      prompt: "Sensation and inattention/neglect.",
      kind: "single",
      options: [
        { label: "Normal", points: 0 },
        { label: "Mild sensory loss or single-modality neglect", points: 1 },
        { label: "Dense sensory loss or profound neglect", points: 2 },
      ],
    },
  ],
  bands: [
    { min: 0, max: 4, label: "Minor stroke", interpretation: "Low NIHSS. Often still eligible for thrombolysis if a disabling deficit (e.g. isolated aphasia or hemianopia) is present despite the low score." },
    { min: 5, max: 9, label: "Moderate stroke", interpretation: "Clear deficit. Assess for large-vessel occlusion; consider thrombectomy if a proximal clot is found within the window." },
    { min: 10, max: 16, label: "Severe stroke", interpretation: "Large territory likely involved. High likelihood of large-vessel occlusion — urgent vascular imaging and thrombectomy assessment. Higher haemorrhage risk with thrombolysis." },
  ],
};

// 6. GLOBAL: Glasgow Coma Scale
const gcs: ClinicalScale = {
  id: "glasgow_coma_scale",
  name: "Glasgow Coma Scale",
  abbreviation: "GCS",
  domain: "Consciousness / brainstem",
  // Brainstem/arousal structures most relevant to level of consciousness.
  regionIds: ["midbrain", "pons", "medulla_oblongata", "thalamus"],
  audience: "clinician",
  description:
    "The standard measure of impaired consciousness after brain injury, scoring best eye, verbal, and motor responses. Score ranges 3 (deep coma) to 15 (fully alert). GCS ≤ 8 defines coma and is the conventional threshold for intubation.",
  higherIsBetter: true,
  maxScore: 15,
  questions: [
    {
      id: "eye_opening",
      prompt: "Best eye-opening response.",
      kind: "single",
      options: [
        { label: "Spontaneous (4)", points: 4 },
        { label: "To speech (3)", points: 3 },
        { label: "To pain (2)", points: 2 },
        { label: "None (1)", points: 1 },
      ],
    },
    {
      id: "verbal",
      prompt: "Best verbal response.",
      kind: "single",
      options: [
        { label: "Oriented (5)", points: 5 },
        { label: "Confused (4)", points: 4 },
        { label: "Inappropriate words (3)", points: 3 },
        { label: "Incomprehensible sounds (2)", points: 2 },
        { label: "None (1)", points: 1 },
      ],
    },
    {
      id: "motor",
      prompt: "Best motor response.",
      kind: "single",
      options: [
        { label: "Obeys commands (6)", points: 6 },
        { label: "Localises to pain (5)", points: 5 },
        { label: "Withdraws from pain (4)", points: 4 },
        { label: "Abnormal flexion / decorticate (3)", points: 3 },
        { label: "Extension / decerebrate (2)", points: 2 },
        { label: "None (1)", points: 1 },
      ],
    },
  ],
  bands: [
    { min: 13, max: 15, label: "Mild impairment", interpretation: "Mild brain injury. Most recover fully, but monitor for deterioration — a falling GCS is more important than a single value." },
    { min: 9, max: 12, label: "Moderate impairment", interpretation: "Moderate injury requiring close observation and imaging. Risk of deterioration; ensure airway and frequent reassessment." },
    { min: 3, max: 8, label: "Coma / severe", interpretation: "GCS ≤ 8 defines coma. Airway is at risk — intubation is conventionally indicated. Urgent neurosurgical and critical-care involvement." },
  ],
};

// 7. GLOBAL: Brief MoCA-style cognitive screen
const briefMoca: ClinicalScale = {
  id: "brief_cognitive_moca",
  name: "Brief Cognitive Assessment (MoCA-style)",
  abbreviation: "BCA",
  domain: "Global cognition",
  regionIds: [], // global
  audience: "clinician",
  description:
    "A short multi-domain screen modelled on the Montreal Cognitive Assessment, sampling executive, memory, attention, language, and orientation. More sensitive to mild cognitive impairment than a basic orientation screen.",
  higherIsBetter: true,
  maxScore: 10,
  questions: [
    {
      id: "visuoexecutive",
      prompt: "Trail-making / cube copy (visuoexecutive).",
      kind: "single",
      options: [
        { label: "Both correct", points: 2 },
        { label: "One correct", points: 1 },
        { label: "Neither", points: 0 },
      ],
    },
    {
      id: "naming",
      prompt: "Names 3 low-frequency animals (e.g. lion, rhino, camel).",
      kind: "single",
      options: [
        { label: "All three", points: 1 },
        { label: "Fewer than three", points: 0 },
      ],
    },
    {
      id: "attention",
      prompt: "Serial 7s / digit span (attention).",
      kind: "single",
      options: [
        { label: "Accurate", points: 2 },
        { label: "1–2 errors", points: 1 },
        { label: "Multiple errors", points: 0 },
      ],
    },
    {
      id: "language_fluency",
      prompt: "Sentence repetition and phonemic fluency.",
      kind: "single",
      options: [
        { label: "Both intact", points: 2 },
        { label: "One impaired", points: 1 },
        { label: "Both impaired", points: 0 },
      ],
    },
    {
      id: "delayed_recall",
      prompt: "Delayed recall of 5 words.",
      kind: "single",
      options: [
        { label: "4–5 words", points: 2 },
        { label: "2–3 words", points: 1 },
        { label: "0–1 words", points: 0 },
      ],
    },
    {
      id: "orientation",
      prompt: "Orientation to time and place.",
      kind: "single",
      options: [
        { label: "Fully oriented", points: 1 },
        { label: "Any error", points: 0 },
      ],
    },
  ],
  bands: [
    { min: 9, max: 10, label: "Normal cognition", interpretation: "Within normal range. If complaints persist, consider formal neuropsychology — brief screens can miss subtle deficits in high-baseline individuals." },
    { min: 6, max: 8, label: "Possible mild cognitive impairment", interpretation: "Below the typical cut-off. Investigate reversible causes (depression, B12/thyroid, medication) and consider longitudinal follow-up." },
    { min: 0, max: 5, label: "Probable dementia-range impairment", interpretation: "Marked multi-domain deficit. Pursue dementia work-up: history from collateral, bloods, and structural imaging." },
  ],
};

// 8. REGION-SPECIFIC: Cerebellar ataxia (cerebellum)
const cerebellarAtaxia: ClinicalScale = {
  id: "cerebellar_ataxia_scale",
  name: "Cerebellar Ataxia Screen",
  abbreviation: "CAS",
  domain: "Coordination",
  regionIds: ["cerebellum"],
  audience: "clinician",
  description:
    "Bedside coordination testing (finger-nose, heel-shin, gait, rapid alternating movements) to detect and grade cerebellar dysfunction. NOTE: higher score = MORE ataxia.",
  higherIsBetter: false,
  maxScore: 8,
  questions: [
    {
      id: "finger_nose",
      prompt: "Finger-to-nose test (intention tremor / dysmetria).",
      kind: "single",
      options: [
        { label: "Accurate, no tremor", points: 0 },
        { label: "Mild dysmetria / tremor near target", points: 1 },
        { label: "Marked past-pointing", points: 2 },
      ],
    },
    {
      id: "heel_shin",
      prompt: "Heel-to-shin test.",
      kind: "single",
      options: [
        { label: "Smooth", points: 0 },
        { label: "Mild wobble off the shin", points: 1 },
        { label: "Cannot maintain track", points: 2 },
      ],
    },
    {
      id: "dysdiadochokinesia",
      prompt: "Rapid alternating movements (pronation/supination).",
      kind: "single",
      options: [
        { label: "Smooth and regular", points: 0 },
        { label: "Slow / clumsy", points: 1 },
        { label: "Irregular, breaks down", points: 2 },
      ],
    },
    {
      id: "gait",
      prompt: "Gait and tandem walking.",
      kind: "single",
      options: [
        { label: "Normal, can tandem walk", points: 0 },
        { label: "Broad-based, unsteady tandem", points: 1 },
        { label: "Cannot walk unaided", points: 2 },
      ],
    },
  ],
  bands: [
    { min: 0, max: 1, label: "No significant ataxia", interpretation: "Coordination essentially intact. If symptoms reported, retest with eyes closed to separate cerebellar from sensory (proprioceptive) ataxia." },
    { min: 2, max: 4, label: "Mild–moderate ataxia", interpretation: "Definite cerebellar signs. Localise: limb signs suggest a hemispheric lesion; prominent gait/truncal signs suggest a midline (vermian) lesion. Investigate for stroke, MS, alcohol, or tumour." },
    { min: 5, max: 8, label: "Severe ataxia", interpretation: "Disabling incoordination. Urgent imaging to exclude a posterior fossa lesion (cerebellar stroke or haemorrhage can cause life-threatening brainstem compression)." },
  ],
};

// 9. REGION-SPECIFIC: Visual field confrontation (occipital)
const visualField: ClinicalScale = {
  id: "visual_field_confrontation",
  name: "Visual Field Assessment (confrontation)",
  abbreviation: "VFA",
  domain: "Vision",
  regionIds: ["occipital_lobe", "cuneus", "lingual_gyrus", "occipital_pole"],
  audience: "clinician",
  description:
    "Confrontation testing of the visual fields to detect and localise field defects. The PATTERN of loss localises the lesion along the visual pathway from optic nerve to occipital cortex.",
  higherIsBetter: true,
  maxScore: 4,
  questions: [
    {
      id: "field_pattern",
      prompt: "Pattern of visual field loss on confrontation.",
      kind: "single",
      options: [
        { label: "Full fields, no defect", points: 4 },
        { label: "Homonymous quadrantanopia", points: 3 },
        { label: "Homonymous hemianopia (macular sparing)", points: 2 },
        { label: "Complete homonymous hemianopia", points: 1 },
        { label: "Bilateral field loss / cortical blindness", points: 0 },
      ],
    },
  ],
  bands: [
    { min: 4, max: 4, label: "Intact fields", interpretation: "No field defect detected. Confrontation is a screen only — refer for formal perimetry if a subtle defect is suspected." },
    { min: 2, max: 3, label: "Partial homonymous defect", interpretation: "A homonymous defect localises behind the chiasm. Quadrantanopia: 'pie in the sky' (upper) = temporal/Meyer's loop; lower = parietal radiation. Macular sparing suggests an occipital (PCA) lesion." },
    { min: 0, max: 1, label: "Dense / bilateral loss", interpretation: "Complete hemianopia implies a large retrochiasmal lesion. Bilateral loss with preserved pupil reflexes suggests cortical blindness (bilateral occipital injury) — check for Anton syndrome (denial of blindness)." },
  ],
};

// 10. REGION-SPECIFIC: Hemispatial neglect (parietal)
const neglectScreen: ClinicalScale = {
  id: "hemineglect_screen",
  name: "Hemispatial Neglect Screen",
  abbreviation: "HNS",
  domain: "Attention / spatial",
  regionIds: ["parietal_lobe", "inferior_parietal_lobule", "supramarginal_gyrus"],
  audience: "clinician",
  description:
    "Detects hemispatial neglect — failure to attend to one side of space (usually left, from a right parietal lesion) despite intact primary sensation. Uses line bisection, cancellation, and double simultaneous stimulation.",
  higherIsBetter: true,
  maxScore: 6,
  questions: [
    {
      id: "line_bisection",
      prompt: "Line bisection (marks the midpoint of a horizontal line).",
      kind: "single",
      options: [
        { label: "Near true centre", points: 2 },
        { label: "Mild rightward deviation", points: 1 },
        { label: "Marked deviation toward the lesion side", points: 0 },
      ],
    },
    {
      id: "cancellation",
      prompt: "Star/letter cancellation (crosses out all targets).",
      kind: "single",
      options: [
        { label: "All targets found", points: 2 },
        { label: "Misses a few on one side", points: 1 },
        { label: "Ignores an entire half of the page", points: 0 },
      ],
    },
    {
      id: "extinction",
      prompt: "Double simultaneous stimulation (extinction).",
      kind: "single",
      options: [
        { label: "Detects both sides", points: 2 },
        { label: "Inconsistent extinction", points: 1 },
        { label: "Consistently extinguishes one side", points: 0 },
      ],
    },
  ],
  bands: [
    { min: 5, max: 6, label: "No neglect", interpretation: "No evidence of spatial inattention. Extinction alone (with otherwise normal performance) can be a subtle early sign worth re-testing." },
    { min: 3, max: 4, label: "Mild neglect", interpretation: "Partial inattention to one hemispace, typically left-sided from a right inferior-parietal/TPJ lesion. Affects safety (e.g. bumping into doorframes) and rehabilitation; flag to OT." },
    { min: 0, max: 2, label: "Severe neglect", interpretation: "Profound hemispatial neglect. Often co-occurs with anosognosia (unawareness of deficit), which strongly worsens rehab prognosis. A right-hemisphere (non-dominant parietal) lesion is most likely." },
  ],
};

// 11. REGION-SPECIFIC: Frontal executive screen
const frontalExecutive: ClinicalScale = {
  id: "frontal_executive_screen",
  name: "Frontal Executive Screen",
  abbreviation: "FES",
  domain: "Executive function",
  regionIds: ["middle_frontal_gyrus", "superior_frontal_gyrus", "inferior_frontal_gyrus"],
  audience: "clinician",
  description:
    "Bedside frontal-lobe battery adapted from the FAB: go/no-go inhibition, Luria motor sequencing, verbal fluency, and abstraction. Detects dysexecutive syndrome from frontal lesions or frontotemporal dementia.",
  higherIsBetter: true,
  maxScore: 8,
  questions: [
    {
      id: "go_no_go",
      prompt: "Go/no-go inhibitory control ('tap once when I tap once, don't tap when I tap twice').",
      kind: "single",
      options: [
        { label: "Maintains the rule", points: 2 },
        { label: "Occasional errors", points: 1 },
        { label: "Cannot inhibit (echopraxia)", points: 0 },
      ],
    },
    {
      id: "luria",
      prompt: "Luria fist-edge-palm motor sequence.",
      kind: "single",
      options: [
        { label: "Smooth after demo", points: 2 },
        { label: "Hesitant / needs cueing", points: 1 },
        { label: "Cannot sequence / perseverates", points: 0 },
      ],
    },
    {
      id: "verbal_fluency",
      prompt: "Phonemic fluency (≥ words beginning with 'S' in 60s).",
      kind: "single",
      options: [
        { label: "≥ 11 words", points: 2 },
        { label: "6–10 words", points: 1 },
        { label: "≤ 5 words", points: 0 },
      ],
    },
    {
      id: "abstraction",
      prompt: "Abstraction (similarities, e.g. 'how are an apple and a banana alike?').",
      kind: "single",
      options: [
        { label: "Abstract category ('both fruit')", points: 2 },
        { label: "Concrete ('both have skin')", points: 1 },
        { label: "Fails / unrelated", points: 0 },
      ],
    },
  ],
  bands: [
    { min: 7, max: 8, label: "Executive function intact", interpretation: "No dysexecutive signs. If behavioural change is reported, consider that early frontal/behavioural-variant FTD can spare these bedside tests." },
    { min: 4, max: 6, label: "Mild dysexecutive pattern", interpretation: "Reduced inhibition, sequencing, or fluency. Suggests frontal-subcortical dysfunction (FTD, vascular, normal-pressure hydrocephalus). Correlate with personality/behavioural history." },
    { min: 0, max: 3, label: "Marked frontal dysfunction", interpretation: "Prominent perseveration, disinhibition, or stimulus-bound behaviour. Strongly suggests frontal-lobe pathology; pursue imaging and collateral behavioural history." },
  ],
};

// 12. REGION-SPECIFIC: Visuospatial / constructional (parietal)
const visuospatial: ClinicalScale = {
  id: "visuospatial_construction",
  name: "Visuospatial & Constructional Screen",
  abbreviation: "VCS",
  domain: "Visuospatial",
  regionIds: ["parietal_lobe", "superior_parietal_lobule"],
  audience: "clinician",
  description:
    "Clock drawing and figure copy to assess constructional ability and visuospatial planning — sensitive to parietal dysfunction and a practical early marker of Alzheimer's-type and vascular cognitive impairment.",
  higherIsBetter: true,
  maxScore: 6,
  questions: [
    {
      id: "clock_contour",
      prompt: "Clock drawing — contour and number placement.",
      kind: "single",
      options: [
        { label: "Closed circle, numbers evenly placed", points: 2 },
        { label: "Minor spacing errors", points: 1 },
        { label: "Disorganised / numbers crowded or missing", points: 0 },
      ],
    },
    {
      id: "clock_hands",
      prompt: "Clock drawing — hands set to '10 past 11'.",
      kind: "single",
      options: [
        { label: "Both hands correct", points: 2 },
        { label: "One hand wrong / 'pull' to the 10", points: 1 },
        { label: "Hands absent or meaningless", points: 0 },
      ],
    },
    {
      id: "figure_copy",
      prompt: "Intersecting-pentagons / cube copy.",
      kind: "single",
      options: [
        { label: "Accurate, 3D preserved", points: 2 },
        { label: "Distorted but recognisable", points: 1 },
        { label: "Fails to reproduce", points: 0 },
      ],
    },
  ],
  bands: [
    { min: 5, max: 6, label: "Normal construction", interpretation: "Visuospatial and constructional ability intact. A normal clock is reassuring but does not exclude focal deficits elsewhere." },
    { min: 3, max: 4, label: "Mild constructional difficulty", interpretation: "Subtle planning/spatial errors. Common in early Alzheimer's and parietal lesions; the clock 'pull' toward stimulus numbers can also suggest neglect." },
    { min: 0, max: 2, label: "Marked constructional apraxia", interpretation: "Severe breakdown of spatial construction, pointing to significant parietal dysfunction. Correlate with neglect testing and pursue cognitive work-up." },
  ],
};

// 13. REGION-SPECIFIC: Facial recognition / prosopagnosia (fusiform)
const faceRecognition: ClinicalScale = {
  id: "face_recognition_screen",
  name: "Facial Recognition Screen",
  abbreviation: "FRS",
  domain: "Visual recognition",
  regionIds: ["fusiform_gyrus"],
  audience: "clinician",
  description:
    "Screens for prosopagnosia — the inability to recognise faces — caused by fusiform face area dysfunction. Distinguishes a face-specific deficit from general visual or memory impairment.",
  higherIsBetter: true,
  maxScore: 6,
  questions: [
    {
      id: "famous_faces",
      prompt: "Recognises photographs of famous / familiar faces.",
      kind: "single",
      options: [
        { label: "Recognises readily", points: 2 },
        { label: "Recognises only with verbal cues", points: 1 },
        { label: "Cannot recognise any", points: 0 },
      ],
    },
    {
      id: "face_matching",
      prompt: "Matches two photographs of the same unfamiliar person.",
      kind: "single",
      options: [
        { label: "Accurate matching", points: 2 },
        { label: "Slow / inconsistent", points: 1 },
        { label: "Unable to match", points: 0 },
      ],
    },
    {
      id: "feature_voice",
      prompt: "Identifies people by voice or distinctive feature when face fails.",
      kind: "single",
      options: [
        { label: "Uses compensatory cues successfully", points: 2 },
        { label: "Partial benefit", points: 1 },
        { label: "Still cannot identify", points: 0 },
      ],
    },
  ],
  bands: [
    { min: 5, max: 6, label: "Face recognition intact", interpretation: "No evidence of prosopagnosia. Fusiform face processing appears preserved." },
    { min: 3, max: 4, label: "Mild face-processing difficulty", interpretation: "Reduced facial recognition partly rescued by voice/feature cues suggests a face-specific (apperceptive or associative) deficit rather than global memory loss." },
    { min: 0, max: 2, label: "Prosopagnosia pattern", interpretation: "Inability to recognise faces despite intact object recognition points to fusiform face area damage (commonly right or bilateral occipitotemporal, e.g. PCA stroke). Confirm with formal face-recognition testing." },
  ],
};

// 14. REGION-SPECIFIC: Emotional processing (amygdala)
const emotionProcessing: ClinicalScale = {
  id: "emotion_processing_screen",
  name: "Emotional Processing Screen",
  abbreviation: "EPS",
  domain: "Emotion / affect",
  regionIds: ["amygdala"],
  audience: "clinician",
  description:
    "Screens recognition of emotional facial expressions and threat — functions dependent on the amygdala. Impaired fear recognition is a classic sign of amygdala damage (e.g. Urbach-Wiethe disease, temporal lobe lesions).",
  higherIsBetter: true,
  maxScore: 6,
  questions: [
    {
      id: "fear_recognition",
      prompt: "Recognises fearful facial expressions.",
      kind: "single",
      options: [
        { label: "Reliably identifies fear", points: 2 },
        { label: "Confuses fear with surprise/other", points: 1 },
        { label: "Cannot identify fear", points: 0 },
      ],
    },
    {
      id: "emotion_range",
      prompt: "Recognises a range of emotions (happy, sad, angry, disgust).",
      kind: "single",
      options: [
        { label: "All recognised", points: 2 },
        { label: "Some confusion", points: 1 },
        { label: "Widespread misidentification", points: 0 },
      ],
    },
    {
      id: "threat_appraisal",
      prompt: "Appropriate appraisal of threatening scenarios / social caution.",
      kind: "single",
      options: [
        { label: "Normal caution", points: 2 },
        { label: "Mildly reduced", points: 1 },
        { label: "Abnormally trusting / fearless", points: 0 },
      ],
    },
  ],
  bands: [
    { min: 5, max: 6, label: "Emotion processing intact", interpretation: "Emotion recognition and threat appraisal within normal range." },
    { min: 3, max: 4, label: "Mild affective recognition deficit", interpretation: "Selective difficulty (often with fear) can be an early sign of amygdala or anterior-temporal dysfunction. Correlate with behavioural and social history." },
    { min: 0, max: 2, label: "Marked emotional-processing deficit", interpretation: "Impaired fear recognition with abnormal social fearlessness suggests bilateral amygdala involvement. Seen in some temporal lobe pathologies and behavioural-variant FTD." },
  ],
};

// 15. REGION-SPECIFIC: Depression screen (cingulate / prefrontal)
const depressionScreen: ClinicalScale = {
  id: "depression_screen_phq",
  name: "Depression Screen (PHQ-style)",
  abbreviation: "DPS",
  domain: "Mood / psychiatric",
  regionIds: ["cingulate_gyrus", "middle_frontal_gyrus"],
  audience: "clinician",
  description:
    "A brief mood screen adapted from the PHQ-9, sampling the core depressive symptoms over the past two weeks. NOTE: higher score = MORE symptom burden. Implicates the subgenual cingulate and prefrontal mood circuitry.",
  higherIsBetter: false,
  maxScore: 12,
  questions: [
    {
      id: "anhedonia",
      prompt: "Little interest or pleasure in doing things.",
      kind: "single",
      options: [
        { label: "Not at all", points: 0 },
        { label: "Several days", points: 1 },
        { label: "More than half the days", points: 2 },
        { label: "Nearly every day", points: 3 },
      ],
    },
    {
      id: "low_mood",
      prompt: "Feeling down, depressed, or hopeless.",
      kind: "single",
      options: [
        { label: "Not at all", points: 0 },
        { label: "Several days", points: 1 },
        { label: "More than half the days", points: 2 },
        { label: "Nearly every day", points: 3 },
      ],
    },
    {
      id: "sleep_energy",
      prompt: "Sleep disturbance and low energy.",
      kind: "single",
      options: [
        { label: "Not at all", points: 0 },
        { label: "Several days", points: 1 },
        { label: "More than half the days", points: 2 },
        { label: "Nearly every day", points: 3 },
      ],
    },
    {
      id: "self_worth",
      prompt: "Feeling bad about yourself / thoughts of self-harm.",
      kind: "single",
      options: [
        { label: "Not at all", points: 0 },
        { label: "Several days", points: 1 },
        { label: "More than half the days", points: 2 },
        { label: "Nearly every day", points: 3 },
      ],
    },
  ],
  bands: [
    { min: 0, max: 2, label: "Minimal symptoms", interpretation: "Below the screening threshold for depression. Provide general support; re-screen if circumstances change." },
    { min: 3, max: 6, label: "Mild–moderate symptoms", interpretation: "Positive screen. Assess functional impact and risk, and consider talking therapy or watchful waiting per local guidance." },
    { min: 7, max: 12, label: "Moderately severe–severe symptoms", interpretation: "High symptom burden. Assess suicide risk urgently. Any positive response on the self-harm item warrants immediate risk assessment regardless of total score." },
  ],
};

// 16. REGION-SPECIFIC: Cranial nerve bedside screen (brainstem)
const cranialNerveScreen: ClinicalScale = {
  id: "cranial_nerve_bedside_screen",
  name: "Cranial Nerve Bedside Screen",
  abbreviation: "CNBS",
  domain: "Cranial nerve / brainstem",
  regionIds: ["midbrain", "pons", "medulla_oblongata"],
  audience: "clinician",
  description:
    "A rapid bedside survey of the cranial nerves most vulnerable to focal brainstem and posterior fossa lesions. Covers extraocular movement (III, IV, VI), facial sensation and movement (V, VII), hearing and vestibular function (VIII), swallowing and phonation (IX, X), and tongue movement (XII). Pupillary reflexes and the corneal reflex are included as brainstem reflex arcs.",
  higherIsBetter: true,
  maxScore: 8,
  questions: [
    {
      id: "pupil_reflex",
      prompt: "Pupillary light reflex (direct and consensual), CN II afferent / CN III efferent.",
      kind: "single",
      options: [
        { label: "Brisk bilateral", points: 2 },
        { label: "Sluggish or unequal", points: 1 },
        { label: "Absent or fixed", points: 0 },
      ],
    },
    {
      id: "eom_gaze",
      prompt: "Extraocular movements (CN III, IV, VI) — full range, smooth pursuit.",
      kind: "single",
      options: [
        { label: "Full, conjugate", points: 2 },
        { label: "Restricted or nystagmus", points: 1 },
        { label: "Gaze palsy or diplopia", points: 0 },
      ],
    },
    {
      id: "facial_sensation_motor",
      prompt: "Facial sensation (CN V) and facial movement symmetry (CN VII).",
      kind: "single",
      options: [
        { label: "Both intact", points: 2 },
        { label: "One impaired", points: 1 },
        { label: "Both impaired", points: 0 },
      ],
    },
    {
      id: "bulbar_function",
      prompt: "Swallowing, gag reflex, voice quality (CN IX, X, XII).",
      kind: "single",
      options: [
        { label: "Normal voice, intact gag, safe swallow", points: 2 },
        { label: "Dysarthria or weak gag", points: 1 },
        { label: "Absent gag, dysphagia, dysphonia", points: 0 },
      ],
    },
  ],
  bands: [
    { min: 7, max: 8, label: "No significant cranial nerve deficit", interpretation: "Cranial nerve survey within normal limits." },
    { min: 4, max: 6, label: "Focal cranial nerve involvement", interpretation: "One or more cranial nerves impaired. Pattern helps localise: III±IV±VI = midbrain or cavernous sinus; V+VII = pons; IX+X+XII = medullary or jugular foramen pathology." },
    { min: 0, max: 3, label: "Multiple cranial nerve deficits / brainstem syndrome", interpretation: "Significant multi-nerve involvement suggesting a brainstem, posterior fossa, or skull-base lesion. Posterior circulation imaging urgent. Consider Miller Fisher syndrome if ophthalmoplegia, ataxia, and areflexia coexist." },
  ],
};

// 17. REGION-SPECIFIC: Autonomic & interoception (hypothalamus / insula)
const autonomicScreen: ClinicalScale = {
  id: "autonomic_interoception_screen",
  name: "Autonomic & Interoception Screen",
  abbreviation: "AIS",
  domain: "Autonomic / interoception",
  regionIds: ["hypothalamus", "insula"],
  audience: "clinician",
  description:
    "Screens for autonomic dysregulation and interoceptive dysfunction — functions mediated by the hypothalamus (homeostatic control: temperature, blood pressure, osmolality, hunger) and the insular cortex (heartbeat awareness, pain, visceral sensation). Relevant after hypothalamic lesions, insular stroke, and autonomic neuropathies.",
  higherIsBetter: true,
  maxScore: 8,
  questions: [
    {
      id: "bp_hr_regulation",
      prompt: "Blood pressure and heart rate stability (orthostatic, resting).",
      kind: "single",
      options: [
        { label: "Stable, no orthostatic drop", points: 2 },
        { label: "Mild orthostatic hypotension (>20 mmHg systolic drop)", points: 1 },
        { label: "Severe instability or autonomic crisis", points: 0 },
      ],
    },
    {
      id: "temperature_thermoregulation",
      prompt: "Temperature regulation — sweating, anhidrosis, fever without infection.",
      kind: "single",
      options: [
        { label: "Normal, appropriate sweating", points: 2 },
        { label: "Focal anhidrosis or hyperhidrosis", points: 1 },
        { label: "Widespread thermoregulatory failure", points: 0 },
      ],
    },
    {
      id: "visceral_interoception",
      prompt: "Visceral and pain interoception — heartbeat awareness, visceral sensation, appetite regulation.",
      kind: "single",
      options: [
        { label: "Intact heartbeat awareness, normal appetite cues", points: 2 },
        { label: "Blunted visceral sensation or disordered appetite", points: 1 },
        { label: "Unable to perceive visceral signals", points: 0 },
      ],
    },
    {
      id: "autonomic_bladder_bowel",
      prompt: "Bladder and bowel autonomic control.",
      kind: "single",
      options: [
        { label: "Normal continence and voiding", points: 2 },
        { label: "Urgency or mild retention", points: 1 },
        { label: "Incontinence or urinary retention requiring catheterisation", points: 0 },
      ],
    },
  ],
  bands: [
    { min: 7, max: 8, label: "Autonomic function intact", interpretation: "No clinically significant autonomic or interoceptive deficit detected." },
    { min: 4, max: 6, label: "Partial autonomic dysregulation", interpretation: "Focal autonomic signs. Orthostatic hypotension is common after insular stroke (right > left); hypothalamic involvement causes thermoregulatory failure and appetite/weight dysregulation." },
    { min: 0, max: 3, label: "Severe autonomic failure", interpretation: "Multi-system autonomic collapse. Consider hypothalamic mass, pontine haemorrhage, or severe autonomic neuropathy (Guillain-Barré, MSA, diabetic). Cardiovascular monitoring essential." },
  ],
};

export const clinicalScales: ClinicalScale[] = [
  miniCog,
  aphasiaScreen,
  verbalMemory,
  motorStrength,
  nihss,
  gcs,
  briefMoca,
  cerebellarAtaxia,
  visualField,
  neglectScreen,
  frontalExecutive,
  visuospatial,
  faceRecognition,
  emotionProcessing,
  depressionScreen,
  cranialNerveScreen,
  autonomicScreen,
];

export const clinicalScaleMap: Record<string, ClinicalScale> = Object.fromEntries(
  clinicalScales.map((s) => [s.id, s])
);

// Returns the scales relevant to a region: its region-specific scales first,
// then any global scales. Used by ClinicalToolsTab.
//
// When called in clinician mode, only scales whose audience is "clinician" or
// "both" are surfaced. (Curious mode shows games, not scales, so it filters them
// all out.)
export function scalesForRegion(
  regionId: string,
  mode: ToolsMode = "clinician"
): ClinicalScale[] {
  const visible = (s: ClinicalScale) =>
    mode === "clinician" && (s.audience === "clinician" || s.audience === "both");
  const specific = clinicalScales.filter((s) => s.regionIds.includes(regionId) && visible(s));
  const global = clinicalScales.filter((s) => s.regionIds.length === 0 && visible(s));
  return [...specific, ...global];
}

// Maps a total score to its interpretation band.
export function bandForScore(scale: ClinicalScale, score: number): ScoreBand | undefined {
  return scale.bands.find((b) => score >= b.min && score <= b.max);
}
