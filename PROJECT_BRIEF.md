# NeuroAtlas — Project Brief

> **Canonical onboarding document.** If you are an AI engineer or developer picking
> up NeuroAtlas with no prior context, read this top to bottom before touching code.
> It is intended to answer every "how does this work / why is it like this" question.

---

## 1. Project overview

**NeuroAtlas** is an interactive 3D human-brain anatomy website. It renders an
anatomically accurate brain where each anatomical structure is its own selectable
mesh. Hovering highlights a structure; clicking selects it, shows an anchored label
(e.g. *Telencephalon: Parietal lobe*) and an info panel describing that structure.

On top of pure anatomy, NeuroAtlas has grown two further layers:

1. **Pathway visualisation** — major neural pathways (corticospinal tract, Papez
   circuit, etc.) drawn as connected sequences of nodes through the 3D brain, with
   educational descriptions per pathway and per node.
2. **A dual-audience clinical/assessment layer:**
   - **Audience A — clinicians:** structured bedside assessment *scales* (e.g.
     NIHSS, GCS, aphasia screen) that score a deficit in a selected region.
   - **Audience B — public/patients:** gamified *cognitive tests* (memory span,
     reaction time, etc.) linked to a region and scored against age norms, with
     persisted history.

**Vision:** a learning + clinical-reasoning tool — ultimately a stroke-localisation
trainer and cognitive-training playground built on a shared 3D brain.

**Primary stakeholder:** a medical-student developer who is newer to 3D / web dev.
Keep explanations grounded; prefer the simplest change that works.

---

## 2. Tech stack

| Layer | Technology | Role |
|---|---|---|
| Bundler / framework | **Vite + React + TypeScript** | App shell, dev server, production build |
| 3D scene | **react-three-fiber (R3F)** | React renderer for three.js — describe the 3D scene as JSX |
| 3D helpers | **@react-three/drei** | Camera controls, `<Html>` anchored labels, loaders |
| 3D engine | **three.js** | Underlying WebGL engine (meshes, materials, raycasting) |
| State | **Zustand** | Tiny global stores for hover/selection, pathways, assessments |
| Persistence | **zustand/middleware `persist`** | Mirrors assessment history to `localStorage` (no extra dependency) |
| Models | **glTF/GLB** exported from **Z-Anatomy** (BodyParts3D-derived) | One named mesh per structure |
| Model pipeline | **Blender (Python script)** | Filters Z-Anatomy `Startup.blend` → `public/models/brain.glb` |

> **No new dependency** should be added without a clear reason. `persist` is part of
> zustand, not a separate package.

---

## 3. File map (`src/`)

| File | What it does |
|---|---|
| `main.tsx` | React entry point; mounts `<App />` |
| `App.tsx` | Top-level layout: `<Scene>` fills the screen; 2D panels overlay it |
| `theme.ts` | `COLORS` design tokens (single source of truth for palette) |
| `vite-env.d.ts` | Vite type shims |
| **Components** | |
| `components/Scene.tsx` | The R3F `<Canvas>`, lighting, camera/controls, mounts `<Brain>` + `<PathwayLayer>` |
| `components/Brain.tsx` | Loads `brain.glb`, wires pointer events per mesh, drives per-frame highlight/dim animation in `useFrame` |
| `components/StructureLabel.tsx` | The anchored label pill (drei `<Html>`) shown over the selected structure |
| `components/InfoPanel.tsx` | Left-side 2D panel; tabbed (details / disorders / **tools**) view of the selected structure |
| `components/ClinicalToolsTab.tsx` | The "tools" tab inside InfoPanel — lists region scales + games |
| `components/PathwayPanel.tsx` | Right-floating panel: pick a pathway, see its nodes + descriptions |
| `components/PathwayLayer.tsx` | Draws the active pathway's nodes/edges in the 3D scene |
| `components/AssessmentRunner.tsx` | Right-floating wizard that runs a clinical scale one question at a time |
| `components/GameRunner.tsx` | Right-floating runner for cognitive games (memory-span + reaction-time implemented inline) |
| `components/ClipControls.tsx` | UI for cross-section/clip plane controls |
| `components/ClipManager.tsx` | Applies clipping planes to the brain materials |
| `components/NavigationHint.tsx` | First-load hint overlay (how to orbit/zoom) |
| **Stores** | |
| `store/useBrainStore.ts` | Hover + selection state (`hoveredId`, `selectedId`) |
| `store/usePathwayStore.ts` | Active pathway + active node |
| `store/useAssessmentStore.ts` | Persisted scale/game results + player age + active-runner ids |
| `store/useClipStore.ts` | Cross-section / clip-plane state |
| **Data** | |
| `data/structures.ts` | Per-structure metadata (name, hierarchy, description, function, clinical note, disorders/hormones). 31 structures. |
| `data/pathways.ts` | Pathway definitions (nodes + educational roles). 26 pathways. |
| `data/clinicalScales.ts` | Clinician assessment scales. 15 scales. |
| `data/cognitiveGames.ts` | Public cognitive games + age norms. 8 games. |

