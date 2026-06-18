// MRI/CT findings + image slice stacks per disease

export type ImagingModality = "MRI" | "CT";

export interface DiseaseImage {
  src: string;
  caption: string;
  sequence: string;
  view: string;
  license: string;
}

export interface ModalityImaging {
  headline: string;
  findings: string[];
  images: DiseaseImage[];
}

export interface DiseaseImaging {
  mri: ModalityImaging;
  ct: ModalityImaging;
  recommendedView: "axial" | "coronal" | "sagittal" | "3d";
  recommendedSlice: number;
  imagingNote?: string;
}

// Build a scrollable slice stack from /public/mri/diseases/<disease>/<mod>/NN.jpg
function sliceStack(
  disease: string,
  mod: string,
  count: number,
  sequence: string,
  seriesLabel: string,
  license: string
): DiseaseImage[] {
  return Array.from({ length: count }, (_, i) => ({
    src: `/mri/diseases/${disease}/${mod}/${String(i + 1).padStart(2, "0")}.jpg`,
    caption: `${seriesLabel} · Slice ${i + 1} / ${count}`,
    sequence,
    view: "Axial",
    license,
  }));
}

const OA_LICENSE = "OpenNeuro public dataset · CC0 / Open Science";
const WC_4     = "CC BY 4.0 · Wikimedia Commons";
const WC_3     = "CC BY 3.0 · Wikimedia Commons";
const WC_SA4   = "CC BY-SA 4.0 · Wikimedia Commons";

