// Three clinical stages, mapped to the slider positions 1 / 2 / 3.
export type DiseaseStage = 1 | 2 | 3; // early / moderate / severe

// The four visual languages of pathology. Each maps to a colour + pulse in
// DiseaseBrain.tsx. They are deliberately distinct so a glance tells you the
// kind of damage: shrinking (atrophy), screaming (hyperactivity), dimming
// (hypoactivity), or burning out (degeneration).
export type PathologyEffect =
  | "atrophy"        // grey-brown desaturation, very slow breathing pulse
  | "hyperactivity"  // bright red/orange, fast urgent pulse
  | "hypoactivity"   // cool steel-blue, sluggish dim pulse
  | "degeneration";  // amber-orange targeted loss, medium decay pulse

export interface RegionPathology {
  regionId: string;             // must match GLB mesh name
  effect: PathologyEffect;
  stageThreshold: DiseaseStage; // first stage at which this region shows the effect
  intensity: number;            // 0–1 relative severity at full stage
}

export interface Disease {
  id: string;
  name: string;
  shortName: string;   // for the bar pill: "ALZ", "HD", etc.
  colour: string;      // UI accent for the bar pill and panel header
  tagline: string;     // one evocative sentence shown in the panel header
  stageLabels: [string, string, string]; // labels for stages 1, 2, 3
  description: string; // 2–3 sentence educational description
  regions: RegionPathology[];
  relatedPathwayIds: string[]; // for future linking
  // When set, opening this disease auto-applies a clip cut so the deep affected
  // structures are visible without the user manually opening one. Restored on close.
  autoClip?: { mode: "axial" | "sagittal"; offset: number };
}

