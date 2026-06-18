// TODO: verify anatomical accuracy before launch

export interface RuptureSite {
  location: string; // e.g. "MCA bifurcation (M1/M2 junction)"
  mechanism: string; // why it ruptures / occludes here
}

export interface StrokeTerritory {
  vesselId: string;
  vesselName: string;
  vesselAbbreviation: string;
  description: string; // one educational sentence about the vessel
  ruptureSites: RuptureSite[]; // common atherosclerosis / aneurysm sites
  corticalRegions: string[]; // mesh ids of cortical regions supplied
  deepRegions: string[]; // mesh ids of deep / subcortical regions supplied
  clinicalSyndromes: string[]; // expected deficits when this vessel is occluded
  relatedScaleIds: string[]; // clinical scale ids to auto-suggest (clinicalScales.ts)
}

// MCA — Middle Cerebral Artery
const mca: StrokeTerritory = {
  vesselId: "mca",
  vesselName: "Middle Cerebral Artery",
  vesselAbbreviation: "MCA",
  description:
    "The largest terminal branch of the internal carotid and the most commonly occluded cerebral vessel — it supplies the lateral surface of the hemisphere, including the face/arm motor and sensory cortex and (on the left) the language areas.",
  ruptureSites: [
    {
      location: "M1 origin (bifurcation from the internal carotid artery)",
      mechanism:
        "The MCA branches off the ICA at a sharp angle; the bifurcation is a classic site of atherosclerotic plaque and saccular aneurysm because flow divides and shear stress concentrates here.",
    },
    {
      location: "MCA bifurcation / trifurcation (M1 → M2/M3 in the Sylvian fissure)",
      mechanism:
        "As the MCA turns sharply to enter the Sylvian fissure, laminar flow breaks down into turbulence at the branch point, accelerating atherosclerosis and aneurysm formation.",
    },
    {
      location: "Lenticulostriate origins (small penetrators off the M1 segment)",
      mechanism:
        "These tiny perforators come off M1 at near-right angles and bear full systemic pressure; chronic hypertension drives lipohyalinosis here (deep/lacunar strokes).",
    },
  ],
  corticalRegions: [
    "precentral_gyrus",
    "postcentral_gyrus",
    "superior_frontal_gyrus",
    "middle_frontal_gyrus",
    "inferior_frontal_gyrus",
    "superior_temporal_gyrus",
    "middle_temporal_gyrus",
    "supramarginal_gyrus",
    "angular_gyrus",
    "insula",
  ],
  deepRegions: ["caudate_nucleus", "putamen", "globus_pallidus"],
  clinicalSyndromes: [
    "Contralateral hemiplegia, arm and face affected more than leg",
    "Contralateral hemisensory loss",
    "Contralateral homonymous hemianopia",
    "Aphasia (left/dominant MCA — Broca's, Wernicke's, or global)",
    "Hemineglect and anosognosia (right/non-dominant MCA)",
  ],
  relatedScaleIds: ["nihss_simplified", "motor_strength_grade", "aphasia_bedside_screen", "hemineglect_screen"],
};

// ACA — Anterior Cerebral Artery
const aca: StrokeTerritory = {
  vesselId: "aca",
  vesselName: "Anterior Cerebral Artery",
  vesselAbbreviation: "ACA",
  description:
    "Sweeps over the medial surface of the frontal and parietal lobes, supplying the leg area of the motor/sensory cortex and the anterior corpus callosum.",
  ruptureSites: [
    {
      location: "Anterior communicating artery (AComA) junction",
      mechanism:
        "The single most common site of intracranial saccular aneurysm — flow from both A1 segments collides at the AComA, producing high haemodynamic stress on a thin-walled junction.",
    },
    {
      location: "A2 segment curving over the genu of the corpus callosum",
      mechanism:
        "The vessel makes a tight bend around the corpus callosum; the curve concentrates wall stress and is prone to atherosclerosis.",
    },
  ],
  corticalRegions: [
    "paracentral_lobule",
    "superior_frontal_gyrus",
    "cingulate_gyrus",
    "corpus_callosum",
  ],
  deepRegions: [],
  clinicalSyndromes: [
    "Contralateral weakness of the LEG (arm and face relatively spared)",
    "Abulia / akinetic mutism (reduced initiation and motivation)",
    "Urinary incontinence",
    "Corpus callosum disconnection signs (e.g. left-hand apraxia / alien limb)",
  ],
  relatedScaleIds: ["nihss_simplified", "motor_strength_grade", "frontal_executive_screen"],
};

