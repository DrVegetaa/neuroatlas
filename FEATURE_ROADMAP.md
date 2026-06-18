# NeuroAtlas — Feature Roadmap

> Forward-looking plan for the two major upcoming feature areas.
> Update this document as decisions are made. Do NOT implement anything
> from this doc without confirming with the user first.

---

## FEATURE A — Pathology Layer

### Vision
A user selects a brain region (or activates a disease mode) and sees how that
region looks in a disease state — visually on the 3D brain and contextually in
the info panel. Two sub-features:

---

### A1 — Stroke Simulator

**What the user described:**
- User taps a brain region → simulates a stroke at that location
- 3D brain visually reflects the "lesion" (darkening, colour change, texture)
- Shows expected clinical deficits for that territory
- Links to the clinical assessment tools already built

**Technical design (planned, not built):**

| Component | Plan |
|---|---|
| Lesion state | New Zustand store `useLesionStore` — holds `{ regionId, type: 'stroke' }` |
| Visual effect | In `Brain.tsx` `useFrame`: stroked region → dark red/brown colour + reduced opacity pulse (ischaemia look). Penumbra regions (neighbours) → pale amber dimming |
| Stroke territories | New data file `src/data/strokeTerritories.ts` — maps vascular territory (MCA, ACA, PCA, PICA, basilar) to a list of mesh ids it supplies |
| Territory picker | Optional second mode: instead of tapping one gyrus, pick a vessel → all regions in its territory light up as a group |
| Clinical output | On stroke activation: auto-open AssessmentRunner with NIHSS pre-loaded for that region |
| Info panel | New "Lesion" tab (or extends existing "clinical" tab): shows expected deficit, likely vessel involved, rehabilitation targets |

**LOCKED decisions:**
- ✅ Entry: right-click (or long-press) on any gyrus/region → context menu offers "Simulate stroke here"
- ✅ Strokes are vessel-driven — the simulator must reflect which vessel supplies that region and where that vessel is prone to rupture (atherosclerosis at curves, bifurcations, fossas — turbulent-flow zones)
- ✅ Visual: dark necrotic core (dark red/brown) on the clicked region + pale amber penumbra on adjacent territory regions
- ✅ Works alongside normal region selection — it is a right-click action, not a separate mode

**Vascular anatomy for the data file (`strokeTerritories.ts`):**
Atherosclerosis and thrombus formation preferentially occur where blood flow transitions from laminar to turbulent:
- Arterial bifurcations (flow dividers create oscillatory shear stress on outer walls)
- Tight curves (centrifugal force creates secondary flow, endothelial stress)
- Fossas and anatomical recesses (flow separation, stasis)

Common rupture / occlusion sites to model:

| Vessel | Common site | Why |
|---|---|---|
| ICA | Carotid bifurcation (neck) + siphon (S-curve intracranially) | Bifurcation turbulence; siphon = repeated bending |
| MCA | M1 origin + MCA bifurcation | High flow + bifurcation; lenticulostriates branch here |
| ACA | AComA junction | Bifurcation + communicating artery intersection |
| PCA | PCA origin from basilar tip | Basilar tip bifurcation — most common aneurysm site |
| Basilar | Mid-basilar + basilar tip | Long perforating-vessel stretch; tip bifurcation |
| Vertebral | V4 + PICA origin | Vessel turns sharply here; PICA origin = Wallenberg site |
| Lenticulostriates | Entire course (penetrating) | Small vessel disease — hypertensive lacunar strokes |

**Stroke territories to model (mesh ids):**

| Vessel | Regions supplied |
|---|---|
| MCA (cortical) | precentral_gyrus, postcentral_gyrus, superior_frontal_gyrus, middle_frontal_gyrus, inferior_frontal_gyrus, superior_temporal_gyrus, middle_temporal_gyrus, supramarginal_gyrus, angular_gyrus, insula |
| MCA (deep / lenticulostriate) | caudate_nucleus, putamen, globus_pallidus |
| ACA | superior_frontal_gyrus, paracentral_lobule, cingulate_gyrus, corpus_callosum |
| PCA | cuneus, lingual_gyrus, lateral_occipital_cortex, occipital_pole, fusiform_gyrus, inferior_temporal_gyrus, thalamus, hippocampus, parahippocampal_gyrus |
| PICA / vertebral | cerebellum, medulla_oblongata |
| Basilar / perforators | pons, midbrain |
| Thalamo-perforators (PCA P1) | thalamus, hypothalamus |

---

### A2 — Disease Progression Viewer

