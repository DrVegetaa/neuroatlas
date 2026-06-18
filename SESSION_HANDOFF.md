# NeuroAtlas — AI Session Handoff
**Last updated:** 2026-06-16  
**Purpose:** Complete project onboarding for a new AI instance. Read this top-to-bottom before touching any code.

---

## 1. Who Is the User

Hussain is a **medical student** with strong anatomical knowledge but beginner-level web/3D development experience. He understands neuroscience deeply (uses terms like NIHSS, Braak staging, lenticulostriate, penumbra correctly) but needs plain explanations for React/TypeScript concepts.

**Communication style:** Be concise and direct. He approves features visually — always verify changes look correct in the browser before reporting done. He is particular about medical accuracy (called out fake CT images, wrong MRI for diseases, etc.).

---

## 2. Project Overview

**NeuroAtlas** is an interactive 3D brain anatomy educational website. Stack:
- **Vite + React 18 + TypeScript**
- **React Three Fiber (R3F)** — 3D brain rendering inside `<Canvas>`
- **@react-three/drei** — `useGLTF`, `OrbitControls`, `Bounds`, `Line`, `Sphere`, `Html`
- **Zustand** with `persist` middleware for state management
- **Three.js** direct for materials and math

**Dev server:** `npm run dev` → `http://localhost:5173`  
**Build check:** `npm run build` — must stay at zero TypeScript errors

---

## 3. Project Directory Layout

```
C:\Users\hussa\neuroatlas\
├── public/
│   ├── models/brain.glb              ← The 3D brain model (never modify)
│   └── mri/
│       ├── healthy/                   ← Healthy brain atlas (320 JPEG slices, Radiopaedia CC BY-NC-SA)
│       │   ├── axial/00–39.jpeg
│       │   ├── coronal/00–39.jpeg
│       │   └── sagittal/00–39.jpeg
│       └── diseases/                  ← Per-disease clinical imaging (see §9)
│           ├── alzheimers/mri/01–04.jpg
│           ├── parkinsons/mri/01–03.jpg
│           ├── ms/mri/01–02.jpg
│           ├── stroke/mri/01–03.jpg + ct/01.jpg
│           ├── tbi/mri/01–10.jpg + ct/01.jpg
│           ├── schizophrenia/mri/01–10.jpg
│           ├── epilepsy/mri/01–10.jpg
│           ├── als/mri/01–10.jpg
│           ├── depression/mri/01.jpg
│           ├── anxiety/mri/01.jpg
│           └── ptsd/mri/01–02.jpg
├── scripts/
│   ├── fetch_disease_mri.py           ← Downloads NIfTI from OpenNeuro, extracts JPEG slices
│   ├── fetch_wikimedia_images.py      ← Downloads Wikimedia CC images for specific diseases
│   ├── fetch_wikimedia_retry.py       ← Retry helper for rate-limited Wikimedia downloads
│   ├── fetch_psych_imaging.py         ← Downloads fMRI/research images for depression/PTSD/anxiety
│   └── probe_datasets.py              ← Probes OpenNeuro S3 to find valid T1w NIfTI paths
├── src/
│   ├── App.tsx                        ← Root layout (all overlays mounted here)
│   ├── theme.ts                       ← Shared colour constants (COLORS.*)
│   ├── main.tsx
│   ├── components/
│   │   ├── Scene.tsx                  ← R3F <Canvas> + lights + Brain + PathwayLayer
│   │   ├── Brain.tsx                  ← Per-frame mesh colouring, click/hover/right-click
│   │   ├── PathwayLayer.tsx           ← 26 pathway tubes + node markers (inside main Canvas)
│   │   ├── PathwayPanel.tsx           ← Right-float panel listing all pathways
│   │   ├── InfoPanel.tsx              ← Left panel: region info, 4 tabs
│   │   ├── ClipControls.tsx           ← Bottom-LEFT section controls
│   │   ├── ClipManager.tsx            ← Applies clip planes to main Canvas renderer
│   │   ├── CameraController.tsx       ← R-key reset (saves post-Bounds position 800ms after mount)
│   │   ├── StrokeContextMenu.tsx      ← Right-click "Simulate stroke here" popup
│   │   ├── StrokeTab.tsx              ← Stroke result display inside InfoPanel
│   │   ├── ClinicalToolsTab.tsx       ← Clinical scales + cognitive games UI
│   │   ├── AssessmentRunner.tsx       ← Modal overlay for running clinical scales
│   │   ├── GameRunner.tsx             ← Modal overlay for running cognitive games
│   │   ├── DiseaseBar.tsx             ← Bottom-center pill bar (7 disease pills)
│   │   ├── DiseasePanel.tsx           ← Right-side panel (42vw): overview tab + MRI/CT imaging tab
│   │   ├── DiseaseBrain.tsx           ← Standalone Canvas: diseased 3D brain with pathways
│   │   ├── MRIViewer.tsx              ← Full DICOM-style healthy brain atlas viewer (MRI only)
│   │   ├── NavigationHint.tsx         ← Subtle "drag to rotate" hint on first load
│   │   └── StructureLabel.tsx         ← Floating 3D label on the selected region
│   ├── data/
│   │   ├── structures.ts              ← All selectable region definitions (key = mesh name)
│   │   ├── pathways.ts                ← 26 pathways with nodes, colours, categories
│   │   ├── diseases.ts                ← 7 diseases with regions, stages, effects, clips
│   │   ├── diseaseImaging.ts          ← MRI/CT imaging data for 12 diseases (images + findings)
│   │   ├── strokeTerritories.ts       ← 6 vessel territories + REGION_ADJACENCY map
│   │   ├── clinicalScales.ts          ← NIHSS, MMSE, MoCA, etc. (educational placeholders)
│   │   └── cognitiveGames.ts          ← Memory, reaction, spatial games
│   └── store/
│       ├── useBrainStore.ts           ← hoveredId, selectedId, select(), setHovered()
│       ├── usePathwayStore.ts         ← activePathwayId, setPathway()
│       ├── useLesionStore.ts          ← stroke state: lesionRegionId, penumbraIds, contextMenu
│       ├── useClipStore.ts            ← clip plane state for main brain
│       ├── useDiseaseStore.ts         ← activeDiseaseId, stage, setDisease(), setStage()
│       ├── useMRIStore.ts             ← MRI viewer state: isOpen, view, slice, W/L
│       └── useAssessmentStore.ts      ← scale/game results, persisted; mode: clinician|curious
```