---

## 4. THE ONE RULE (mesh-name contract)

> **The mesh name inside the GLB must equal the `id` key used in the data files.**

That string is the contract binding the 3D model to the code:

- `structures.ts` is keyed by `id` (= GLB mesh name).
- `pathways.ts` nodes reference structures by `node.id` (= mesh id).
- `clinicalScales.ts` references regions via `regionIds: string[]` (= mesh ids; `[]` = global).
- `cognitiveGames.ts` references a region via `regionId: string` (= mesh id).

**If a click does nothing, or a pathway node / scale / game fails to light up its
region, SUSPECT A NAME MISMATCH FIRST.** Log the GLB mesh names with
`scene.traverse((o) => console.log(o.name))` in `Brain.tsx` and compare against the
keys in `structures.ts`.

**Valid mesh ids (the only allowed `id` / `regionId` values):**
```
frontal_lobe, parietal_lobe, temporal_lobe, occipital_lobe,
precentral_gyrus, postcentral_gyrus, superior_frontal_gyrus,
middle_frontal_gyrus, inferior_frontal_gyrus, superior_temporal_gyrus,
middle_temporal_gyrus, inferior_temporal_gyrus, transverse_temporal_gyrus,
superior_parietal_lobule, inferior_parietal_lobule, supramarginal_gyrus,
angular_gyrus, precuneus, paracentral_lobule, cingulate_gyrus, hippocampus,
parahippocampal_gyrus, amygdala, insula, cuneus, lingual_gyrus, fusiform_gyrus,
lateral_occipital_cortex, occipital_pole, caudate_nucleus, putamen,
globus_pallidus, thalamus, hypothalamus, fornix, midbrain, pons,
medulla_oblongata, cerebellum, corpus_callosum
```
> Do **not** invent ids. If a structure you need does not exist as its own mesh
> (e.g. substantia nigra, VTA, raphe, locus coeruleus, LGN, STN, nucleus
> accumbens), map it to the nearest available mesh and name the true structure in
> the node's `subRegion` field. See `PATHWAYS_MASTER.md` for the full mapping table.

---

## 5. Data architecture

All four data files are typed, keyed by mesh id, and separate from components.
They are the single source of truth; components only read from them.

- **`structures.ts`** — `Record<StructureId, Structure>`. Each `Structure` has
  `id`, `name`, `hierarchy` (string[]), `description`, `function`, `clinicalNote`,
  optional `disorders[]` and `hormones[]`. Drives the InfoPanel.
- **`pathways.ts`** — `Pathway[]`. Each pathway has `id`, `name`, `category`
  (`PathwayCategory`), `color`, `description`, and `nodes[]`. Each `PathwayNode`
  has `id` (mesh id), `subRegion` (the true sub-structure name) and `role` (2–3
  educational sentences). Exports `pathwayMap` and `CATEGORY_LABELS`.
- **`clinicalScales.ts`** — `ClinicalScale[]`. Each scale has `questions[]` (each
  with weighted `options[]`), a `maxScore`, `higherIsBetter`, and interpretation
  `bands[]`. `regionIds: []` = global. Helpers: `scalesForRegion()`,
  `bandForScore()`, `clinicalScaleMap`.
- **`cognitiveGames.ts`** — `CognitiveGame[]`. Each game has a `kind` (`GameKind`),
  a `regionId`, `instructions`, `higherIsBetter`, and age `norms[]`. Helpers:
  `gamesForRegion()`, `compareToNorm()`, `cognitiveGameMap`.

**How they connect:** the user selects a region (a mesh id) → `useBrainStore`
holds it → `InfoPanel` looks it up in `structures.ts` → the "tools" tab calls
`scalesForRegion(id)` and `gamesForRegion(id)` → runners execute the chosen
scale/game → results land in `useAssessmentStore`. Pathways are independent: the
`PathwayPanel` picks a pathway, `PathwayLayer` draws its nodes (each a mesh id)
through the brain.

---

## 6. Store architecture (Zustand)

Four small stores, each subscribable by any component (no prop-drilling):

1. **`useBrainStore`** — `hoveredId`, `selectedId`, plus `setHovered`, `select`,
   `clearSelection`. Read by `Brain.tsx` (highlight), `StructureLabel`, `InfoPanel`.
2. **`usePathwayStore`** — `activePathwayId`, `activeNodeId`. Selecting a pathway
   clears the active node.