// PCA — Posterior Cerebral Artery
const pca: StrokeTerritory = {
  vesselId: "pca",
  vesselName: "Posterior Cerebral Artery",
  vesselAbbreviation: "PCA",
  description:
    "The terminal branch of the basilar artery — supplies the occipital (visual) cortex, the inferomedial temporal lobe, and (via its perforators) the thalamus and hippocampus.",
  ruptureSites: [
    {
      location: "PCA origin at the basilar tip (basilar apex)",
      mechanism:
        "The second most common intracranial aneurysm site: both PCA origins and both superior cerebellar arteries arise at the basilar apex, creating a complex, high-stress flow junction.",
    },
    {
      location: "P1/P2 junction (around the midbrain in the ambient cistern)",
      mechanism:
        "The PCA curves around the midbrain here; the bend disrupts laminar flow and is a focus of atherosclerosis and perforator (thalamoperforator) disease.",
    },
  ],
  corticalRegions: [
    "cuneus",
    "lingual_gyrus",
    "lateral_occipital_cortex",
    "occipital_pole",
    "fusiform_gyrus",
    "inferior_temporal_gyrus",
  ],
  deepRegions: ["thalamus", "hippocampus", "parahippocampal_gyrus"],
  clinicalSyndromes: [
    "Contralateral homonymous hemianopia (macular sparing if cortex only)",
    "Thalamic (Dejerine-Roussy) syndrome — contralateral pain & temperature loss, later central pain",
    "Amnesia (hippocampal / medial temporal involvement)",
    "Alexia without agraphia (left PCA + splenium of corpus callosum)",
  ],
  relatedScaleIds: ["nihss_simplified", "visual_field_confrontation", "verbal_memory_recall", "face_recognition_screen"],
};

// PICA / Vertebral — Posterior Inferior Cerebellar Artery
const pica: StrokeTerritory = {
  vesselId: "pica",
  vesselName: "Posterior Inferior Cerebellar Artery",
  vesselAbbreviation: "PICA",
  description:
    "The largest branch of the vertebral artery — supplies the lateral medulla and the inferior surface of the cerebellum. Its occlusion produces the classic lateral medullary (Wallenberg) syndrome.",
  ruptureSites: [
    {
      location: "PICA origin from the vertebral artery (V4 segment)",
      mechanism:
        "The vertebral artery makes an acute upward turn as it pierces the dura to become V4; this mechanical stress point is prone to dissection and atherosclerosis at the PICA origin.",
    },
    {
      location: "PICA loop around the lateral medulla",
      mechanism:
        "The artery curves tightly around the medulla, and flow at the curve favours atherosclerotic narrowing — the anatomical basis of lateral medullary infarction.",
    },
  ],
  corticalRegions: [],
  deepRegions: ["cerebellum", "medulla_oblongata"],
  clinicalSyndromes: [
    "Wallenberg (lateral medullary) syndrome",
    "Ipsilateral facial sensory loss with contralateral body sensory loss (crossed sensory loss)",
    "Dysphagia and dysarthria (nucleus ambiguus)",
    "Ipsilateral Horner's syndrome",
    "Vertigo, nystagmus, and ipsilateral cerebellar ataxia",
  ],
  relatedScaleIds: ["nihss_simplified", "cerebellar_ataxia_scale", "glasgow_coma_scale"],
};