---

## 4. The GLB Mesh-Name Contract

**Critical rule:** Every `regionId` / `id` in ANY data file must exactly match the mesh name inside `brain.glb`. String must be byte-identical.

**Current brain.glb** is built from **Z-Anatomy** (CC-BY-SA 4.0).  
Blend file: `C:\Users\hussa\neuroatlas\z_anatomy_download\extracted\Z-Anatomy\Startup.blend`

**37 selectable mesh names + 1 fill:**
`precentral_gyrus`, `superior_frontal_gyrus`, `middle_frontal_gyrus`, `inferior_frontal_gyrus`,
`paracentral_lobule`, `postcentral_gyrus`, `superior_parietal_lobule`, `supramarginal_gyrus`,
`angular_gyrus`, `precuneus`, `inferior_parietal_lobule`, `superior_temporal_gyrus`,
`transverse_temporal_gyrus`, `middle_temporal_gyrus`, `inferior_temporal_gyrus`, `fusiform_gyrus`,
`parahippocampal_gyrus`, `lateral_occipital_cortex`, `lingual_gyrus`, `cuneus`, `occipital_pole`,
`cingulate_gyrus`, `insula`, `hippocampus`, `amygdala`, `thalamus`, `hypothalamus`,
`caudate_nucleus`, `putamen`, `globus_pallidus`, `corpus_callosum`, `fornix`, `red_nucleus`,
`midbrain`, `pons`, `medulla_oblongata`, `cerebellum`  
+ `brain_fill` *(non-selectable white matter fill, click-through)*

---

## 5. Core Architecture Patterns

### Brain rotation — CRITICAL
`Brain.tsx` wraps the GLB scene in `<group rotation={[0, Math.PI, 0]}>` to flip the frontal lobe toward the viewer (Z-Anatomy exports with occipital facing forward). This rotation is **not** part of the GLB scene's own `matrixWorld`.