**What the user described:**
- Split-screen: LEFT = normal 3D brain, RIGHT = disease-state brain
- Disease-state brain shows affected regions with atrophy/changes + pulsating animation
- Progression through stages (early → mid → late)
- Diseases: Alzheimer's, Huntington's, ADHD, neuropsychiatric (schizophrenia, bipolar, PTSD), others TBD

**Technical design (planned, not built):**

| Component | Plan |
|---|---|
| Split view | `App.tsx` gains a `diseaseMode` flag. In disease mode: two side-by-side `<Canvas>` instances — left is the existing normal brain, right is the same GLB but with disease-state materials applied |
| Disease data | New `src/data/diseases.ts` — each disease entry defines: affected regions by stage, visual style per stage (atrophy colour, opacity, pulse speed), description, clinical notes |
| Atrophy visual | Affected meshes → desaturated grey-brown colour + reduced scale (simulated shrinkage via mesh scale) + pulsating low emissive glow to draw attention |
| Stage slider | A timeline/slider control (1–4 stages) — moving it updates which regions show atrophy and how severe |
| Disease selector | New left-panel tab or a top-bar disease picker |
| CT scan window | Phase 2: a 2D image panel showing representative axial CT/MRI slices alongside the 3D model. Uses pre-made reference images (not real patient DICOM — that requires HIPAA-compliant infrastructure). Slices change with the stage slider |

**Disease-specific region maps (to be authored in `diseases.ts`):**

| Disease | Primary regions | Progression pattern |
|---|---|---|
| Alzheimer's disease | hippocampus, parahippocampal_gyrus, angular_gyrus, precuneus, middle_temporal_gyrus | Medial temporal → parietal → frontal (Braak staging) |
| Huntington's disease | caudate_nucleus, putamen, globus_pallidus | Striatal (caudate first, then putamen) → cortical |
| ADHD | middle_frontal_gyrus, superior_frontal_gyrus, cingulate_gyrus, caudate_nucleus, cerebellum | Reduced volume/activity (not atrophy per se — developmental lag) |
| Schizophrenia | superior_temporal_gyrus, middle_frontal_gyrus, hippocampus, thalamus | Gray-matter reduction — temporal + prefrontal + thalamus |
| Parkinson's disease | midbrain (SNc), putamen, globus_pallidus | SNc degeneration → striatal dysfunction |
| Major depression | cingulate_gyrus, hippocampus, amygdala, middle_frontal_gyrus | Hippocampal volume loss, PFC hypoactivity, amygdala hyperactivity |
| PTSD | amygdala, hippocampus, cingulate_gyrus | Amygdala hyperactivation, hippocampal shrinkage, ACC suppression |
| More TBD | — | User to define additional diseases |