3. **`useAssessmentStore`** — persisted `scaleResults[]`, `gameResults[]`,
   `playerAge`; transient `activeScaleId` / `activeGameId`. Uses the `persist`
   middleware (localStorage key `neuroatlas-assessments`); `partialize` excludes
   the transient runner ids so only history + age survive a refresh.
4. **`useClipStore`** — cross-section / clip-plane state.

> `ScaleResult` and `GameResult` types live in the **store**, not the data files.

---

## 7. Pathway system

A pathway is an ordered list of nodes; each node is a mesh id plus an educational
role. `PathwayLayer` renders the nodes/edges into the 3D scene, `PathwayPanel`
(right-floating) lists pathways and shows descriptions.

**Categories (`PathwayCategory`):**
`motor`, `sensory`, `limbic`, `language`, `visual`, `memory`, `psychiatric`,
`cognitive`, `arousal`. Each maps to a human label in `CATEGORY_LABELS` — **if you
add a category you MUST update both the union type and `CATEGORY_LABELS`** or the
build's exhaustiveness check fails.

There are **26 pathways**. The selection rationale and clinical-relevance grading
live in `PATHWAYS_MASTER.md`.

---

## 8. Clinical layer (dual audience)

### Mode toggle
A **`[ Clinician ] / [ Curious Learner ]`** pill toggle sits inside the InfoPanel,
visible only when the **Tools** tab is active. The active mode is persisted to
localStorage. Default: **Curious Learner**.

- `useAssessmentStore` holds `mode: ToolsMode` (`'clinician' | 'curious'`) + `setMode`.
- `ClinicalToolsTab` filters by `mode`: clinician → shows scales only; curious → shows games only (labelled "Brain challenges").

### Audience field
Both `ClinicalScale` and `CognitiveGame` carry `audience: 'clinician' | 'public' | 'both'`.
All 15 scales are `'clinician'`; all 8 games are `'public'`. `scalesForRegion()` and
`gamesForRegion()` already filter by audience automatically.

### Audience A — clinicians (scales)
`clinicalScales.ts` + `AssessmentRunner.tsx`. A scale is a fixed battery of weighted
questions producing a numeric score mapped to an interpretation band. Region-specific
scales surface on the matching region; `regionIds: []` scales are global (NIHSS, GCS,
cognitive screens). **15 scales.**

> Some scales (NIHSS, GCS, cerebellar ataxia, depression) use
> `higherIsBetter: false` — higher score = MORE impairment. Keep bands contiguous
> and non-overlapping. `bandForScore()` handles both directions.

### Audience B — public/curious learner (games)
`cognitiveGames.ts` + `GameRunner.tsx`. Each game links to a region, produces a
score, and compares against placeholder age norms. **8 games, 6 fully interactive.**

**Interactive (full UI — Option A style: dark bg, amber accents, energetic):**
`memory-span`, `reaction-time`, `visual-memory-grid`, `sustained-attention`,
`verbal-fluency`, `emotion-match`.

**Coming soon (data-complete, graceful placeholder):** `word-association`,
`spatial-rotation`.

**Norm disclaimer:** all age norms are indicative estimates shown on a visual scale
with a clear "educational purposes only" disclaimer — not validated clinical data.
No liability claim is made.

**Result persistence:** both audiences run through `useAssessmentStore`; history
is saved to localStorage.

**UI rule:** assessment runners and the pathway panel float on the **RIGHT**. The
**LEFT** is reserved for the region InfoPanel. Assessments are panels, **never modals**.

---

## 9. The GLB model

`public/models/brain.glb` is produced by a Blender Python script
(`scripts/process_brain.py`) from the Z-Anatomy `Startup.blend` (~7184 objects).

- **Selectable structures** are matched by a `KEEP_MAP` substring on object name and
  exported with snake_case ids (the mesh-name contract).
- **Filler structures** (visual context, not selectable) are classified by **Blender
  collection membership**, NOT name keywords — an object is a filler only if it is a
  direct member of the collection named exactly `"Brain"`. Name-substring matching
  leaked non-brain meshes ("capsule" = joint capsule, "cortex" = bone cortex), so
  collection membership is the reliable signal.
- **Last known export:** 123 mesh nodes = **31 selectable + 92 filler**, ~0.72 MB.
  Decimate ratio 0.12 (selectable) / 0.05 (filler); materials exported as NONE
  (the app applies its own materials from `theme.ts`).
- **Parent-clearing step (load-bearing):** immediately after opening the file the
  script clears ALL object-parent relationships while preserving `matrix_world`.
  Z-Anatomy parents brain objects to body objects; deleting non-brain parents
  without applying transforms made children snap toward the origin. Clearing
  parents up front (≈7000 relationships) fixed it. A bbox filter also drops meshes
  dipping below the brain floor.