export const diseaseImaging: Record<string, DiseaseImaging> = {

  alzheimers: {
    mri: {
      headline: "Hippocampal atrophy — medial temporal volume loss",
      findings: [
        "Bilateral hippocampal volume loss (earliest and most sensitive sign)",
        "Entorhinal cortex and parahippocampal gyrus atrophy",
        "Temporal and parietal association cortex thinning",
        "Enlarged lateral ventricles (ex-vacuo dilatation)",
        "Widening of temporal sulci and Sylvian fissures",
      ],
      images: [
        {
          src: "/mri/diseases/alzheimers/mri/01.jpg",
          caption: "AD vs. DLB comparison — bilateral hippocampal and cortical atrophy on coronal T1 MRI",
          sequence: "T1 Coronal", view: "Coronal", license: WC_4,
        },
        {
          src: "/mri/diseases/alzheimers/mri/02.jpg",
          caption: "T1 axial — lateral ventricular enlargement and cortical sulcal widening at basal ganglia level",
          sequence: "T1 Axial", view: "Axial", license: WC_SA4,
        },
        {
          src: "/mri/diseases/alzheimers/mri/03.jpg",
          caption: "FLAIR axial — Control → MCI → Alzheimer's disease: progressive white matter hyperintensities",
          sequence: "FLAIR Axial", view: "Axial", license: WC_4,
        },
        {
          src: "/mri/diseases/alzheimers/mri/04.jpg",
          caption: "T1 MPRAGE axial — Control → MCI → AD: cortical grey matter atrophy progression",
          sequence: "T1 MPRAGE", view: "Axial", license: WC_4,
        },
      ],
    },
    ct: {
      headline: "Cortical atrophy — non-specific but supportive",
      findings: [
        "Global cortical atrophy with widened sulci",
        "Enlarged ventricles relative to age",
        "Mesial temporal lobe volume loss (coronal cuts most informative)",
        "No acute ischaemia or haemorrhage (excludes vascular cause)",
        "CT is insensitive to early AD — MRI and PET preferred",
      ],
      images: [],
    },
    recommendedView: "coronal",
    recommendedSlice: 37,
    imagingNote: "Coronal cuts through hippocampus are most diagnostic. Medial temporal lobe atrophy scale (MTA) ≥ 2 is significant.",
  },

  parkinsons: {
    mri: {
      headline: "Loss of 'swallow-tail' sign — nigrosome-1 on SWI",
      findings: [
        "Loss of 'swallow tail' sign in substantia nigra on SWI (highly specific, ~96% accuracy)",
        "Normal SWI shows nigrosome-1 as bright comma/wedge shape — absent in PD",
        "Neuromelanin-sensitive MRI shows reduced SNc signal in PD",
        "Regional brainstem atrophy (pons, midbrain) visible on T1 in moderate-advanced disease",
        "Standard T1 often normal in early PD — SWI or neuromelanin MRI at 3T is diagnostic",
        "DaTSCAN SPECT: dopamine transporter loss in striatum — gold standard nuclear imaging",
      ],
      images: [
        {
          src: "/mri/diseases/parkinsons/mri/01.jpg",
          caption: "SWI axial at midbrain level — Nigrosome-1 'swallow-tail' sign (bright comma-shaped region, ABSENT in PD)",
          sequence: "SWI Axial", view: "Axial", license: WC_4,
        },
        {
          src: "/mri/diseases/parkinsons/mri/02.jpg",
          caption: "SWI axial — Normal nigrosome-1 high signal pattern; loss of this sign is the PD hallmark on MRI",
          sequence: "SWI Axial", view: "Axial", license: WC_4,
        },
        {
          src: "/mri/diseases/parkinsons/mri/03.jpg",
          caption: "T1 MRI — Regional brainstem atrophy in idiopathic Parkinson's disease (highlighted volume reduction)",
          sequence: "T1 Sagittal", view: "Sagittal", license: WC_3,
        },
      ],
    },
    ct: {
      headline: "Usually normal — CT not diagnostic for PD",
      findings: [
        "CT is typically normal in Parkinson's disease",
        "Mild generalised atrophy may be seen in advanced disease",
        "Used primarily to exclude stroke, tumour, or NPH mimics",
        "DaTSCAN (SPECT) is the nuclear imaging gold standard",
      ],
      images: [],
    },
    recommendedView: "axial",
    recommendedSlice: 28,
    imagingNote: "Focus slices 4–6: midbrain level where substantia nigra is visible. Actual SWI sequence required for clinical diagnosis.",
  },

  stroke: {
    mri: {
      headline: "DWI restriction — bright signal in ischaemic core",
      findings: [
        "DWI: bright signal in ischaemic territory (minutes to hours after onset)",
        "ADC map: corresponding low signal (restricted diffusion)",
        "FLAIR: hyperintensity develops after 4–6 hours",
        "MRA: vessel occlusion or stenosis in affected territory",
        "T2*: haemorrhagic transformation appears as dark signal",
      ],
      images: [
        {
          src: "/mri/diseases/stroke/mri/01.jpg",
          caption: "FLAIR MRI — hyperintense cerebral infarction in right MCA territory (white = oedema/infarct)",
          sequence: "FLAIR Axial", view: "Axial", license: WC_4,
        },
        {
          src: "/mri/diseases/stroke/mri/02.jpg",
          caption: "DWI MRI — restricted diffusion (bright) confirming acute ischaemic core",
          sequence: "DWI Axial", view: "Axial", license: WC_4,
        },
        {
          src: "/mri/diseases/stroke/mri/03.jpg",
          caption: "DWI axial — diffusion-weighted imaging technique showing acute infarct territory",
          sequence: "DWI Axial", view: "Axial", license: WC_SA4,
        },
      ],
    },
    ct: {
      headline: "Hyperdense MCA sign early · Wedge hypodensity late",
      findings: [
        "Hyperdense MCA sign: clot visible as bright vessel on NCCT",
        "Loss of grey-white differentiation in early ischaemia (<6 h)",
        "Established infarct: wedge-shaped hypodensity in vascular territory",
        "Haemorrhagic transformation: hyperdense areas within infarct",
        "CT perfusion (CTP): core vs. penumbra mismatch",
      ],
      images: [
        {
          src: "/mri/diseases/stroke/ct/01.jpg",
          caption: "NCCT axial — anterior interhemispheric haemorrhage (bright white = hyperdense acute blood) + small intracranial bleed",
          sequence: "NCCT Axial", view: "Axial", license: WC_SA4,
        },
      ],
    },
    recommendedView: "axial",
    recommendedSlice: 40,
    imagingNote: "Acute stroke: DWI is 99% sensitive within minutes. CT first-line to exclude haemorrhage before thrombolysis.",
  },

  depression: {
    mri: {
      headline: "fMRI: emotional circuit dysregulation — prefrontal hypoactivity, limbic hyperactivity",
      findings: [
        "fMRI BOLD: hypoactivation of dorsolateral prefrontal cortex (cognitive control failure)",
        "Subgenual anterior cingulate cortex (area 25) hyperactivation — DBS target in refractory depression",
        "Amygdala hyperreactivity to negative stimuli on task-based fMRI",
        "Reduced hippocampal volume on group-level VBM (proportional to episode duration)",
        "PET: reduced frontal FDG metabolism (hypofrontality) in active depression",
        "Structural T1 MRI appears normal per patient — volumetric changes only on population analysis",
      ],
      images: [
        {
          src: "/mri/diseases/depression/mri/01.jpg",
          caption: "fMRI BOLD activation — emotional Stroop task: prefrontal–limbic circuits (amygdala, ACC, DLPFC) implicated in major depressive disorder",
          sequence: "fMRI BOLD", view: "Axial", license: "CC BY 2.5 · Ovaysikia et al. (2011) · PLoS ONE",
        },
      ],
    },
    ct: {
      headline: "CT non-diagnostic — used to exclude organic cause",
      findings: [
        "Structural CT is typically normal in primary depression",
        "Used to exclude tumour, stroke, or subdural haematoma",
        "White matter changes may be visible in elderly patients",
      ],
      images: [],
    },
    recommendedView: "coronal",
    recommendedSlice: 38,
    imagingNote: "Hippocampal volume loss in depression is measurable but overlaps with normal variation. Neuroimaging is not routine clinically.",
  },

  anxiety: {
    mri: {
      headline: "fMRI: amygdala hyperreactivity and salience network hyperconnectivity",
      findings: [
        "Amygdala hyperreactivity to threat/emotional stimuli on task-based fMRI (fear circuit overdrive)",
        "Insula hyperactivation — heightened interoceptive threat detection",
        "Reduced prefrontal cortex suppression of amygdala (top-down control failure)",
        "Salience network hyperconnectivity on resting-state fMRI",
        "Anterior cingulate cortex functional dysregulation (conflict monitoring overactivation)",
        "Structural T1 MRI is normal — anxiety is a functional, not structural, diagnosis",
      ],
      images: [
        {
          src: "/mri/diseases/anxiety/mri/01.jpg",
          caption: "fMRI BOLD activation — emotional cognitive task: amygdala and prefrontal circuits overactivated in anxiety disorders (fear circuit hyperreactivity)",
          sequence: "fMRI BOLD", view: "Axial", license: "CC BY 2.5 · Ovaysikia et al. (2011) · PLoS ONE",
        },
      ],
    },
    ct: {
      headline: "Normal CT — anxiety is a functional diagnosis",
      findings: [
        "CT is invariably normal in primary anxiety disorders",
        "Ordered only to exclude secondary causes (thyroid, phaeochromocytoma)",
        "No structural brain lesion diagnostic of anxiety on CT",
      ],
      images: [],
    },
    recommendedView: "axial",
    recommendedSlice: 33,
    imagingNote: "Anxiety disorder changes are primarily functional. Standard structural MRI appears normal — fMRI is a research tool.",
  },

  ptsd: {
    mri: {
      headline: "MRI: hippocampal atrophy + amygdala/insula hyperreactivity on fMRI",
      findings: [
        "Bilateral hippocampal volume reduction — glucocorticoid-mediated (proportional to trauma duration)",
        "Amygdala hyperreactivity to trauma-related stimuli on fMRI (fear centre overdrive)",
        "Reduced ventromedial prefrontal cortex activity (impaired fear extinction)",
        "Anterior cingulate cortex hypoactivation (reduced emotional regulation)",
        "Corpus callosum and anterior commissure white matter changes on DTI",
        "MRI used clinically to exclude TBI sequelae and comorbid structural pathology",
      ],
      images: [
        {
          src: "/mri/diseases/ptsd/mri/01.jpg",
          caption: "MRI scan of dissociative/trauma disorder subjects (DID, OSDD, PTSD) — resting-state activity comparison from PLOS study",
          sequence: "MRI Resting-State", view: "Axial", license: "CC BY-SA 4.0 · Nijenhuis et al. (2014) · PLOS ONE",
        },
        {
          src: "/mri/diseases/ptsd/mri/02.jpg",
          caption: "fMRI cerebral blood flow — trauma-related emotional part vs apparently-normal part: somatosensory and motor cortex activation patterns",
          sequence: "fMRI rCBF", view: "Axial", license: "CC BY-SA 4.0 · Reinders et al. (2014) · PLOS ONE",
        },
      ],
    },
    ct: {
      headline: "Non-diagnostic — structural CT normal in PTSD",
      findings: [
        "Structural CT shows no specific PTSD findings",
        "Used to exclude TBI sequelae in trauma patients",
        "Volume changes visible on MRI are not detectable on CT",
      ],
      images: [],
    },
    recommendedView: "coronal",
    recommendedSlice: 38,
    imagingNote: "PTSD imaging overlaps with depression features. Hippocampal atrophy may reflect shared glucocorticoid-mediated pathophysiology.",
  },

  schizophrenia: {
    mri: {
      headline: "Lateral ventricular enlargement + frontal grey matter loss",
      findings: [
        "Enlarged lateral ventricles (most replicated finding in schizophrenia)",
        "Frontal and temporal lobe grey matter reduction",
        "Reduced thalamic volume",
        "Reduced hippocampal volume, especially left-sided",
        "White matter microstructure disruption on DTI (frontal-temporal tracts)",
      ],
      images: sliceStack("schizophrenia", "mri", 10, "T1 Axial",
        "T1 structural MRI · Schizophrenia patient · Lateral ventricular enlargement may be visible (ds000030, OpenNeuro)", OA_LICENSE),
    },
    ct: {
      headline: "Ventricular enlargement — non-specific but consistent",
      findings: [
        "Lateral ventricular dilatation (subtle, not hydrocephalus)",
        "Cortical sulcal widening suggesting grey matter loss",
        "Changes are statistical across populations, not diagnostic individually",
      ],
      images: [],
    },
    recommendedView: "axial",
    recommendedSlice: 42,
    imagingNote: "Imaging changes in schizophrenia are group-level findings with significant overlap with healthy controls — not diagnostic in isolation.",
  },

  ms: {
    mri: {
      headline: "Periventricular T2 lesions — Dawson's fingers",
      findings: [
        "Periventricular lesions perpendicular to ventricles ('Dawson's fingers' on sagittal)",
        "Juxtacortical (cortical/subcortical junction) white matter lesions",
        "Infratentorial lesions: cerebellar peduncles, pons, medulla",
        "Gadolinium-enhancing lesions = active inflammation (BBB breakdown)",
        "T1 'black holes': chronic irreversible axonal loss",
        "FLAIR sequence most sensitive for supratentorial lesions",
      ],
      images: [
        {
          src: "/mri/diseases/ms/mri/01.jpg",
          caption: "PSIR axial — MS white matter lesions (bright ovoid foci in periventricular and juxtacortical regions)",
          sequence: "PSIR Axial", view: "Axial", license: WC_4,
        },
        {
          src: "/mri/diseases/ms/mri/02.jpg",
          caption: "DIR axial — MS lesions highlighted with double inversion recovery (high lesion conspicuity)",
          sequence: "DIR Axial", view: "Axial", license: WC_4,
        },
      ],
    },
    ct: {
      headline: "CT insensitive — may show low-density white matter areas",
      findings: [
        "CT often normal or non-specifically abnormal in MS",
        "Large acute lesions may appear as low-density white matter areas",
        "MRI is essential — CT is not diagnostic for MS",
        "Useful to exclude other white matter lesion mimics acutely",
      ],
      images: [],
    },
    recommendedView: "axial",
    recommendedSlice: 44,
    imagingNote: "Sagittal FLAIR is the key sequence for 'Dawson's fingers'. McDonald criteria require ≥1 lesion in ≥2 of 4 characteristic locations.",
  },

  epilepsy: {
    mri: {
      headline: "Hippocampal sclerosis — most common structural cause of TLE",
      findings: [
        "Hippocampal sclerosis: T2/FLAIR hyperintensity + volume loss",
        "Loss of internal hippocampal architecture on high-resolution coronal MRI",
        "Cortical dysplasia: abnormal gyration, blurred grey-white junction",
        "DNET or ganglioglioma: T2 bright lesion, often temporal, ± cyst",
        "Cavernoma: 'popcorn' appearance with haemosiderin rim on T2*",
      ],
      images: sliceStack("epilepsy", "mri", 10, "T1 Axial",
        "T1 structural MRI · Epilepsy patient · Hippocampal sclerosis better seen on coronal FLAIR protocol (ds003505, OpenNeuro)", OA_LICENSE),
    },
    ct: {
      headline: "CT shows calcification, haemorrhage, or gross structural lesions",
      findings: [
        "Calcified lesions: cortical tubers (tuberous sclerosis), cavernoma",
        "Gross structural lesions (tumour, abscess) visible on CT",
        "Hippocampal sclerosis is not detectable on CT",
      ],
      images: [],
    },
    recommendedView: "coronal",
    recommendedSlice: 38,
    imagingNote: "Epilepsy protocol MRI: thin-slice coronal T2 and FLAIR through hippocampi at 1–3 mm. Standard sequences miss 30% of lesions.",
  },

  tbi: {
    mri: {
      headline: "DAI: microhaemorrhages at grey-white junction and corpus callosum",
      findings: [
        "Diffuse axonal injury (DAI): T2*/SWI microhaemorrhages at grey-white interface",
        "Corpus callosum involvement on SWI — hallmark of severe DAI",
        "Cortical contusions: T2 hyperintensity ± haemorrhage in cortex",
        "Subdural / epidural haematoma on MRI",
        "DWI: axonal oedema in DAI tracts",
      ],
      images: sliceStack("tbi", "mri", 10, "T1 Axial",
        "T1 structural MRI · TBI patient · Cortical contusions and volume loss visible; SWI needed for DAI microhaemorrhages (ds004042, OpenNeuro)", OA_LICENSE),
    },
    ct: {
      headline: "First-line in acute TBI — detects haemorrhage, fracture, herniation",
      findings: [
        "Epidural haematoma: biconvex hyperdense collection (arterial, temporal)",
        "Subdural haematoma: crescent-shaped hyperdense (acute) or hypodense (chronic)",
        "Contusions: hyperdense lesions in frontal and temporal poles",
        "Subarachnoid haemorrhage: hyperdense blood in sulci and cisterns",
        "Skull fracture: important for vascular injury risk",
        "Midline shift: quantify for neurosurgical referral",
      ],
      images: [
        {
          src: "/mri/diseases/tbi/ct/01.jpg",
          caption: "NCCT axial — anterior interhemispheric hyperdense haemorrhage + small intracranial bleed (bright white = acute blood)",
          sequence: "NCCT Axial", view: "Axial", license: WC_SA4,
        },
      ],
    },
    recommendedView: "axial",
    recommendedSlice: 44,
    imagingNote: "CT is first-line in acute TBI. MRI (SWI) detects DAI microhaemorrhages invisible on CT.",
  },

  ocd: {
    mri: {
      headline: "Structural T1 normal — circuit disorder detected on fMRI",
      findings: [
        "Standard structural MRI is normal in OCD — not a clinical imaging diagnosis",
        "Increased caudate nucleus grey matter volume on group-level VBM (replicated finding)",
        "Orbitofrontal cortex hyperactivation on task-based fMRI",
        "fMRI: hyperactivation of orbitofrontal–striato–thalamic circuit during symptom provocation",
        "White matter alterations in ALIC on DTI",
        "Pre-operative MRI for DBS target planning (ALIC, STN) in refractory OCD",
      ],
      images: [],
    },
    ct: {
      headline: "Normal CT — OCD is a functional circuit disorder",
      findings: [
        "CT shows no specific findings in OCD",
        "Used to exclude organic frontal or basal ganglia pathology",
        "Pre-operative imaging for DBS: CT + MRI fusion for target planning",
      ],
      images: [],
    },
    recommendedView: "axial",
    recommendedSlice: 36,
    imagingNote: "Focus slices 4–7: basal ganglia level where caudate head, putamen, and thalamus are all visible in one axial plane.",
  },

  als: {
    mri: {
      headline: "Corticospinal tract T2 signal — UMN degeneration",
      findings: [
        "T2/FLAIR hyperintensity along corticospinal tracts (PLIC → brainstem)",
        "Precentral gyrus cortical atrophy — motor strip thinning",
        "T2 hypointensity of primary motor cortex ('motor cortex sign')",
        "DTI: reduced fractional anisotropy in corticospinal tracts",
        "MRS: reduced NAA/Cr ratio in motor cortex",
      ],
      images: sliceStack("als", "mri", 10, "T1 Axial",
        "T1 structural MRI · ALS patient · Corticospinal T2 hyperintensity and motor cortex sign require FLAIR/T2 sequence (ds002547, OpenNeuro)", OA_LICENSE),
    },
    ct: {
      headline: "CT usually normal — used to exclude mimics",
      findings: [
        "CT is typically normal in ALS",
        "Mild generalised atrophy in advanced disease",
        "Cervical spine CT essential to exclude compressive myelopathy mimicking UMN signs",
        "ALS is a clinical diagnosis supported by EMG",
      ],
      images: [],
    },
    recommendedView: "axial",
    recommendedSlice: 46,
    imagingNote: "Look for T2 signal along corticospinal tract from precentral gyrus through posterior limb of internal capsule to brainstem. T2 sequences required.",
  },
};