**LOCKED decisions:**
- ✅ Does NOT replace the current view — slides in from the right as a second panel alongside the existing brain. Has a close button.
- ✅ Stage count: 4 stages per disease (normal → early → moderate → severe)
- ✅ Atrophy visual: colour-only for v1 (grey-brown desaturation + pulsating emissive). Scale-down is a Phase 2 enhancement.
- ✅ Diseases link to relevant pathways where applicable (e.g. Alzheimer's → Papez circuit)
- ✅ CT images: pre-made reference images (radiology atlas / Creative Commons). No real patient DICOM.
- ✅ Additional diseases: marked as UNDER PROGRESS — build the 7 listed first, then expand.

**Diseases — status:**

| Disease | Status |
|---|---|
| Alzheimer's disease | To build |
| Huntington's disease | To build |
| ADHD | To build |
| Schizophrenia | To build |
| Parkinson's disease | To build |
| Major depression | To build |
| PTSD | To build |
| Others | UNDER PROGRESS — to be defined later |

---

### A3 — CT/MRI Integration (Phase 2, later)

**What the user described:**
- Real CT scan of a normal human brain shown alongside the 3D model
- The scan "changes" as disease state progresses

**Technical reality:**
Real DICOM CT/MRI requires:
- A DICOM viewer library (e.g. Cornerstone.js)
- De-identified patient data (ethical + legal approval)
- Significant infrastructure

**Practical v1 approach:**
Use high-quality pre-made reference images (radiology atlases, Creative Commons medical illustrations) that represent each disease stage. No real patient data. Display as a 2D image panel that changes with the stage slider. A placeholder "DICOM viewer" can be added later when infrastructure is ready.

---

## FEATURE B — IQ / EQ Assessment Battery

### Vision
A structured multi-domain cognitive and emotional intelligence test battery.
After completion, the user receives a personal cognitive profile mapped back
to brain regions — showing which regions drove their performance and which
areas could benefit from training.

---

### B1 — Pre-implementation requirements

**LOCKED decisions:**
- ✅ Reference framework: **Swedish clinical standard** = WAIS-IV (Swedish normative standardisation, published by Pearson/Psykologiförlaget). Sweden does not have a unique national IQ test — they use the Swedish-normed WAIS-IV in clinical and research settings.
- ✅ NOT set in stone — pending psychologist consultation. Build as an educational adaptation with disclaimer.
- ✅ EQ: no specific Swedish standard; EQ-i 2.0 is the most widely used in Scandinavian clinical practice. Use as framework.

**Psychologist consultation (user to arrange) — answers needed before building:**
- [ ] Which WAIS-IV subtests to include (target 20–30 min total battery)?
- [ ] Licensing approach: adaptation with disclaimer vs. licensed instrument?
- [ ] Age bands: 18–30, 31–45, 46–60, 60+?
- [ ] Any Swedish-specific norms to prioritise?

---

### B2 — Cognitive domains and brain region mapping

**IQ domains → brain regions:**

| Domain | What it measures | Primary regions |
|---|---|---|
| Verbal comprehension | Vocabulary, reasoning with words | superior_temporal_gyrus, inferior_frontal_gyrus, angular_gyrus |
| Perceptual reasoning | Matrix reasoning, spatial patterns | superior_parietal_lobule, precuneus, lateral_occipital_cortex |
| Working memory | Digit span, mental arithmetic | middle_frontal_gyrus, inferior_parietal_lobule, cingulate_gyrus |
| Processing speed | Rapid symbol search, coding | precentral_gyrus, caudate_nucleus, cerebellum |
| Fluid reasoning | Novel problem solving | middle_frontal_gyrus, parietal_lobe, cingulate_gyrus |
| Long-term memory | Delayed recall, recognition | hippocampus, parahippocampal_gyrus, fornix |

**EQ domains → brain regions:**

| Domain | What it measures | Primary regions |
|---|---|---|
| Emotional perception | Recognise emotions in faces/voices | amygdala, fusiform_gyrus, superior_temporal_gyrus |
| Emotional regulation | Manage own emotional responses | cingulate_gyrus, middle_frontal_gyrus, amygdala |
| Empathy | Understand others' perspectives | angular_gyrus, inferior_frontal_gyrus, insula |
| Social reasoning | Navigate social situations | middle_frontal_gyrus, superior_temporal_gyrus, amygdala |

---

### B3 — Technical design (planned, not built)

| Component | Plan |
|---|---|
| Battery runner | New `src/components/BatteryRunner.tsx` — multi-step wizard, one subtest at a time, progress bar |
| Battery data | New `src/data/iqBattery.ts` and `src/data/eqBattery.ts` — subtest definitions, questions, scoring |
| Result store | Extend `useAssessmentStore` with `batteryResult: BatteryResult` — domain scores + percentile comparisons |
| Profile view | New `src/components/CognitiveProfile.tsx` — radar/spider chart of domain scores (no new chart library needed — can be SVG-based) |
| Brain map | After battery: 3D brain highlights regions proportionally to performance — low-scoring domain regions pulse amber, high-scoring regions glow brighter |
| Entry point | Top-level "Test yourself" or "Assess" button separate from the region-click flow — this is a full-brain experience, not region-specific |

---

### B4 — Sequencing

1. **Now:** psychologist consultation (user action, no code)
2. **After consultation:** define the subtest list, adapt questions, decide licensing
3. **Then:** build `iqBattery.ts` + `eqBattery.ts` data files
4. **Then:** build `BatteryRunner.tsx` (the multi-step wizard)
5. **Then:** build `CognitiveProfile.tsx` (the radar result chart + brain highlight)
6. **Last:** wire the brain highlight — after battery, update `useBrainStore` to
   reflect domain-score-driven regional glow

---

## Implementation order (recommended)

1. **Pathology A1** — Stroke simulator (most medically concrete, builds on existing scales)
2. **Pathology A2** — Disease progression viewer (split-screen, disease data file)
3. **IQ/EQ B** — After psychologist consultation confirms subtest list
4. **Pathology A3** — CT/MRI integration (requires additional infrastructure decisions)

---

## Open questions (for the user)

1. For the stroke simulator, should it be a mode the user deliberately enters
   ("Stroke mode ON"), or does right-clicking a region offer "Simulate stroke here"?
2. For disease progression, should the two-window view replace the current UI
   entirely, or slide in alongside it?
3. For IQ/EQ, is there a psychologist you already have in mind to consult, or
   do we need to plan around publicly available validated instruments?
4. Any diseases to add to the A2 list above?