**Any code that reads mesh positions from `useGLTF(MODEL_URL)` must apply the same rotation:**
```typescript
const BRAIN_ROT = new THREE.Matrix4().makeRotationY(Math.PI);
// In useMemo computing centroids:
c.applyMatrix4(BRAIN_ROT);
```
Forgetting this causes node markers and pathway lines to appear in mirror-image positions. **This was a production bug that caused all 26 pathways to be misaligned.**

### useFrame pattern
Always read Zustand state via `getState()` inside `useFrame` — do NOT subscribe:
```typescript
useFrame((_, delta) => {
  const { selectedId } = useBrainStore.getState();
});
```

### Separate WebGL contexts
`DiseaseBrain.tsx` has its own `<Canvas>`. Setting `gl.clippingPlanes` inside that Canvas only affects that renderer — NOT the main brain. This is intentional.

### depthTest=false for pathway lines
All pathway lines and node spheres use `depthTest=false` + `renderOrder={999}`. Applied via refs after drei creates the materials (drei's `<Line>` doesn't accept the prop directly).

### CatmullRom curve type
Always use `"centripetal"`, never `"catmullrom"`:
```typescript
new THREE.CatmullRomCurve3(pts, false, "centripetal", 0.5)
```
`"catmullrom"` causes loops between unevenly-spaced brain centroids.

### Camera reset pattern
`CameraController.tsx` calls `controls.saveState()` **800ms after mount** (after `<Bounds>` auto-fits). Calling it immediately on mount returns to the pre-Bounds far position on reset.

---

## 6. Features — Fully Built and Working

### ✅ 3D Brain + Interaction
- GLB model loads, all 37 meshes individually selectable
- Hover: faint amber glow. Click: strong amber glow, others dim to 0.35 opacity
- Right-click on any selectable region → stroke context menu
- R key resets camera to close front-facing view (post-Bounds position)