---

## 10. Feature roadmap

**Done:**
- 3D brain with per-mesh hover/select, anchored labels, info panel.
- 31 structures with rich metadata (disorders/hormones).
- Cross-section / clipping controls.
- 26 pathways across 9 categories with per-node educational content.
  - Pathway rendering: centripetal CatmullRom curves (smooth arching, loop-free).
  - X-ray fade: brain dims to 15% opacity when a pathway is active so lines show through.
  - All 26 pathways wired to `PATHWAY_CLIPS` (sagittal cut auto-applied for deep structures).
  - Pathway lines render with `depthTest=false` and `renderOrder=999`.
- Clinician/Curious Learner mode toggle in InfoPanel Tools tab.
- 15 clinical scales (clinician audience) + 8 cognitive games (public audience), region-keyed, persisted results.
- 6 of 8 games fully interactive (Option A UI: dark + amber, energetic + professional).
- `PATHWAYS_MASTER.md` — full graded table of 38 pathways with clinical relevance.

**Locked decisions (this session):**
- **Gyrus-level clicking is kept** — individual gyri (precentral_gyrus, superior_frontal_gyrus, etc.) are the selectable unit. Lobe-level clicking was considered and deliberately rejected as gyrus-level is more medically meaningful. The four `*_lobe` mesh ids exist in the GLB pipeline but will not be the interaction target.
- **Lobe dropout not fixed** — the four `*_lobe` surfaces are still zero-geometry in the GLB (Z-Anatomy has no single lobe mesh). Left for a dedicated 3D improvement pass.

**Next features (queued):**
- **Pathology layer** — disease-specific overlays on the 3D brain (lesion mapping, stroke territory, dementia patterns).
- **IQ / neuropsychological test battery** — structured multi-domain cognitive assessment (not just quick bedside games).
- Interactive implementations for the 2 remaining cognitive games (`word-association`, `spatial-rotation`).
- Real validated scale content and real normative data (currently educational placeholders).

---

## 11. Locked design decisions

- **Palette is fixed** in `theme.ts`: brain tissue ivory `#F4EFE6`; hover gold
  `#E8C97A`; selected amber `#CE9A3F`; label pill espresso `#241612`; label text
  white. Refer to `COLORS`, never hard-code hex in components.
- **Material animation lives in `Brain.tsx`'s `useFrame`** — per-frame emissive
  glow + dim + lerp toward target colour. `useFrame` owns ALL material animation;
  do not animate materials elsewhere.
- **Layout:** region InfoPanel on the LEFT; pathway panel and all assessment
  runners FLOAT on the RIGHT.
- **No modals** for assessments — they are panels.
- **Stack is fixed** (Vite/React/TS/R3F/drei/Zustand). Do not swap without asking.

---

## 12. Known footguns

1. **Mesh-name mismatch** — the #1 cause of "click does nothing". Verify GLB mesh
   names against `structures.ts` keys before anything else (THE ONE RULE).
2. **Lobe dropout** — the four `*_lobe` surfaces are not in the current GLB; their
   data entries have nothing to click yet. Don't assume a lobe is selectable.
3. **PowerShell + npm** — this is a Windows box. Use `npm run build`; if invoking
   npm from a script, it is `npm.cmd`. No `&&` chaining in Windows PowerShell 5.1
   (use `;` / `if ($?) {}`).
4. **Double-space in Z-Anatomy names** — source object names sometimes contain
   double spaces; the pipeline normalises these. Watch for it if extending the
   `KEEP_MAP`.
5. **Category exhaustiveness** — adding a `PathwayCategory` requires updating both
   the union type and `CATEGORY_LABELS`, or `tsc` fails.
6. **Lower-is-better scales** — NIHSS/GCS/ataxia/depression score upward for
   impairment; keep `higherIsBetter: false` and contiguous bands.
7. **GameKind without a runner** — adding a `GameKind` to `cognitiveGames.ts` does
   NOT make it playable; `GameRunner.tsx` must implement the interaction. New kinds
   currently fall back to a "coming soon" panel.

---

## 13. How to run

```powershell
# install (first time)
npm install

# dev server (hot reload)
npm run dev

# production build — runs `tsc` then `vite build`; a clean run = no TS errors
npm run build

# preview the production build
npm run preview
```

**Inspect the GLB mesh names** (run inside `Brain.tsx` after the scene loads):
```ts
scene.traverse((o) => { if ((o as any).isMesh) console.log(o.name); });
```

**Regenerate the model** (requires Blender + the Z-Anatomy `Startup.blend`):
run `scripts/process_brain.py` in Blender; it writes `public/models/brain.glb`.
