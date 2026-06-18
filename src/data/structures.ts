export type StructureId = string;

export interface ExpandableItem {
  name: string;
  description: string;
}

export interface Structure {
  id: StructureId;
  name: string;
  hierarchy: string[];
  description: string;
  function: string;
  clinicalNote: string;
  disorders?: ExpandableItem[];
  hormones?: ExpandableItem[];
}

export const structures: Record<StructureId, Structure> = {
  // Frontal gyri
  precentral_gyrus: {
    id: "precentral_gyrus",
    name: "Precentral gyrus",
    hierarchy: ["Prosencephalon", "Telencephalon", "Frontal lobe"],
    description: "Primary motor cortex — sends voluntary movement commands to muscles throughout the body. Its neurons form the corticospinal tract, whose axons descend all the way to spinal motor neurons, making it the origin of every deliberate movement.",
    function: "Voluntary movement control",
    clinicalNote: "Stroke or lesion causes contralateral hemiplegia; the upper limb and face are most severely affected due to their large cortical representation.",
    disorders: [
      { name: "Stroke", description: "Sudden interruption of blood supply causes motor cortex cell death, producing contralateral weakness or paralysis that is typically most severe in the hand and arm." },
      { name: "ALS (Motor Neuron Disease)", description: "Progressive degeneration of both upper and lower motor neurons leads to escalating paralysis of limb and respiratory muscles, ultimately causing respiratory failure." },
      { name: "Cerebral palsy", description: "Non-progressive motor disorder arising from early brain injury (often perinatal); commonly causes spastic hemiplegia affecting the limbs contralateral to the lesion." },
    ],
  },
  superior_frontal_gyrus: {
    id: "superior_frontal_gyrus",
    name: "Superior frontal gyrus",
    hierarchy: ["Prosencephalon", "Telencephalon", "Frontal lobe"],
    description: "Involved in working memory, self-awareness, and sustained attention control. It is a key hub of the default mode network, becoming active during self-referential thinking and mind-wandering.",
    function: "Working memory & self-awareness",
    clinicalNote: "Damage impairs executive function and sustained attention; reduced grey matter volume is consistently found in schizophrenia and some mood disorders.",
    disorders: [
      { name: "ADHD", description: "Neurodevelopmental condition characterised by prefrontal hypometabolism leading to inattention, impulsivity, and hyperactivity that interfere with daily functioning." },
      { name: "Schizophrenia", description: "Chronic psychotic disorder associated with reduced dorsolateral prefrontal activity, causing deficits in working memory, planning, and cognitive flexibility." },
      { name: "Frontotemporal dementia", description: "Progressive degeneration of frontal and temporal lobes causes dramatic personality change, social disinhibition, and loss of executive function before memory becomes impaired." },
    ],
  },
  middle_frontal_gyrus: {
    id: "middle_frontal_gyrus",
    name: "Middle frontal gyrus",
    hierarchy: ["Prosencephalon", "Telencephalon", "Frontal lobe"],
    description: "Contributes to working memory, decision-making, and language formulation. It plays a central role in cognitive control — the ability to hold goals in mind while filtering out distractions.",
    function: "Decision-making & cognitive flexibility",
    clinicalNote: "Lesion disrupts planning, response inhibition, and verbal fluency; patients struggle to adapt when situations or rules change unexpectedly.",
    disorders: [
      { name: "ADHD", description: "Reduced activation in dorsolateral prefrontal regions impairs response inhibition and sustained attention, making it difficult to resist impulses and stay on task." },
      { name: "Major depression", description: "Hypoactivity in prefrontal circuits reduces motivation, concentration, and the capacity for goal-directed behaviour, contributing to the cognitive symptoms of depression." },
      { name: "Bipolar disorder", description: "Disrupted prefrontal modulation of limbic circuits leads to mood instability and impaired judgment during both manic and depressive episodes." },
    ],
  },
  inferior_frontal_gyrus: {
    id: "inferior_frontal_gyrus",
    name: "Inferior frontal gyrus",
    hierarchy: ["Prosencephalon", "Telencephalon", "Frontal lobe"],
    description: "Contains Broca's area in the left hemisphere, which is essential for planning and producing fluent speech. It also contributes to syntactic processing and inhibitory control across both hemispheres.",
    function: "Speech production (Broca's area)",
    clinicalNote: "Left hemisphere lesion causes Broca's aphasia: halting, effortful speech with relatively intact comprehension, often accompanied by frustration.",
    disorders: [
      { name: "Broca's aphasia", description: "Non-fluent aphasia caused by left posterior inferior frontal gyrus lesion; speech is telegraphic and effortful, but the patient understands language reasonably well." },
      { name: "Stuttering", description: "Disrupted timing of speech motor plans with overactivation of the right homologue of Broca's area; fluency improves with singing or whispering due to different neural pathways." },
      { name: "Apraxia of speech", description: "Impaired motor planning for speech sounds without muscle weakness; the patient knows what to say but cannot reliably coordinate the articulatory movements required." },
    ],
  },
  cingulate_gyrus: {
    id: "cingulate_gyrus",
    name: "Cingulate gyrus",
    hierarchy: ["Prosencephalon", "Telencephalon", "Limbic lobe"],
    description: "Links emotion and cognition, and is critical for detecting errors, resolving conflict, and directing attention. The anterior cingulate is particularly important for motivation and pain modulation, while the posterior cingulate integrates memory and spatial awareness.",
    function: "Error detection & emotional regulation",
    clinicalNote: "Anterior cingulate hyperactivity is implicated in OCD and depression; subgenual area 25 is a deep-brain stimulation target for treatment-resistant depression.",
    disorders: [
      { name: "Major depression", description: "Subgenual anterior cingulate (area 25) shows persistent hyperactivity in depression; deep-brain stimulation of this site can produce dramatic remission in treatment-resistant cases." },
      { name: "OCD", description: "Hyperactivity in the anterior cingulate drives repetitive intrusive thoughts and checking rituals, which temporarily relieve discomfort but reinforce the cycle." },
      { name: "Schizophrenia", description: "Reduced anterior cingulate activation impairs error monitoring and conflict detection, contributing to cognitive disorganisation and poor insight into symptoms." },
    ],
  },
  // Parietal gyri
  postcentral_gyrus: {
    id: "postcentral_gyrus",
    name: "Postcentral gyrus",
    hierarchy: ["Prosencephalon", "Telencephalon", "Parietal lobe"],
    description: "Primary somatosensory cortex — receives and maps touch, pressure, pain, and proprioceptive signals from the contralateral body. The body is represented as a somatotopic 'homunculus', with the hands and lips occupying a disproportionately large area.",
    function: "Touch, pressure & pain perception",
    clinicalNote: "Lesion causes contralateral loss of discriminative touch and proprioception (astereognosis, loss of two-point discrimination) while crude pain and temperature are partially preserved.",
    disorders: [
      { name: "Stroke", description: "Postcentral gyrus infarction produces contralateral hemisensory loss; the patient cannot identify objects by touch alone and has impaired limb position sense." },
      { name: "Thalamic pain syndrome", description: "Paradoxically, partial sensory loss from parietal or thalamic injury may later develop into severe burning neuropathic pain (Dejerine-Roussy syndrome) on the affected side." },
      { name: "Sensory neuropathy", description: "Peripheral nerve damage deafferents the postcentral gyrus, triggering cortical reorganisation that can produce phantom sensations and altered pain perception." },
    ],
  },
  superior_parietal_lobule: {
    id: "superior_parietal_lobule",
    name: "Superior parietal lobule",
    hierarchy: ["Prosencephalon", "Telencephalon", "Parietal lobe"],
    description: "Integrates spatial information from multiple senses and guides visually directed hand movements. It is a core component of the dorsal 'where and how' visual stream, translating spatial perception into precise motor action.",
    function: "Spatial integration & visuomotor guidance",
    clinicalNote: "Lesion produces optic ataxia — the patient cannot reach accurately for objects under visual guidance despite normal strength and vision.",
    disorders: [
      { name: "Balint syndrome", description: "Bilateral parietal lesion causes simultanagnosia (can only perceive one object at a time), optic ataxia, and ocular apraxia; patient cannot navigate a visual scene." },
      { name: "Unilateral spatial neglect", description: "Right parietal lesion causes the patient to ignore the entire left side of space — failing to dress the left arm, eat food on the left side of the plate, or detect left-side stimuli." },
      { name: "Ideomotor apraxia", description: "Cannot perform learned purposive movements on command (e.g., wave goodbye, use a hammer) despite having intact motor strength and understanding of the request." },
    ],
  },
  supramarginal_gyrus: {
    id: "supramarginal_gyrus",
    name: "Supramarginal gyrus",
    hierarchy: ["Prosencephalon", "Telencephalon", "Parietal lobe"],
    description: "Processes phonological information linking sounds to meaning, and contributes to empathic accuracy. It sits at the junction of the temporal and parietal lobes and forms part of the arcuate fasciculus pathway connecting Wernicke's and Broca's areas.",
    function: "Phonological processing & empathy",
    clinicalNote: "Left hemisphere lesion produces conduction aphasia; right hemisphere lesion reduces the ability to modulate self-centred emotions and understand others' perspectives.",
    disorders: [
      { name: "Conduction aphasia", description: "Patient speaks fluently and comprehends language well but cannot accurately repeat phrases; caused by disconnection between Wernicke's and Broca's areas via the arcuate fasciculus." },
      { name: "Dyslexia", description: "Reduced activation in left parieto-temporal regions disrupts phonological decoding, making it difficult to convert written letters into their corresponding sounds." },
      { name: "Empathy deficits", description: "Right supramarginal gyrus damage impairs egocentric bias correction, reducing the ability to accurately infer others' emotions when one's own emotional state differs from theirs." },
    ],
  },
  angular_gyrus: {
    id: "angular_gyrus",
    name: "Angular gyrus",
    hierarchy: ["Prosencephalon", "Telencephalon", "Parietal lobe"],
    description: "Integrates language, number processing, and spatial cognition at the junction of three lobes. It acts as a multimodal convergence zone, binding auditory, visual, and spatial information to support reading, arithmetic, and abstract thought.",
    function: "Reading, arithmetic & language integration",
    clinicalNote: "Left lesion → Gerstmann syndrome: the classic tetrad of finger agnosia, acalculia, agraphia, and left-right disorientation, all without gross language impairment.",
    disorders: [
      { name: "Gerstmann syndrome", description: "Left angular gyrus lesion producing four co-occurring deficits: inability to name fingers (finger agnosia), impaired arithmetic (acalculia), difficulty writing (agraphia), and confusion of left and right." },
      { name: "Dyslexia", description: "Reduced connectivity between the angular gyrus and language areas impairs the grapheme-to-phoneme conversion needed to decode written words into sounds." },
      { name: "Dyscalculia", description: "Damage disrupts visuospatial number representations in the angular gyrus, making arithmetic and basic number sense unreliable even when language is intact." },
    ],
  },
  precuneus: {
    id: "precuneus",
    name: "Precuneus",
    hierarchy: ["Prosencephalon", "Telencephalon", "Parietal lobe"],
    description: "Supports episodic memory retrieval, self-reflection, and conscious awareness. It is one of the most metabolically active cortical regions at rest and is a key hub of the default mode network, deactivating during externally focused tasks.",
    function: "Episodic memory & self-reflection",
    clinicalNote: "One of the earliest regions to accumulate amyloid-beta plaques in Alzheimer's disease, often years before any clinical symptoms appear.",
    disorders: [
      { name: "Alzheimer's disease", description: "Amyloid plaques accumulate in the precuneus during the pre-clinical phase, and subsequent hypometabolism here correlates with the episodic memory deficits that define the disease." },
      { name: "Vegetative state", description: "Precuneus shows near-absent metabolic activity in vegetative patients; partial restoration of precuneus connectivity is a reliable marker of emerging awareness." },
      { name: "Depersonalisation disorder", description: "Reduced precuneus-prefrontal connectivity is associated with persistent feelings of unreality and detachment from one's own body and thoughts." },
    ],
  },
  // Temporal gyri
  superior_temporal_gyrus: {
    id: "superior_temporal_gyrus",
    name: "Superior temporal gyrus",
    hierarchy: ["Prosencephalon", "Telencephalon", "Temporal lobe"],
    description: "Contains Wernicke's area in the left hemisphere, critical for understanding spoken and written language. The posterior superior temporal sulcus also processes biological motion and voice recognition, making this region central to social perception.",
    function: "Language comprehension (Wernicke's area)",
    clinicalNote: "Left lesion produces Wernicke's aphasia: fluent but meaningless speech ('word salad') with severely impaired comprehension; the patient is often unaware of their errors.",
    disorders: [
      { name: "Wernicke's aphasia", description: "Fluent, melodic speech lacking semantic content — neologisms and paraphasias replace correct words. Comprehension is severely impaired, and the patient is typically unaware of their errors." },
      { name: "Auditory agnosia", description: "Cannot recognise environmental sounds such as a ringing phone or a dog barking despite normal hearing and intact language comprehension." },
      { name: "Schizophrenia (auditory hallucinations)", description: "Reduced grey matter in the left superior temporal gyrus correlates with the severity of auditory verbal hallucinations, thought to reflect aberrant internal speech being misattributed to an external source." },
    ],
  },
  middle_temporal_gyrus: {
    id: "middle_temporal_gyrus",
    name: "Middle temporal gyrus",
    hierarchy: ["Prosencephalon", "Telencephalon", "Temporal lobe"],
    description: "Involved in semantic memory retrieval and recognition of faces and objects. It stores conceptual knowledge about the world — meanings of words, properties of objects — making it the brain's 'semantic encyclopaedia'.",
    function: "Semantic memory & object recognition",
    clinicalNote: "Degeneration of the anterior middle temporal gyrus erodes conceptual knowledge ('semantic dementia'), while posterior lesions can impair face and object recognition.",
    disorders: [
      { name: "Semantic dementia", description: "Progressive atrophy of the anterior temporal lobes destroys word and object knowledge while episodic and visuospatial memory remain relatively intact in the early stages." },
      { name: "Temporal lobe epilepsy", description: "Aberrant electrical discharges arising in the temporal cortex can trigger déjà vu, visceral auras, olfactory hallucinations, and complex automatisms." },
    ],
  },
  inferior_temporal_gyrus: {
    id: "inferior_temporal_gyrus",
    name: "Inferior temporal gyrus",
    hierarchy: ["Prosencephalon", "Telencephalon", "Temporal lobe"],
    description: "Processes complex visual patterns and is critical for recognising objects, faces, and scenes regardless of viewing angle or size. It represents the endpoint of the ventral 'what' visual stream flowing from the occipital lobe.",
    function: "Complex visual pattern recognition",
    clinicalNote: "Bilateral damage to the fusiform face area within this region produces prosopagnosia — the inability to recognise familiar faces, including one's own in a mirror.",
    disorders: [
      { name: "Prosopagnosia", description: "Inability to recognise familiar faces including one's own reflection, despite otherwise intact vision; patients compensate using voice, gait, or hairstyle as identifying cues." },
      { name: "Visual object agnosia", description: "The patient cannot identify objects by sight but can do so by touch or sound; they may be able to accurately copy a drawing of an object without being able to name it." },
    ],
  },
  transverse_temporal_gyrus: {
    id: "transverse_temporal_gyrus",
    name: "Transverse temporal gyrus",
    hierarchy: ["Prosencephalon", "Telencephalon", "Temporal lobe"],
    description: "Primary auditory cortex (Heschl's gyri) — the first cortical region to receive and process sound from the thalamus. It performs initial frequency and temporal analysis, and is organised tonotopically (low to high pitch from lateral to medial).",
    function: "Primary sound processing",
    clinicalNote: "Bilateral lesion causes cortical deafness; unilateral lesion causes subtle deficits in temporal and spectral sound analysis but is masked by the intact contralateral hemisphere.",
    disorders: [
      { name: "Cortical deafness", description: "Bilateral destruction of Heschl's gyri results in no conscious awareness of sound despite fully intact peripheral hearing and brainstem auditory pathways." },
      { name: "Auditory processing disorder", description: "Subclinical dysfunction in the primary auditory cortex leads to difficulty understanding speech in background noise despite a completely normal audiogram." },
    ],
  },
  // Occipital gyri
  lingual_gyrus: {
    id: "lingual_gyrus",
    name: "Lingual gyrus",
    hierarchy: ["Prosencephalon", "Telencephalon", "Occipital lobe"],
    description: "Processes visual word forms and fundamental visual features including colour. It houses colour area V4 and the visual word form area, and is also thought to contribute to emotional memory and dream imagery.",
    function: "Visual word recognition & colour processing",
    clinicalNote: "Lesion causes alexia without agraphia — the patient can write normally but cannot read what they just wrote — and may cause complete loss of colour vision (achromatopsia).",
    disorders: [
      { name: "Alexia without agraphia", description: "The patient can write and speak normally but cannot read; caused by disconnection between visual cortex and left language areas, so written words cannot access meaning." },
      { name: "Achromatopsia", description: "Complete loss of colour perception — the world appears in shades of grey — due to damage to colour processing area V4 in or near the lingual gyrus." },
      { name: "Visual agnosia", description: "Failure to assign meaning to seen objects despite intact basic vision; the patient may accurately copy a drawing of a fork without recognising it as a fork." },
    ],
  },
  cuneus: {
    id: "cuneus",
    name: "Cuneus",
    hierarchy: ["Prosencephalon", "Telencephalon", "Occipital lobe"],
    description: "Processes basic visual information from the inferior portion of the contralateral visual field. It contains part of the primary visual cortex (V1) and is important for early-stage analysis of visual contrast and spatial frequency.",
    function: "Lower visual field processing",
    clinicalNote: "Lesion produces a superior homonymous quadrantanopia — the patient loses the upper portion of the contralateral visual field, which corresponds to the lower retina processed by the cuneus.",
    disorders: [
      { name: "Quadrantanopia", description: "Cuneus lesion causes loss of the contralateral upper visual field quadrant; patients may be unaware until they notice missing areas while reading or driving." },
      { name: "Visual field defects", description: "Partial V1 lesions create scotomas — blind spots in specific retinotopically defined regions of the visual field that the patient adapts to using compensatory eye movements." },
    ],
  },
  lateral_occipital_cortex: {
    id: "lateral_occipital_cortex",
    name: "Lateral occipital cortex",
    hierarchy: ["Prosencephalon", "Telencephalon", "Occipital lobe"],
    description: "Recognises objects and shapes independent of size, viewpoint, or illumination. It represents a mid-stage of the ventral visual stream, combining low-level features into coherent object representations before they reach the temporal lobe for identification.",
    function: "Object & shape recognition",
    clinicalNote: "Damage causes visual object agnosia — the patient can draw or describe objects accurately but cannot identify them, illustrating a failure of perception-to-recognition.",
    disorders: [
      { name: "Visual agnosia", description: "Inability to recognise or categorise objects visually despite intact basic vision; the patient can see lines and colours but cannot assemble them into a recognised whole." },
      { name: "Apperceptive agnosia", description: "Failure at the perceptual integration stage — the patient cannot copy or match shapes correctly, indicating that a stable, unified visual percept cannot be formed." },
    ],
  },
  // Cerebellum & brainstem
  cerebellum: {
    id: "cerebellum",
    name: "Cerebellum",
    hierarchy: ["Rhombencephalon", "Metencephalon"],
    description: "Coordinates movement, balance, and fine-tunes motor learning by comparing intended versus actual movements. Though it constitutes only 10% of brain volume, it contains over half of all brain neurons, reflecting its complex internal computation.",
    function: "Movement coordination & balance",
    clinicalNote: "Lesion causes ipsilateral ataxia, dysmetria, intention tremor, dysdiadochokinesia, and nystagmus — remembered by the mnemonic DANISH (Dysdiadochokinesia, Ataxia, Nystagmus, Intention tremor, Slurred speech, Hypotonia).",
    disorders: [
      { name: "Cerebellar ataxia", description: "Unsteady wide-based gait with incoordination of limbs; caused by genetic degeneration, autoimmune attack, toxins, or vascular events affecting cerebellar circuits." },
      { name: "Multiple sclerosis", description: "Demyelinating plaques in the cerebellum and its connections cause the classic Charcot triad: intention tremor, scanning (staccato) speech, and nystagmus." },
      { name: "Alcoholic cerebellar degeneration", description: "Chronic alcohol toxicity preferentially damages the anterior vermis, causing gait ataxia with relatively preserved upper limb coordination and speech." },
    ],
  },
  midbrain: {
    id: "midbrain",
    name: "Midbrain",
    hierarchy: ["Mesencephalon"],
    description: "Relays motor and sensory signals between the cerebrum and lower brain, and controls eye movement and auditory reflexes. It houses the substantia nigra, the brain's primary source of dopamine, whose degeneration is the hallmark of Parkinson's disease.",
    function: "Eye movement control & dopamine production",
    clinicalNote: "Substantia nigra degeneration causes Parkinson's disease; dorsal midbrain compression produces Parinaud syndrome (upgaze palsy, convergence nystagmus) from pineal or tectal lesions.",
    disorders: [
      { name: "Parkinson's disease", description: "Loss of dopaminergic substantia nigra neurons depletes striatal dopamine, causing the cardinal features of bradykinesia, resting tremor, rigidity, and postural instability." },
      { name: "Weber's syndrome", description: "Midbrain stroke causing ipsilateral CN III palsy (dilated unresponsive pupil, ptosis, eye deviated down and out) combined with contralateral hemiplegia from corticospinal tract involvement." },
      { name: "Parinaud syndrome", description: "Dorsal midbrain compression from a pineal tumour causes upgaze palsy, convergence-retraction nystagmus, and pseudo-Argyll Robertson pupils that accommodate but do not react to light." },
    ],
  },
  pons: {
    id: "pons",
    name: "Pons",
    hierarchy: ["Rhombencephalon", "Metencephalon"],
    description: "Bridges the cortex and cerebellum, and contains nuclei regulating sleep, respiration, facial sensation, and eye movement. Its name means 'bridge' in Latin, reflecting its role as a relay between higher brain centres and the cerebellum.",
    function: "Sleep regulation & facial sensation relay",
    clinicalNote: "Rapid osmotic correction of severe hyponatraemia causes central pontine myelinolysis; ventral pontine haemorrhage causes locked-in syndrome — awake but completely paralysed.",
    disorders: [
      { name: "Locked-in syndrome", description: "Bilateral ventral pontine infarction destroys corticospinal and corticobulbar tracts, leaving the patient fully conscious and aware but able to move only the eyes vertically." },
      { name: "Central pontine myelinolysis", description: "Overly rapid correction of severe hyponatraemia destroys the myelin sheaths of pontine fibres, causing acute quadriplegia, dysphagia, and dysarthria." },
      { name: "Multiple sclerosis", description: "Pontine plaques affect cranial nerve nuclei, producing the pathognomonic internuclear ophthalmoplegia — failure of adduction in the ipsilateral eye on lateral gaze, with nystagmus in the abducting eye." },
    ],
  },
  medulla_oblongata: {
    id: "medulla_oblongata",
    name: "Medulla oblongata",
    hierarchy: ["Rhombencephalon", "Myelencephalon"],
    description: "Controls the most fundamental autonomic functions: heart rate, blood pressure, breathing, and swallowing. It is also where the major motor and sensory tracts cross from one side of the body to the other (the pyramidal decussation).",
    function: "Heart rate, breathing & swallowing",
    clinicalNote: "Lateral medullary (Wallenberg) syndrome from posterior inferior cerebellar artery occlusion causes ipsilateral facial sensory loss, dysphagia, and Horner's syndrome, plus contralateral body pain and temperature loss.",
    disorders: [
      { name: "Wallenberg syndrome", description: "Lateral medullary infarction producing a distinctive crossed sensory pattern: ipsilateral loss of facial pain and temperature plus contralateral body pain and temperature loss, with dysphagia and ipsilateral Horner's syndrome." },
      { name: "Bulbar palsy", description: "Lower motor neuron lesion of cranial nerves IX–XII causes nasal, quiet speech, dysphagia, and wasting and fasciculations of the tongue; seen in ALS and Guillain-Barré syndrome." },
      { name: "Respiratory failure", description: "Damage to the medullary respiratory centres (pre-Bötzinger complex) abolishes the breathing drive; this is the cause of death in brainstem herniation and high cervical spinal cord injury." },
    ],
  },
  // Deep / subcortical structures
  thalamus: {
    id: "thalamus",
    name: "Thalamus",
    hierarchy: ["Prosencephalon", "Diencephalon"],
    description: "Central relay station that routes virtually all sensory and motor signals to the cortex. Almost no sensory information reaches the cortex without first being processed by a specific thalamic nucleus, making the thalamus the brain's ultimate gatekeeper.",
    function: "Sensory & motor signal relay hub",
    clinicalNote: "Thalamic stroke causes sudden dense contralateral hemisensory loss; months later this may transform into severe burning thalamic pain syndrome (Dejerine-Roussy syndrome).",
    disorders: [
      { name: "Thalamic stroke", description: "Paramedian or posterolateral thalamic infarcts cause sudden contralateral hemisensory loss, hemi-ataxia, and sometimes vertical gaze palsy or memory impairment depending on which nuclei are affected." },
      { name: "Thalamic pain syndrome", description: "Weeks after a thalamic stroke, severe burning or aching dysaesthesia develops on the previously anaesthetic side; allodynia (pain from gentle touch) is characteristic and treatment is difficult." },
      { name: "Fatal familial insomnia", description: "Prion disease that selectively destroys thalamic nuclei, causing a progressive inability to sleep, autonomic dysfunction, and eventually stupor and death within months of onset." },
    ],
  },
  hypothalamus: {
    id: "hypothalamus",
    name: "Hypothalamus",
    hierarchy: ["Prosencephalon", "Diencephalon"],
    description: "Master regulator of the body's internal environment, controlling hormone release, hunger, thirst, body temperature, and the sleep-wake cycle through its intimate connection with the pituitary gland. Despite being only the size of an almond, it exerts control over virtually every organ in the body.",
    function: "Hormonal control & homeostasis",
    clinicalNote: "Lesion can cause diabetes insipidus (ADH deficiency), hypothalamic obesity, or Kallmann syndrome; tumours here (craniopharyngiomas) are notorious for producing complex endocrine and visual deficits.",
    disorders: [
      { name: "Diabetes insipidus", description: "ADH (vasopressin) deficiency or renal insensitivity causes inability to concentrate urine, resulting in massive dilute urine output and intense thirst that must be quenched continuously to prevent dehydration." },
      { name: "Kallmann syndrome", description: "Failure of GnRH neuron migration into the hypothalamus causes absent puberty combined with anosmia; treated with sex hormone replacement or pulsatile GnRH therapy to induce fertility." },
      { name: "Hypothalamic obesity", description: "Damage to the ventromedial hypothalamus removes the satiety signal, producing insatiable hunger and severe, treatment-resistant obesity regardless of diet." },
    ],
    hormones: [
      { name: "CRH (Corticotropin-releasing hormone)", description: "Stimulates the anterior pituitary to release ACTH, which in turn drives the adrenal cortex to produce cortisol — the body's primary stress hormone." },
      { name: "TRH (Thyrotropin-releasing hormone)", description: "Stimulates pituitary TSH release, which drives the thyroid gland to produce T3 and T4; these hormones regulate metabolism, temperature, and heart rate throughout the body." },
      { name: "GnRH (Gonadotropin-releasing hormone)", description: "Drives pulsatile release of FSH and LH from the pituitary, which control gonadal sex hormone production, the menstrual cycle, and spermatogenesis." },
      { name: "GHRH (Growth hormone-releasing hormone)", description: "Stimulates the pituitary to secrete growth hormone, which promotes linear bone growth in children and regulates body composition, fat metabolism, and muscle mass in adults." },
      { name: "Somatostatin", description: "Inhibits growth hormone and TSH release from the pituitary; also suppresses insulin and glucagon secretion from the pancreas, acting as a broad brake on anabolic signalling." },
      { name: "ADH (Vasopressin)", description: "Promotes water reabsorption in the renal collecting ducts to concentrate urine and maintain blood osmolality; also causes vasoconstriction to support blood pressure during haemorrhage." },
      { name: "Oxytocin", description: "Triggers uterine contractions during labour and milk let-down during breastfeeding; also promotes trust, social bonding, and pair-bonding behaviour — often called the 'love hormone'." },
    ],
  },
  hippocampus: {
    id: "hippocampus",
    name: "Hippocampus",
    hierarchy: ["Prosencephalon", "Telencephalon", "Limbic system"],
    description: "Essential for converting short-term experiences into lasting long-term memories and for spatial navigation via its 'place cells'. It is one of the few brain regions that generates new neurons throughout life (neurogenesis), a process disrupted by chronic stress and depression.",
    function: "New memory formation & spatial navigation",
    clinicalNote: "The first structure destroyed in Alzheimer's disease — hippocampal atrophy is the earliest structural MRI sign; bilateral surgical removal (the famous H.M. case) produced permanent inability to form any new memories.",
    disorders: [
      { name: "Alzheimer's disease", description: "Hippocampal CA1 neurons are among the first destroyed by neurofibrillary tangles, causing anterograde amnesia — inability to form new memories — as the signature early symptom." },
      { name: "Temporal lobe epilepsy", description: "Hippocampal sclerosis (loss of CA1-CA4 neurons with gliosis) is the most common cause; seizures arise in the damaged hippocampus and spread, impairing consciousness and often causing post-ictal amnesia." },
      { name: "PTSD", description: "Chronic stress reduces hippocampal volume and suppresses neurogenesis, impairing contextual fear extinction and trapping trauma memories in a state of perpetual threat without temporal context." },
    ],
  },
  amygdala: {
    id: "amygdala",
    name: "Amygdala",
    hierarchy: ["Prosencephalon", "Telencephalon", "Limbic system"],
    description: "Processes fear, emotional memories, and threat responses, and modulates how strongly emotional events are stored in memory. It receives input from all sensory systems and can trigger the fight-or-flight response in milliseconds, even before conscious awareness of a threat.",
    function: "Fear processing & emotional memory",
    clinicalNote: "Hyperactive amygdala underlies anxiety disorders and PTSD; bilateral destruction causes Klüver-Bucy syndrome — complete fearlessness and hypersexuality — most commonly seen after herpes simplex encephalitis.",
    disorders: [
      { name: "PTSD", description: "Amygdala hyperactivity amplifies fear responses to non-threatening stimuli; reduced prefrontal control prevents extinction of the traumatic memory, keeping the patient in a state of chronic threat vigilance." },
      { name: "Anxiety disorders", description: "Generalised anxiety, panic disorder, and social anxiety all show amygdala hyperreactivity; the amygdala fires before the cortex has a chance to rationally assess the situation." },
      { name: "Phobias", description: "Conditioned fear responses are encoded in the basolateral amygdala nucleus; exposure therapy creates new inhibitory memories in the prefrontal cortex that compete with, but do not erase, the amygdala fear memory." },
      { name: "Klüver-Bucy syndrome", description: "Bilateral amygdala destruction causes fearlessness toward natural threats, hypersexuality, oral fixation (placing all objects in the mouth), and visual agnosia; most often caused by herpes simplex encephalitis." },
    ],
  },
  caudate_nucleus: {
    id: "caudate_nucleus",
    name: "Caudate nucleus",
    hierarchy: ["Prosencephalon", "Telencephalon", "Basal ganglia"],
    description: "Part of the dorsal striatum, the caudate nucleus drives goal-directed behaviour and habit formation by reinforcing actions that lead to rewards. It receives dense dopaminergic input from the midbrain and relays through the basal ganglia loop to influence frontal decision-making.",
    function: "Goal-directed learning & habit formation",
    clinicalNote: "Striatal atrophy on MRI (loss of the normal caudate bulge) is a radiological hallmark of Huntington's disease; caudate hyperactivity is a consistent finding in OCD neuroimaging.",
    disorders: [
      { name: "Huntington's disease", description: "Autosomal dominant CAG repeat expansion on chromosome 4 causes progressive loss of striatal medium spiny neurons, leading to choreiform movements, cognitive decline, and psychiatric symptoms." },
      { name: "OCD", description: "Hyperactivity in the caudate nucleus disrupts the basal ganglia 'mental gear-shifting' mechanism, locking patients in repetitive thought-action cycles that cannot be voluntarily stopped." },
      { name: "Tourette syndrome", description: "Aberrant striatal circuits produce involuntary motor and vocal tics; dopamine dysregulation in the caudate nucleus plays a central role, explaining why dopamine-blocking drugs reduce tics." },
    ],
  },
  putamen: {
    id: "putamen",
    name: "Putamen",
    hierarchy: ["Prosencephalon", "Telencephalon", "Basal ganglia"],
    description: "Regulates the speed and fluency of movement and is the primary site of motor skill learning within the basal ganglia. Together with the caudate nucleus it forms the striatum, which receives direct dopaminergic input from the substantia nigra.",
    function: "Motor skill learning & movement regulation",
    clinicalNote: "Dopaminergic deafferentation of the putamen from substantia nigra degeneration is the primary cause of Parkinson's disease bradykinesia and rigidity.",
    disorders: [
      { name: "Parkinson's disease", description: "Loss of dopamine input to the putamen reduces its inhibitory drive, over-activating the globus pallidus and suppressing thalamo-cortical motor circuits — producing bradykinesia, rigidity, and the resting tremor." },
      { name: "Huntington's disease", description: "Putamen is heavily degenerated alongside the caudate; the loss of inhibitory striatal output disinhibits the thalamus in a different pattern from Parkinson's, producing the characteristic involuntary choreiform movements." },
      { name: "Dystonia", description: "Abnormal basal ganglia signalling through the putamen causes sustained co-contraction of agonist and antagonist muscles, producing twisting postures and repetitive movements." },
    ],
  },
  globus_pallidus: {
    id: "globus_pallidus",
    name: "Globus pallidus",
    hierarchy: ["Prosencephalon", "Telencephalon", "Basal ganglia"],
    description: "The main output nucleus of the basal ganglia, modulating motor activity by sending inhibitory signals to the thalamus. The internal segment (GPi) is the primary inhibitory gate, while the external segment (GPe) is part of the indirect pathway that fine-tunes movement suppression.",
    function: "Basal ganglia motor output gate",
    clinicalNote: "The internal globus pallidus (GPi) is one of the primary deep-brain stimulation (DBS) targets for both Parkinson's disease and generalised dystonia.",
    disorders: [
      { name: "Parkinson's disease", description: "Overactive GPi excessively inhibits the motor thalamus, reducing cortical motor activation. High-frequency DBS of GPi disrupts this pathological over-inhibition and restores near-normal motor output." },
      { name: "Dystonia", description: "Abnormal globus pallidus firing rates disrupt the precise timing of movement suppression, resulting in unintended co-contraction of opposing muscle groups and sustained abnormal postures." },
      { name: "Hemiballismus", description: "Subthalamic nucleus lesion (often small stroke) disinhibits the globus pallidus, causing violent, involuntary flinging movements of the contralateral arm and leg." },
    ],
  },
  corpus_callosum: {
    id: "corpus_callosum",
    name: "Corpus callosum",
    hierarchy: ["Prosencephalon", "Telencephalon"],
    description: "The largest white-matter tract in the brain, containing over 200 million axons connecting corresponding regions of the left and right cerebral hemispheres. It allows the two halves of the brain to share information in real time, enabling coordinated perception and action.",
    function: "Interhemispheric communication",
    clinicalNote: "Surgical section (callosotomy) for severe epilepsy creates a 'split brain' in which each hemisphere functions independently; congenital agenesis is found in various neurodevelopmental syndromes.",
    disorders: [
      { name: "Split-brain syndrome", description: "Following surgical callosotomy, each hemisphere operates independently; objects shown only to the left visual field cannot be named (right hemisphere has no speech), revealing the normally hidden dominance of the left hemisphere for language." },
      { name: "Alien hand syndrome", description: "Anterior callosal lesion disconnects the hemispheres' motor plans, causing one hand (usually the left) to move involuntarily and purposefully, often opposing the patient's conscious intentions." },
      { name: "Agenesis of corpus callosum", description: "Congenital absence of the corpus callosum is often asymptomatic but can be associated with intellectual disability, epilepsy, and subtle interhemispheric integration deficits." },
    ],
  },
  fornix: {
    id: "fornix",
    name: "Fornix",
    hierarchy: ["Prosencephalon", "Telencephalon", "Limbic system"],
    description: "C-shaped white-matter arc that carries signals from the hippocampus to the mammillary bodies and hypothalamus, forming the main output pathway of the hippocampal formation. It is a critical node of the Papez circuit, the neural loop underlying episodic memory and emotion.",
    function: "Hippocampo-hypothalamic memory relay",
    clinicalNote: "Bilateral fornix damage — from tumour, infarct, or surgical injury — causes severe anterograde amnesia with relatively intact intelligence and personality.",
    disorders: [
      { name: "Amnestic syndrome", description: "Bilateral fornix lesions (e.g., from a colloid cyst pressing on the columns of the fornix) cause profound anterograde amnesia — inability to form new episodic memories — while intelligence and remote memory remain largely preserved." },
      { name: "Korsakoff syndrome", description: "Chronic thiamine deficiency from alcoholism damages the mammillary bodies and fornix within the Papez circuit, producing dense amnesia, confabulation (unconscious gap-filling with false memories), and emotional blunting." },
    ],
  },
  red_nucleus: {
    id: "red_nucleus",
    name: "Red nucleus",
    hierarchy: ["Mesencephalon"],
    description: "Midbrain structure that coordinates limb movements via the rubrospinal tract, serving as an alternative motor pathway when the corticospinal tract is damaged. Its pink colour in fresh brain tissue is due to a high iron content and rich vascularity.",
    function: "Limb movement coordination",
    clinicalNote: "Lesion combining with nearby CN III produces Claude's syndrome: ipsilateral oculomotor palsy (ptosis, mydriasis) with contralateral limb ataxia from rubral pathway damage.",
    disorders: [
      { name: "Claude's syndrome", description: "Midbrain tegmental lesion combining ipsilateral CN III palsy (ptosis, dilated pupil, downward-outward eye deviation) with contralateral limb ataxia due to damage to the superior cerebellar peduncle fibres near the red nucleus." },
      { name: "Cerebellar (rubral) tremor", description: "Disruption of the dentato-rubro-thalamic tract produces a coarse, high-amplitude intention tremor that worsens as the limb approaches its target; also called 'rubral' or 'Holmes' tremor." },
    ],
  },
};

export const anatomyData = structures;