// Basilar artery (and perforators)
const basilar: StrokeTerritory = {
  vesselId: "basilar",
  vesselName: "Basilar Artery",
  vesselAbbreviation: "BA",
  description:
    "Formed by the union of the two vertebral arteries, it runs up the front of the pons and supplies the pons and midbrain via paramedian perforators before splitting into the two PCAs at its tip.",
  ruptureSites: [
    {
      location: "Mid-basilar segment",
      mechanism:
        "A long, straight, high-flow vessel particularly prone to atherosclerosis and lipohyalinosis of its small paramedian perforators — the substrate for pontine strokes.",
    },
    {
      location: "Basilar tip (basilar apex)",
      mechanism:
        "A complex bifurcation where both PCAs and SCAs arise; high turbulence makes it a common aneurysm site and the source of 'top of the basilar' embolic syndromes.",
    },
  ],
  corticalRegions: [],
  deepRegions: ["pons", "midbrain"],
  clinicalSyndromes: [
    "Locked-in syndrome (bilateral ventral pontine infarct — quadriplegia with preserved consciousness and vertical gaze)",
    "One-and-a-half syndrome (unilateral pontine tegmentum)",
    "Weber syndrome (midbrain — ipsilateral CN III palsy with contralateral hemiplegia)",
    "'Top of the basilar' syndrome (midbrain, thalamic, and bilateral occipital signs)",
  ],
  relatedScaleIds: ["nihss_simplified", "glasgow_coma_scale"],
};

// Lenticulostriate (MCA perforators — small vessel / lacunar)
const lenticulostriate: StrokeTerritory = {
  vesselId: "lenticulostriate",
  vesselName: "Lenticulostriate Arteries",
  vesselAbbreviation: "LSA",
  description:
    "Tiny penetrating end-arteries off the proximal MCA (and nearby perforators) that supply the deep grey nuclei and internal capsule. They are the primary site of hypertensive lacunar infarct and intracerebral haemorrhage.",
  ruptureSites: [
    {
      location: "Penetrator walls (deep grey nuclei, esp. the putamen)",
      mechanism:
        "These vessels branch at near-right angles from large arteries and receive systemic pressure without attenuation. Chronic hypertension causes lipohyalinosis and fibrinoid necrosis of their walls — they do not atherosclerose like large vessels but rupture (the putamen is the single most common site of hypertensive haemorrhage).",
    },
  ],
  corticalRegions: [],
  deepRegions: ["caudate_nucleus", "putamen", "globus_pallidus", "thalamus"],
  clinicalSyndromes: [
    "Pure motor hemiplegia (classic lacunar syndrome)",
    "Pure sensory stroke (thalamic lacune)",
    "Ataxic hemiparesis",
    "Dysarthria–clumsy hand syndrome",
  ],
  relatedScaleIds: ["nihss_simplified", "motor_strength_grade"],
};