export const diseases: Disease[] = [
  // Alzheimer's Disease
  // Braak staging: medial temporal (hippocampus) first → parietal/temporal
  // association cortex → frontal. Atrophy throughout — the brain is shrinking.
  {
    id: "alzheimers",
    name: "Alzheimer's Disease",
    shortName: "ALZ",
    colour: "#8B7355",
    tagline: "Memory dissolves from the inside out, starting where new memories are born.",
    stageLabels: ["Early", "Moderate", "Severe"],
    description:
      "A progressive neurodegenerative disease driven by amyloid plaques and tau tangles. Atrophy begins in the hippocampus and entorhinal cortex, then spreads through the parietal and temporal association cortex before reaching the frontal lobes. The spreading pattern mirrors Braak staging and tracks the descent from forgetfulness to global cognitive collapse.",
    relatedPathwayIds: ["papez_circuit", "default_mode", "basal_forebrain_cholinergic"],
    autoClip: { mode: "sagittal", offset: 0.05 },
    regions: [
      // Stage 1 — medial temporal memory core
      { regionId: "hippocampus",            effect: "atrophy", stageThreshold: 1, intensity: 0.7 },
      { regionId: "parahippocampal_gyrus",  effect: "atrophy", stageThreshold: 1, intensity: 0.6 },
      { regionId: "fornix",                 effect: "atrophy", stageThreshold: 1, intensity: 0.5 },
      // Stage 2 — parietal / temporal association cortex
      { regionId: "angular_gyrus",          effect: "atrophy", stageThreshold: 2, intensity: 0.8 },
      { regionId: "precuneus",              effect: "atrophy", stageThreshold: 2, intensity: 0.7 },
      { regionId: "middle_temporal_gyrus",  effect: "atrophy", stageThreshold: 2, intensity: 0.6 },
      { regionId: "inferior_temporal_gyrus",effect: "atrophy", stageThreshold: 2, intensity: 0.5 },
      // Stage 3 — frontal spread
      { regionId: "middle_frontal_gyrus",   effect: "atrophy", stageThreshold: 3, intensity: 0.8 },
      { regionId: "superior_frontal_gyrus", effect: "atrophy", stageThreshold: 3, intensity: 0.7 },
      { regionId: "cingulate_gyrus",        effect: "atrophy", stageThreshold: 3, intensity: 0.6 },
      { regionId: "superior_parietal_lobule",effect: "atrophy",stageThreshold: 3, intensity: 0.7 },
    ],
  },

  // Huntington's Disease
  // Striatal degeneration — caudate first (the "butterfly" atrophy on imaging),
  // then putamen and pallidum, then cortex.
  {
    id: "huntingtons",
    name: "Huntington's Disease",
    shortName: "HD",
    colour: "#C0392B",
    tagline: "An inherited mutation hollows out the striatum, unleashing involuntary movement.",
    stageLabels: ["Early", "Moderate", "Severe"],
    description:
      "An autosomal-dominant disorder caused by a CAG-repeat expansion in the huntingtin gene. Medium spiny neurons of the caudate nucleus degenerate first, producing the characteristic 'butterfly' dilation of the lateral ventricles on imaging, before the putamen, pallidum, and finally the frontal cortex are consumed. The result is chorea, cognitive decline, and psychiatric disturbance.",
    relatedPathwayIds: ["nigrostriatal", "bg_direct", "bg_indirect", "mesolimbic", "dentatothalamocortical"],
    autoClip: { mode: "axial", offset: 0.15 },
    regions: [
      // Stage 1 — caudate epicentre
      { regionId: "caudate_nucleus",        effect: "degeneration", stageThreshold: 1, intensity: 0.9 },
      { regionId: "putamen",                effect: "degeneration", stageThreshold: 1, intensity: 0.6 },
      // Stage 2 — pallidum + thalamus
      { regionId: "globus_pallidus",        effect: "degeneration", stageThreshold: 2, intensity: 0.7 },
      { regionId: "thalamus",               effect: "degeneration", stageThreshold: 2, intensity: 0.4 },
      // Stage 3 — cortical spread
      { regionId: "middle_frontal_gyrus",   effect: "atrophy",      stageThreshold: 3, intensity: 0.5 },
      { regionId: "superior_frontal_gyrus", effect: "atrophy",      stageThreshold: 3, intensity: 0.4 },
      { regionId: "cingulate_gyrus",        effect: "atrophy",      stageThreshold: 3, intensity: 0.5 },
    ],
  },

  // ADHD
  // Developmental hypoactivation of prefrontal–striatal–cerebellar circuits.
  // Nothing is dying here — the network is under-driven and maturationally delayed.
  {
    id: "adhd",
    name: "ADHD",
    shortName: "ADHD",
    colour: "#2980B9",
    tagline: "The brain's executive brakes run quiet — attention and impulse control under-powered.",
    stageLabels: ["Mild", "Moderate", "Marked"],
    description:
      "A neurodevelopmental condition marked by reduced volume and under-activation across the prefrontal cortex, anterior cingulate, striatum, and cerebellum. Rather than tissue death, these regions show delayed maturation and hypofunction of the dopaminergic control network. The downstream effect is impaired sustained attention, response inhibition, and self-regulation.",
    relatedPathwayIds: ["mesocortical", "default_mode", "central_executive_network"],
    regions: [
      // Stage 1 — prefrontal control + ACC
      { regionId: "middle_frontal_gyrus",   effect: "hypoactivity", stageThreshold: 1, intensity: 0.6 },
      { regionId: "cingulate_gyrus",        effect: "hypoactivity", stageThreshold: 1, intensity: 0.5 },
      // Stage 2 — broader prefrontal + striatal + cerebellar
      { regionId: "superior_frontal_gyrus", effect: "hypoactivity", stageThreshold: 2, intensity: 0.5 },
      { regionId: "caudate_nucleus",        effect: "hypoactivity", stageThreshold: 2, intensity: 0.6 },
      { regionId: "cerebellum",             effect: "hypoactivity", stageThreshold: 2, intensity: 0.4 },
      // Stage 3 — full network
      { regionId: "inferior_frontal_gyrus", effect: "hypoactivity", stageThreshold: 3, intensity: 0.5 },
      { regionId: "thalamus",               effect: "hypoactivity", stageThreshold: 3, intensity: 0.4 },
      { regionId: "putamen",                effect: "hypoactivity", stageThreshold: 3, intensity: 0.3 },
    ],
  },

  // Schizophrenia
  // The most visually complex: grey-matter loss (atrophy) coexisting with
  // aberrant temporal/insular hyperactivation (positive symptoms) and prefrontal
  // hypofunction (negative/cognitive symptoms).
  {
    id: "schizophrenia",
    name: "Schizophrenia",
    shortName: "SCZ",
    colour: "#8E44AD",
    tagline: "Signal and silence at once — temporal cortex over-fires while the frontal lobe goes quiet.",
    stageLabels: ["Prodrome", "Active", "Chronic"],
    description:
      "A chronic psychotic disorder combining progressive grey-matter loss with a striking split in activity: aberrant hyperactivation of the superior temporal gyrus and insula drives positive symptoms such as auditory hallucinations, while dorsolateral prefrontal hypofunction produces the negative and cognitive symptoms. Hippocampal and thalamic atrophy accompany disease progression.",
    relatedPathwayIds: ["mesolimbic", "mesocortical", "arcuate_fasciculus"],
    autoClip: { mode: "sagittal", offset: 0.05 },
    regions: [
      // Stage 1 — temporal over-drive + prefrontal under-drive
      { regionId: "superior_temporal_gyrus",effect: "hyperactivity",stageThreshold: 1, intensity: 0.7 },
      { regionId: "middle_frontal_gyrus",   effect: "hypoactivity", stageThreshold: 1, intensity: 0.6 },
      // Stage 2 — limbic/thalamic atrophy + wider prefrontal loss
      { regionId: "hippocampus",            effect: "atrophy",      stageThreshold: 2, intensity: 0.6 },
      { regionId: "thalamus",               effect: "atrophy",      stageThreshold: 2, intensity: 0.5 },
      { regionId: "inferior_frontal_gyrus", effect: "hypoactivity", stageThreshold: 2, intensity: 0.5 },
      // Stage 3 — chronic atrophy + insular over-drive
      { regionId: "superior_frontal_gyrus", effect: "atrophy",      stageThreshold: 3, intensity: 0.5 },
      { regionId: "angular_gyrus",          effect: "atrophy",      stageThreshold: 3, intensity: 0.4 },
      { regionId: "insula",                 effect: "hyperactivity",stageThreshold: 3, intensity: 0.5 },
    ],
  },

  // Parkinson's Disease
  // Dopaminergic degeneration — substantia nigra (within the midbrain) first,
  // then the striatum it projects to.
  {
    id: "parkinsons",
    name: "Parkinson's Disease",
    shortName: "PD",
    colour: "#E67E22",
    tagline: "The brain's dopamine engine burns out, and movement slows to a tremor.",
    stageLabels: ["Early", "Moderate", "Advanced"],
    description:
      "A movement disorder caused by the degeneration of dopaminergic neurons in the substantia nigra of the midbrain. As dopamine input to the striatum collapses, the basal ganglia motor loop falls out of balance, producing bradykinesia, rigidity, and the classic resting tremor. Later stages spread to wider striatal and limbic circuits, adding cognitive and autonomic features.",
    relatedPathwayIds: ["nigrostriatal", "bg_direct", "bg_indirect", "dentatothalamocortical"],
    autoClip: { mode: "axial", offset: 0.05 },
    regions: [
      // Stage 1 — substantia nigra (midbrain) epicentre
      { regionId: "midbrain",               effect: "degeneration", stageThreshold: 1, intensity: 0.9 },
      // Stage 2 — striatal denervation
      { regionId: "putamen",                effect: "degeneration", stageThreshold: 2, intensity: 0.8 },
      { regionId: "globus_pallidus",        effect: "degeneration", stageThreshold: 2, intensity: 0.6 },
      // Stage 3 — wider striatal/limbic spread
      { regionId: "caudate_nucleus",        effect: "degeneration", stageThreshold: 3, intensity: 0.5 },
      { regionId: "thalamus",               effect: "degeneration", stageThreshold: 3, intensity: 0.4 },
      { regionId: "cingulate_gyrus",        effect: "hypoactivity", stageThreshold: 3, intensity: 0.4 },
    ],
  },

  // Major Depression
  // The limbic signature: hippocampal atrophy + amygdala hyperactivity +
  // prefrontal hypofunction. A brain caught between an over-firing alarm and a
  // dimmed control centre.
  {
    id: "depression",
    name: "Major Depression",
    shortName: "MDD",
    colour: "#2C3E7A",
    tagline: "An over-firing amygdala and a dimmed prefrontal cortex tip mood into the dark.",
    stageLabels: ["Mild", "Moderate", "Severe"],
    description:
      "Major depressive disorder reflects a dysregulated limbic–cortical balance: the amygdala becomes hyperactive while the prefrontal cortex that normally restrains it goes hypofunctional. Chronic stress and elevated cortisol drive hippocampal atrophy and suppress neurogenesis, while subgenual cingulate dysfunction sustains the negative mood. The result is persistent low mood, anhedonia, and cognitive slowing.",
    relatedPathwayIds: ["fear_circuit", "papez_circuit", "default_mode", "serotonergic", "hpa_axis"],
    autoClip: { mode: "sagittal", offset: 0.05 },
    regions: [
      // Stage 1 — limbic alarm + cingulate suppression
      { regionId: "amygdala",               effect: "hyperactivity",stageThreshold: 1, intensity: 0.8 },
      { regionId: "cingulate_gyrus",        effect: "hypoactivity", stageThreshold: 1, intensity: 0.6 },
      // Stage 2 — hippocampal atrophy + prefrontal hypofunction
      { regionId: "hippocampus",            effect: "atrophy",      stageThreshold: 2, intensity: 0.6 },
      { regionId: "middle_frontal_gyrus",   effect: "hypoactivity", stageThreshold: 2, intensity: 0.7 },
      // Stage 3 — wider prefrontal + hypothalamic stress axis
      { regionId: "superior_frontal_gyrus", effect: "hypoactivity", stageThreshold: 3, intensity: 0.6 },
      { regionId: "hypothalamus",           effect: "hyperactivity",stageThreshold: 3, intensity: 0.5 },
      { regionId: "parahippocampal_gyrus",  effect: "atrophy",      stageThreshold: 3, intensity: 0.5 },
    ],
  },

  // PTSD
  // The amygdala is screaming (intensity 1.0 from stage 1), the hippocampus is
  // shrinking, and the anterior cingulate that should suppress fear is silenced.
  {
    id: "ptsd",
    name: "Post-Traumatic Stress Disorder",
    shortName: "PTSD",
    colour: "#C0392B",
    tagline: "The amygdala is screaming and the brakes have failed — fear with no off-switch.",
    stageLabels: ["Acute", "Established", "Chronic"],
    description:
      "PTSD is defined by a hyperactive amygdala that fires intense fear responses to trauma-linked cues, combined with a hippocampus too atrophied to place those memories in safe context. The anterior cingulate and medial prefrontal cortex that should suppress the fear response are hypofunctional, so extinction fails and the patient remains in a state of perpetual threat vigilance.",
    relatedPathwayIds: ["fear_circuit", "papez_circuit", "default_mode"],
    autoClip: { mode: "sagittal", offset: 0.05 },
    regions: [
      // Stage 1 — amygdala maxed out + hippocampal atrophy
      { regionId: "amygdala",               effect: "hyperactivity",stageThreshold: 1, intensity: 1.0 },
      { regionId: "hippocampus",            effect: "atrophy",      stageThreshold: 1, intensity: 0.5 },
      // Stage 2 — cingulate suppression + medial temporal atrophy
      { regionId: "cingulate_gyrus",        effect: "hypoactivity", stageThreshold: 2, intensity: 0.7 },
      { regionId: "parahippocampal_gyrus",  effect: "atrophy",      stageThreshold: 2, intensity: 0.5 },
      // Stage 3 — medial prefrontal silencing + insular/hypothalamic over-drive
      { regionId: "superior_frontal_gyrus", effect: "hypoactivity", stageThreshold: 3, intensity: 0.5 },
      { regionId: "insula",                 effect: "hyperactivity",stageThreshold: 3, intensity: 0.6 },
      { regionId: "hypothalamus",           effect: "hyperactivity",stageThreshold: 3, intensity: 0.4 },
    ],
  },

  // Multiple Sclerosis
  // Autoimmune demyelination — corpus callosum and periventricular white matter
  // first, then brainstem, cerebellum, and cortex as axonal loss accumulates.
  {
    id: "ms",
    name: "Multiple Sclerosis",
    shortName: "MS",
    colour: "#5B9BC8",
    tagline: "The brain's insulation stripped away — every signal delayed, distorted, or lost.",
    stageLabels: ["Relapsing-Remitting", "Secondary Progressive", "Advanced Progressive"],
    description:
      "Multiple sclerosis is an autoimmune demyelinating disease in which immune cells attack myelin sheaths throughout the CNS. White matter plaques form preferentially in the corpus callosum, periventricular zones, brainstem, and optic radiations. Over time, axonal loss drives progressive disability independent of acute relapses.",
    relatedPathwayIds: ["corticospinal", "arcuate_fasciculus", "dcml", "primary_visual"],
    autoClip: { mode: "sagittal", offset: 0.05 },
    regions: [
      // Stage 1 — periventricular plaques + optic neuritis
      { regionId: "corpus_callosum",         effect: "degeneration", stageThreshold: 1, intensity: 0.8 },
      { regionId: "pons",                    effect: "degeneration", stageThreshold: 1, intensity: 0.6 },
      { regionId: "lateral_occipital_cortex",effect: "hypoactivity", stageThreshold: 1, intensity: 0.5 },
      // Stage 2 — cerebellar + motor involvement
      { regionId: "cerebellum",              effect: "degeneration", stageThreshold: 2, intensity: 0.7 },
      { regionId: "middle_frontal_gyrus",    effect: "hypoactivity", stageThreshold: 2, intensity: 0.5 },
      { regionId: "superior_frontal_gyrus",  effect: "hypoactivity", stageThreshold: 2, intensity: 0.4 },
      { regionId: "precentral_gyrus",        effect: "hypoactivity", stageThreshold: 2, intensity: 0.6 },
      // Stage 3 — caudal brainstem + limbic/cognitive loss
      { regionId: "medulla_oblongata",       effect: "degeneration", stageThreshold: 3, intensity: 0.7 },
      { regionId: "fornix",                  effect: "degeneration", stageThreshold: 3, intensity: 0.6 },
      { regionId: "hippocampus",             effect: "atrophy",      stageThreshold: 3, intensity: 0.5 },
    ],
  },

  // Epilepsy (Temporal Lobe)
  // Hippocampal-onset focal epilepsy — origin in hippocampus/amygdala, spread via
  // papez circuit to cingulate and insula, with later thalamic and frontal involvement.
  {
    id: "epilepsy",
    name: "Temporal Lobe Epilepsy",
    shortName: "EPI",
    colour: "#D4882A",
    tagline: "A seizure: the temporal lobe's circuits igniting in uncontrolled synchrony.",
    stageLabels: ["Focal Seizures", "Bilateral Spreading", "Drug-Resistant"],
    description:
      "Temporal lobe epilepsy is the most common focal epilepsy in adults. It typically originates from hippocampal sclerosis — a pattern of selective neuronal loss and gliosis in CA1-CA4. Seizures begin focally in the hippocampus and amygdala, often spreading via the papez circuit to involve the cingulate and insula before secondary generalisation.",
    relatedPathwayIds: ["papez_circuit", "default_mode", "fear_circuit"],
    autoClip: { mode: "sagittal", offset: 0.05 },
    regions: [
      // Stage 1 — focal seizure origin
      { regionId: "hippocampus",             effect: "hyperactivity",stageThreshold: 1, intensity: 0.9 },
      { regionId: "amygdala",                effect: "hyperactivity",stageThreshold: 1, intensity: 0.8 },
      { regionId: "parahippocampal_gyrus",   effect: "hyperactivity",stageThreshold: 1, intensity: 0.6 },
      // Stage 2 — sclerosis + limbic/insular spread
      { regionId: "hippocampus",             effect: "degeneration", stageThreshold: 2, intensity: 0.7 },
      { regionId: "insula",                  effect: "hyperactivity",stageThreshold: 2, intensity: 0.7 },
      { regionId: "cingulate_gyrus",         effect: "hyperactivity",stageThreshold: 2, intensity: 0.6 },
      { regionId: "superior_temporal_gyrus", effect: "hypoactivity", stageThreshold: 2, intensity: 0.4 },
      // Stage 3 — frontal + thalamic involvement
      { regionId: "middle_frontal_gyrus",    effect: "hypoactivity", stageThreshold: 3, intensity: 0.5 },
      { regionId: "thalamus",                effect: "degeneration", stageThreshold: 3, intensity: 0.6 },
      { regionId: "fornix",                  effect: "atrophy",      stageThreshold: 3, intensity: 0.5 },
    ],
  },

  // Traumatic Brain Injury
  // Diffuse axonal injury + frontotemporal contusions — frontal/callosal first,
  // then deeper white matter, hippocampus, brainstem, and thalamus.
  {
    id: "tbi",
    name: "Traumatic Brain Injury",
    shortName: "TBI",
    colour: "#B84848",
    tagline: "One moment of force — diffuse axonal injury rippling through every white matter tract.",
    stageLabels: ["Concussion", "Moderate TBI", "Severe / DAI"],
    description:
      "Traumatic brain injury ranges from concussion — a transient functional disruption — to severe diffuse axonal injury (DAI) where rotational forces shear axons throughout the corona radiata and corpus callosum. Focal contusions preferentially strike the frontal poles and temporal tips against the skull base. Secondary injury from oedema, haemorrhage, and excitotoxicity compounds the primary impact.",
    relatedPathwayIds: ["corticospinal", "default_mode", "corticobulbar"],
    autoClip: { mode: "sagittal", offset: 0.05 },
    regions: [
      // Stage 1 — frontal contusion + early DAI
      { regionId: "middle_frontal_gyrus",    effect: "hypoactivity", stageThreshold: 1, intensity: 0.5 },
      { regionId: "inferior_frontal_gyrus",  effect: "hypoactivity", stageThreshold: 1, intensity: 0.5 },
      { regionId: "corpus_callosum",         effect: "degeneration", stageThreshold: 1, intensity: 0.6 },
      // Stage 2 — frontal degeneration + excitotoxic hippocampal loss
      { regionId: "middle_frontal_gyrus",    effect: "degeneration", stageThreshold: 2, intensity: 0.7 },
      { regionId: "superior_frontal_gyrus",  effect: "degeneration", stageThreshold: 2, intensity: 0.6 },
      { regionId: "hippocampus",             effect: "degeneration", stageThreshold: 2, intensity: 0.7 },
      { regionId: "precentral_gyrus",        effect: "hypoactivity", stageThreshold: 2, intensity: 0.6 },
      // Stage 3 — brainstem DAI + callosal/hippocampal atrophy + thalamic loss
      { regionId: "pons",                    effect: "degeneration", stageThreshold: 3, intensity: 0.7 },
      { regionId: "corpus_callosum",         effect: "atrophy",      stageThreshold: 3, intensity: 0.8 },
      { regionId: "hippocampus",             effect: "atrophy",      stageThreshold: 3, intensity: 0.7 },
      { regionId: "thalamus",                effect: "degeneration", stageThreshold: 3, intensity: 0.6 },
    ],
  },

  // OCD
  // Hyperactive orbitofrontal–striatum–thalamus loop — caudate gating failure,
  // ACC error signal, DLPFC inhibition failure, with late atrophy.
  {
    id: "ocd",
    name: "Obsessive-Compulsive Disorder",
    shortName: "OCD",
    colour: "#9060C0",
    tagline: "The brain's error-detection circuit trapped in an endless loop it cannot escape.",
    stageLabels: ["Subclinical", "Moderate", "Severe"],
    description:
      "OCD is characterised by hyperactivity in the orbitofrontal cortex–striatum–thalamus loop. The caudate nucleus fails to properly 'gate' intrusive thoughts, and an over-active alarm signal from the orbital frontal cortex drives the thalamus to re-engage cortex in a self-perpetuating circuit. Effective treatment — SSRIs or CBT — normalises caudate metabolism.",
    relatedPathwayIds: ["bg_direct", "bg_indirect", "salience_network"],
    regions: [
      // Stage 1 — CSTC loop over-drive
      { regionId: "caudate_nucleus",         effect: "hyperactivity",stageThreshold: 1, intensity: 0.8 },
      { regionId: "inferior_frontal_gyrus",  effect: "hyperactivity",stageThreshold: 1, intensity: 0.7 },
      { regionId: "thalamus",                effect: "hyperactivity",stageThreshold: 1, intensity: 0.7 },
      // Stage 2 — ACC error signal + DLPFC inhibition failure
      { regionId: "cingulate_gyrus",         effect: "hyperactivity",stageThreshold: 2, intensity: 0.7 },
      { regionId: "putamen",                 effect: "hyperactivity",stageThreshold: 2, intensity: 0.6 },
      { regionId: "middle_frontal_gyrus",    effect: "hypoactivity", stageThreshold: 2, intensity: 0.5 },
      // Stage 3 — structural change in the loop
      { regionId: "caudate_nucleus",         effect: "atrophy",      stageThreshold: 3, intensity: 0.5 },
      { regionId: "cingulate_gyrus",         effect: "atrophy",      stageThreshold: 3, intensity: 0.5 },
      { regionId: "globus_pallidus",         effect: "hypoactivity", stageThreshold: 3, intensity: 0.5 },
    ],
  },

  // ALS
  // Combined upper + lower motor neuron degeneration — motor cortex epicentre,
  // then corticospinal/corticobulbar tracts and bulbar/respiratory nuclei.
  {
    id: "als",
    name: "Amyotrophic Lateral Sclerosis",
    shortName: "ALS",
    colour: "#509850",
    tagline: "Upper and lower motor neurons failing together — voluntary movement silenced from above and below.",
    stageLabels: ["UMN Dominant", "Mixed UMN / LMN", "Bulbar / Respiratory"],
    description:
      "Amyotrophic lateral sclerosis (ALS) is a progressive neurodegenerative disease targeting both upper motor neurons (in the motor cortex and corticospinal tract) and lower motor neurons (in the anterior horn and brainstem nuclei). The result is a combination of spasticity, weakness, and eventual bulbar and respiratory failure. The primary motor cortex is the cortical epicentre of UMN degeneration.",
    relatedPathwayIds: ["corticospinal", "corticobulbar"],
    regions: [
      // Stage 1 — primary motor cortex epicentre
      { regionId: "precentral_gyrus",        effect: "degeneration", stageThreshold: 1, intensity: 0.9 },
      { regionId: "paracentral_lobule",      effect: "degeneration", stageThreshold: 1, intensity: 0.7 },
      // Stage 2 — corticospinal tract + cognitive-motor overlap
      { regionId: "precentral_gyrus",        effect: "atrophy",      stageThreshold: 2, intensity: 0.8 },
      { regionId: "midbrain",                effect: "degeneration", stageThreshold: 2, intensity: 0.6 },
      { regionId: "middle_frontal_gyrus",    effect: "hypoactivity", stageThreshold: 2, intensity: 0.5 },
      // Stage 3 — bulbar / respiratory failure
      { regionId: "pons",                    effect: "degeneration", stageThreshold: 3, intensity: 0.8 },
      { regionId: "medulla_oblongata",       effect: "degeneration", stageThreshold: 3, intensity: 0.9 },
      { regionId: "precentral_gyrus",        effect: "atrophy",      stageThreshold: 3, intensity: 0.9 },
      { regionId: "thalamus",                effect: "hypoactivity", stageThreshold: 3, intensity: 0.4 },
    ],
  },
];

// Lookup by id, e.g. diseaseMap["alzheimers"].
export const diseaseMap: Record<string, Disease> = Object.fromEntries(
  diseases.map((d) => [d.id, d])
);

// Returns every region whose pathology has appeared by `stage` (cumulative).
// Stage 2 includes everything from stage 1, etc. — disease only spreads, it
// never retreats as the slider moves right.
export function regionsForStage(
  disease: Disease,
  stage: DiseaseStage
): RegionPathology[] {
  return disease.regions.filter((r) => r.stageThreshold <= stage);
}