### ✅ Pathway System (26 pathways)
- `PathwayPanel` (right-float, doesn't replace InfoPanel)
- Click a pathway → brain fades to X-ray (opacity 0.15), coloured tubes appear
- **Rotation fix applied:** centroids have `BRAIN_ROT` applied, markers now correctly on brain
- **Anatomical waypoints:** `PATHWAY_VIAS` table in `PathwayLayer.tsx` defines intermediate CatmullRom control points for all 26 pathways, computed as blends of known mesh centroids (e.g. posterior limb internal capsule = `lerp(thalamus, putamen, 0.4)`)
- Pulse animation: bright dashed chunk travels forward at `curveLength × 0.45 / sec`

**All 26 pathway IDs:**
`mesolimbic`, `mesocortical`, `nigrostriatal`, `corticospinal`, `arcuate_fasciculus`,
`papez_circuit`, `ventral_visual_stream`, `fear_circuit`, `default_mode`, `auditory_language`,
`corticobulbar`, `bg_direct`, `bg_indirect`, `dentatothalamocortical`, `dcml`, `spinothalamic`,
`trigeminothalamic`, `primary_visual`, `pupillary_light_reflex`, `basal_forebrain_cholinergic`,
`hpa_axis`, `serotonergic`, `noradrenergic`, `salience_network`, `central_executive_network`, `aras`

### ✅ MRI/CT Imaging System

#### Healthy Brain Atlas Viewer (`MRIViewer.tsx`)
- Opens from toolbar, full DICOM-style panel (right side, 500px wide)
- T1 MRI atlas only (CT toggle was removed — there is NO CT atlas, only a CSS filter fake)
- 4 views: Axial, Coronal, Sagittal, 3D
- Drag-to-window/level interaction, W/L sliders, Brain/WhiteMatter/FLAIR presets
- Arrow keys for slice navigation, Escape to close
- Source: M. Debowski 2018, Radiopaedia.org, CC BY-NC-SA 4.0

#### Disease-Specific Imaging (`DiseasePanel.tsx` — MRI/CT tab)
- `diseaseImaging.ts` — 12 diseases with MRI headlines, clinical findings lists, image arrays
- `SliceViewer` — scrollable stacks (prev/next arrows + scrubber for >3 images, dots for ≤3)
- `ReferenceBrainViewer` — falls back to healthy atlas when no disease images; clearly labelled
- **CT tab is HIDDEN for diseases without real CT images** (only stroke + TBI show CT tab)
- `hasCT = (imaging?.ct?.images?.length ?? 0) > 0` computed at render time

**Disease imaging inventory:**

| Disease | MRI Images | CT Images | Source |
|---------|-----------|-----------|--------|
| Alzheimer's | 4 (coronal T1 atrophy × 2, FLAIR progression, T1 progression) | None (hidden) | Wikimedia CC BY/SA |
| Parkinson's | 3 (SWI swallow-tail sign × 2, T1 brainstem atrophy) | None | Wikimedia CC BY/CC BY 3.0 |
| MS | 2 (PSIR + DIR showing periventricular lesions) | None | Wikimedia CC BY |
| Stroke | 3 (FLAIR + DWI axial infarct × 2, DWI technique) | 1 (NCCT interhemispheric haemorrhage) | Wikimedia CC BY/SA |
| TBI | 10 (T1 structural, OpenNeuro) | 1 (NCCT same as stroke CT) | OpenNeuro CC0 + Wikimedia |
| Schizophrenia | 10 (T1 structural, lateral ventricular enlargement visible) | None | OpenNeuro CC0 (ds000030) |
| Epilepsy | 10 (T1 structural, TLE patients) | None | OpenNeuro CC0 (ds003505) |
| ALS | 10 (T1 structural, motor cortex; note: CST changes need FLAIR) | None | OpenNeuro CC0 (ds002547) |
| Depression | 1 (fMRI BOLD, emotional Stroop task) | None | Wikimedia CC BY 2.5 |
| Anxiety | 1 (fMRI BOLD, same emotional Stroop) | None | Wikimedia CC BY 2.5 |
| PTSD | 2 (MRI DID/PTSD resting-state + fMRI rCBF trauma-related) | None | Wikimedia CC BY-SA 4.0 |
| OCD | None → Reference brain viewer | None | — |

**Key clinical notes in `diseaseImaging.ts` captions:**
- Parkinson's SWI: images show NORMAL swallow-tail sign (lost in PD) — captions explain this
- Depression/Anxiety/OCD: findings text explains structural MRI is normal; fMRI shows circuit changes
- T1 structural scans labelled honestly (e.g. "CST changes need FLAIR/T2 sequence")

### ✅ Disease Progression Viewer
**7 diseases in DiseaseBar:** Alzheimer's (ALZ), Huntington's (HD), ADHD, Schizophrenia (SCZ), Parkinson's (PD), Major Depression (MDD), PTSD

**DiseasePanel tabs:**
1. **Overview** — 3D disease brain (DiseaseBrain canvas) + stage slider + affected regions + pathways
2. **MRI/CT** — imaging viewer with SliceViewer or ReferenceBrainViewer + key findings

**DiseaseBrain.tsx** — internal components: `DiseaseClipManager`, `DiseasePathwayLines`, `DiseaseModel`
- 4 pathology effects: atrophy (grey-brown slow pulse), hyperactivity (red fast pulse), hypoactivity (blue sluggish), degeneration (amber medium)
- Unaffected tissue: `opacity=0.40` when pathways active
- autoClip applies to disease Canvas renderer only — main brain untouched

| Disease | autoClip | Pathway IDs |
|---------|---------|------------|
| Alzheimer's | sagittal 0.05 | `papez_circuit`, `default_mode`, `basal_forebrain_cholinergic` |
| Huntington's | axial 0.15 | `nigrostriatal`, `bg_direct`, `bg_indirect`, `mesolimbic`, `dentatothalamocortical` |
| ADHD | none | `mesocortical`, `default_mode`, `central_executive_network` |
| Schizophrenia | sagittal 0.05 | `mesolimbic`, `mesocortical`, `arcuate_fasciculus` |
| Parkinson's | axial 0.05 | `nigrostriatal`, `bg_direct`, `bg_indirect`, `dentatothalamocortical` |
| Depression | sagittal 0.05 | `fear_circuit`, `papez_circuit`, `default_mode`, `serotonergic`, `hpa_axis` |
| PTSD | sagittal 0.05 | `fear_circuit`, `papez_circuit`, `default_mode` |

### ✅ Stroke Simulator
- Right-click → "Simulate stroke here" → vessel-driven simulation
- Lesion core: dark necrotic red (`#5C1A1A`); penumbra: amber (`#8B6914`)
- Penumbra = ONLY `REGION_ADJACENCY` neighbours within same vessel territory (NOT full territory)
- 6 vessels: MCA, ACA, PCA, PICA, Basilar, Lenticulostriate
- `penumbraIds: Set<string>` pre-computed at stroke time in `useLesionStore`
- Auto-launches NIHSS scale in InfoPanel stroke tab

### ✅ Clinical Tools (InfoPanel "Tools" tab)
- Clinician mode: NIHSS, MMSE, MoCA, and other scales (educational placeholders)
- Curious Learner mode: memory, reaction time, spatial rotation games
- Results persisted to localStorage

### ✅ Layout
- `ClipControls` — **bottom-LEFT** (`left: 24`) — never move to center (conflicts with DiseaseBar)
- `DiseaseBar` — bottom-center pill row
- `DiseasePanel` — right-side 42vw, z-index 40
- `PathwayPanel` — right-float (does NOT replace InfoPanel)

---

## 7. Python / Image Pipeline

No system Python installed. Uses **Blender 5.1's bundled Python 3.13.9**.

```
Executable: C:\Program Files\Blender Foundation\Blender 5.1\5.1\python\bin\python.exe
Packages:   C:\Users\hussa\py_packages\   (nibabel, Pillow, numpy — installed with --target)
```

**Run any script with:**
```powershell
$env:PYTHONIOENCODING = "utf-8"
& "C:\Program Files\Blender Foundation\Blender 5.1\5.1\python\bin\python.exe" scripts\<script>.py
```

**OpenNeuro data access:** Public S3 bucket, no auth required.
```
https://s3.amazonaws.com/openneuro.org/{dataset}/{path}
```
Use `scripts/probe_datasets.py` to find valid T1w paths for a new dataset (downloads `participants.tsv`, HEAD-tests common path patterns).

**Wikimedia Commons downloads:** Apply 6–8 second delays between requests to avoid HTTP 429 rate limiting.

**vite.config.ts watch ignore:** `"**/public/mri/healthy/**"` only — disease images (~120 files) are NOT ignored. If disease images don't serve, restart the dev server (Vite must discover the directory on startup).

---

## 8. What Is Pending

### 🔲 Phase 7 — WAIS-Inspired Cognitive Battery
- 4 domains: Verbal Comprehension, Perceptual Reasoning, Working Memory, Processing Speed
- Original test items (not licensed WAIS), domain profile radar chart
- "Assess Your Brain" entry button, mandatory educational disclaimer
- Files to create: `src/data/waisInspired.ts`, `src/components/WAISBattery.tsx`
- **User previously agreed to this.** Psychologist consultation may or may not still be needed — confirm before implementing clinical claims.

### 🔲 Phase 8 — Vascular Anatomy Layer
- 6 vessel territories toggle button
- Visual overlay of territory colouring on the brain
- Links to stroke simulator

### 🔲 Phase 9 — Launch Infrastructure
- ESLint configuration
- GitHub repository + CI pipeline
- Error monitoring (Sentry)
- Vercel deployment

### 🔲 2 Missing Game UIs
`cognitiveGames.ts` has data for `word-association` and `spatial-rotation` but no UI components.

### 🔲 More Disease MRI Data
- Alzheimer's: 4 images but no scrollable 10-slice T1 stack (unlike other diseases)
- OCD: currently shows reference brain (no images available) — consider adding VBM research images

### 🔲 Real Validated Scale Content
Current clinical scales are educational placeholders — require medical review before production use.

---

## 9. Known Footguns — Never Do These

1. **Never use `"catmullrom"` CatmullRom type** — produces loops. Always `"centripetal"`.

2. **Never compute pathway centroids without `BRAIN_ROT`** — Brain.tsx rotates the scene `Y=π` in a parent group. PathwayLayer must apply `c.applyMatrix4(BRAIN_ROT)` to every centroid or everything appears in mirror-image positions.

3. **Never apply clip changes from DiseasePanel to the main brain** — The disease Canvas has its own `DiseaseClipManager` (uses `useThree().gl` inside that Canvas only). Cross-renderer clip assignment is a silent bug.

4. **Never use the full vessel territory as penumbra** — penumbra = `REGION_ADJACENCY` ∩ vessel territory, not the full territory.

5. **Don't put ClipControls back at bottom-center** — conflicts with DiseaseBar. It must stay at `left: 24`.

6. **pathway line depthTest must be set via ref** — can't pass to `<Line>` as a prop; apply after drei builds the material.

7. **Never show a CT tab without real CT images** — The old MRIViewer had a CT toggle that applied grayscale CSS to MRI images. This was removed. Only show CT when `imaging.ct.images.length > 0`.

8. **Don't show T1 structural scans as "disease MRI" for functional disorders** — Depression, Anxiety, PTSD, OCD structural T1 looks normal. Use fMRI/reference images with honest labelling, or `images: []` (→ ReferenceBrainViewer) for diseases with no appropriate images.

9. **Vite watch + new public/ directories** — If you create a new subdirectory under `public/` after the dev server is running, images may not serve until you restart. The `server.watch.ignored` in `vite.config.ts` must NOT exclude that path.

10. **Camera saveState timing** — `controls.saveState()` must be called AFTER `<Bounds>` auto-fits (use `setTimeout(..., 800)`). Calling on mount returns to the pre-fit far position.

---

## 10. Last Completed Work

In this session (2026-06-16):

1. **Disease MRI audit** — Replaced generic T1 scans for diseases where structural MRI is normal:
   - Parkinson's: replaced 10 OpenNeuro T1 slices with 3 Wikimedia SWI/brainstem images
   - Alzheimer's: expanded from 2 to 4 images (added FLAIR + T1 progression comparisons)
   - Depression/Anxiety/PTSD: added fMRI BOLD research images (honest labelling)
   - Depression/Anxiety/PTSD/OCD structural T1 images deleted (were showing "normal" brains)

2. **CT tab cleanup** — CT tab hidden for all diseases without actual CT images (only stroke + TBI)

3. **Main MRIViewer CT toggle removed** — Was applying grayscale CSS filter to MRI atlas (fake CT); now viewer is MRI-only with correct "T1 MRI" label

4. **Pathway alignment fix** — Root cause: `Brain.tsx` wraps GLB in `<group rotation={[0, Math.PI, 0]}>` but PathwayLayer read raw unrotated centroids → all 26 pathway node markers were in mirror-image positions. Fix: `BRAIN_ROT = new THREE.Matrix4().makeRotationY(Math.PI)` applied in `useMemo`.

5. **Anatomically realistic pathway routes** — Added `PATHWAY_VIAS` table in `PathwayLayer.tsx` with intermediate CatmullRom control points for all 26 pathways. Waypoints are computed as lerps of known mesh centroids to represent real anatomical structures (e.g. posterior limb IC, medial forebrain bundle, optic radiations, arcuate arc, fornix columns).

**Build state:** Zero TypeScript errors. Production build clean.

---

## 11. How to Resume Next Session

**Read this file first, then ask Hussain what he wants to work on.**

Likely next directions (in rough priority order):
1. **Visual QA** — load the dev server and verify pathways now look correctly aligned and anatomically routed
2. **Phase 7 — WAIS-Inspired Cognitive Battery** (already agreed upon)
3. **Phase 8 — Vascular Anatomy Layer**
4. **Phase 9 — Launch Infrastructure** (ESLint, GitHub, Vercel)
5. **Additional diseases** — Hussain may want to expand beyond the current 7

Do NOT start implementing anything — ask Hussain what direction to go.

---

## 12. Specialized Agent

The `neuroatlas-lead-engineer` agent is configured for this project. Use it for complex multi-file builds. For quick single-file edits, work directly.

---

## 13. Memory Files

Persistent cross-session memories at:  
`C:\Users\hussa\.claude\projects\C--Users-hussa\memory\`

- `MEMORY.md` — index
- `project_neuroatlas_features.md` — feature decisions