// Anatomical adjacency map: regions sharing a sulcal border, used to compute penumbra
export const REGION_ADJACENCY: Record<string, string[]> = {
  // Frontal
  precentral_gyrus:         ["postcentral_gyrus", "superior_frontal_gyrus", "middle_frontal_gyrus", "paracentral_lobule", "insula"],
  superior_frontal_gyrus:   ["middle_frontal_gyrus", "precentral_gyrus", "paracentral_lobule", "cingulate_gyrus"],
  middle_frontal_gyrus:     ["superior_frontal_gyrus", "inferior_frontal_gyrus", "precentral_gyrus"],
  inferior_frontal_gyrus:   ["middle_frontal_gyrus", "superior_temporal_gyrus", "insula"],
  paracentral_lobule:       ["precentral_gyrus", "postcentral_gyrus", "superior_frontal_gyrus", "cingulate_gyrus"],
  // Parietal
  postcentral_gyrus:        ["precentral_gyrus", "superior_parietal_lobule", "inferior_parietal_lobule", "paracentral_lobule"],
  superior_parietal_lobule: ["postcentral_gyrus", "inferior_parietal_lobule", "precuneus"],
  inferior_parietal_lobule: ["postcentral_gyrus", "superior_parietal_lobule", "supramarginal_gyrus", "angular_gyrus"],
  supramarginal_gyrus:      ["inferior_parietal_lobule", "angular_gyrus", "superior_temporal_gyrus"],
  angular_gyrus:            ["supramarginal_gyrus", "inferior_parietal_lobule", "middle_temporal_gyrus", "precuneus"],
  precuneus:                ["superior_parietal_lobule", "angular_gyrus", "cingulate_gyrus", "cuneus"],
  // Temporal
  superior_temporal_gyrus:  ["middle_temporal_gyrus", "transverse_temporal_gyrus", "supramarginal_gyrus", "inferior_frontal_gyrus", "insula"],
  middle_temporal_gyrus:    ["superior_temporal_gyrus", "inferior_temporal_gyrus", "angular_gyrus", "lateral_occipital_cortex"],
  inferior_temporal_gyrus:  ["middle_temporal_gyrus", "fusiform_gyrus", "parahippocampal_gyrus", "lateral_occipital_cortex"],
  transverse_temporal_gyrus:["superior_temporal_gyrus", "insula"],
  insula:                   ["superior_temporal_gyrus", "inferior_frontal_gyrus", "transverse_temporal_gyrus", "precentral_gyrus"],
  // Occipital
  cuneus:                   ["lingual_gyrus", "precuneus", "lateral_occipital_cortex", "occipital_pole"],
  lingual_gyrus:            ["cuneus", "fusiform_gyrus", "parahippocampal_gyrus", "occipital_pole"],
  lateral_occipital_cortex: ["cuneus", "middle_temporal_gyrus", "inferior_temporal_gyrus", "occipital_pole"],
  occipital_pole:           ["cuneus", "lingual_gyrus", "lateral_occipital_cortex"],
  fusiform_gyrus:           ["inferior_temporal_gyrus", "lingual_gyrus", "parahippocampal_gyrus"],
  // Limbic / medial
  cingulate_gyrus:          ["superior_frontal_gyrus", "paracentral_lobule", "precuneus", "corpus_callosum"],
  hippocampus:              ["parahippocampal_gyrus", "amygdala", "fornix"],
  parahippocampal_gyrus:    ["hippocampus", "fusiform_gyrus", "inferior_temporal_gyrus", "lingual_gyrus", "amygdala"],
  amygdala:                 ["hippocampus", "parahippocampal_gyrus"],
  fornix:                   ["hippocampus", "hypothalamus"],
  corpus_callosum:          ["cingulate_gyrus", "superior_frontal_gyrus"],
  // Deep nuclei
  caudate_nucleus:          ["putamen", "thalamus"],
  putamen:                  ["caudate_nucleus", "globus_pallidus"],
  globus_pallidus:          ["putamen", "thalamus"],
  thalamus:                 ["caudate_nucleus", "globus_pallidus", "hypothalamus", "midbrain"],
  hypothalamus:             ["thalamus", "fornix"],
  // Brainstem / cerebellum
  midbrain:                 ["thalamus", "pons"],
  pons:                     ["midbrain", "medulla_oblongata", "cerebellum"],
  medulla_oblongata:        ["pons", "cerebellum"],
  cerebellum:               ["pons", "medulla_oblongata"],
};

// Returns the penumbra for a stroke: regions that are BOTH anatomically adjacent
// to the core infarct AND within the same vessel's supply territory.
// This mirrors clinical reality — the penumbra is the thin border zone of
// ischaemic but salvageable tissue immediately surrounding the core, maintained
// by collateral flow. The rest of the vessel territory is perfused normally.
export function penumbraForStroke(
  coreRegionId: string,
  vessel: StrokeTerritory
): string[] {
  const territorySet = new Set([...vessel.corticalRegions, ...vessel.deepRegions]);
  const neighbors = REGION_ADJACENCY[coreRegionId] ?? [];
  return neighbors.filter((n) => n !== coreRegionId && territorySet.has(n));
}

// All territories in one array, then indexed by vesselId for O(1) lookup.
export const strokeTerritories: StrokeTerritory[] = [
  mca,
  aca,
  pca,
  pica,
  basilar,
  lenticulostriate,
];

export const strokeTerritoryMap: Record<string, StrokeTerritory> = Object.fromEntries(
  strokeTerritories.map((t) => [t.vesselId, t])
);

// Returns the vessel whose territory (cortical OR deep) includes `regionId`.
// Some deep regions are supplied by more than one vessel in this model (e.g. the
// putamen is in both MCA and lenticulostriate). When that happens we return the
// vessel with the SMALLEST total territory — the most specific attribution. For
// the deep grey nuclei that resolves to the lenticulostriate (lacunar) vessel,
// which is the medically precise source of a deep stroke there.
export function vesselForRegion(regionId: string): StrokeTerritory | undefined {
  const candidates = strokeTerritories.filter(
    (t) => t.corticalRegions.includes(regionId) || t.deepRegions.includes(regionId)
  );
  if (candidates.length === 0) return undefined;
  return candidates.sort(
    (a, b) =>
      a.corticalRegions.length + a.deepRegions.length -
      (b.corticalRegions.length + b.deepRegions.length)
  )[0];
}
