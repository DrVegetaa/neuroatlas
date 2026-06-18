# NeuroAtlas — Master Execution Plan
**Created:** 2026-06-16  
**Rule #1:** Brain GLB structure is FROZEN. Only colours and new overlay layers may be added. Never rebuild the GLB mid-plan unless a bug forces it.  
**Rule #2:** Features are built in strict phase order. No jumping ahead.  
**Rule #3:** Zero TypeScript errors must be maintained after every task.

---

## PHASE 0 — Complete Unfinished Work
*Clear the backlog before adding anything new.*

| # | Task | File(s) | Status |
|---|---|---|---|
| 0.1 | Word-association game UI | `GameRunner.tsx` | ✅ |
| 0.2 | Spatial-rotation game UI | `GameRunner.tsx` | ✅ |

---

## PHASE 1 — Critical Ship Blockers
*Nothing ships without these.*

| # | Task | Details | Status |
|---|---|---|---|
| 1.1 | Loading screen + GLB progress | Spinner + % bar while `brain.glb` (6.48 MB) loads. No white blank screen on first visit. | ✅ |
| 1.2 | Medical disclaimer overlay | First-visit only (localStorage-gated). User must click "I understand this is educational, not clinical". Shown once per browser. | ✅ |
| 1.3 | Z-Anatomy attribution | CC-BY-SA 4.0 requires visible credit. Small persistent footer link + expanded credit in About page. | ✅ |
| 1.4 | WebGL unsupported fallback | Detect WebGL support on mount. If absent → show friendly "Your browser doesn't support 3D graphics" screen with Chrome/Firefox download links. | ✅ |
| 1.5 | SEO: meta + Open Graph | `index.html`: title, description, OG image (static screenshot of the brain), OG title/description. Makes social shares and Google look correct. | ✅ (OG image = placeholder until real screenshot taken) |

---

## PHASE 2 — UX Polish
*Separates a demo from a product.*

| # | Task | Details | Status |
|---|---|---|---|
| 2.1 | Landing / welcome overlay | On first load (after disclaimer): brief animated intro — "NeuroAtlas: Explore the human brain in 3D" + 3-line value prop + "Start Exploring" button. Skippable after first view. | ✅ |
| 2.2 | Mobile gate | Detect screen width < 768px or touch-primary device → full-screen "Best experienced on desktop" message with QR code for the URL. Don't break mobile, but set expectations. | ✅ |
| 2.3 | First-run tutorial | 4-step hint sequence on first use: (1) Click a region (2) Browse pathways (3) Right-click to simulate stroke (4) Explore diseases. Appears once, dismissable. | ✅ |
| 2.4 | Keyboard shortcuts | Esc=deselect+close pathway, R=reset camera, P=toggle pathways, D=toggle disease bar, ?=shortcuts legend. `ShortcutsLegend.tsx` + `CameraController.tsx` (inside Canvas) + `useCameraStore.ts`. | ✅ |

---

## PHASE 3 — Brain Colour Upgrade
*No structure change. Colour only, applied in Brain.tsx material layer.*

| # | Task | Details | Status |
|---|---|---|---|
| 3.1 | Anatomical colour map | Warm pinkish-tan cortex, creamy white-matter tracts, grayer-pink deep nuclei, darker brainstem, creamy cerebellum — matches real brain tissue. Rainbow lobe palette replaced. | ✅ |

**Colour assignments:**
| Lobe / System | Colour | Hex | Regions |
|---|---|---|---|
| Frontal | Steel blue | `#5B9BD5` | precentral_gyrus, superior_frontal_gyrus, middle_frontal_gyrus, inferior_frontal_gyrus, paracentral_lobule |
| Parietal | Warm amber | `#E8A838` | postcentral_gyrus, superior_parietal_lobule, supramarginal_gyrus, angular_gyrus, precuneus, inferior_parietal_lobule |
| Temporal | Sage green | `#5FAD8E` | superior_temporal_gyrus, transverse_temporal_gyrus, middle_temporal_gyrus, inferior_temporal_gyrus, fusiform_gyrus, parahippocampal_gyrus |
| Occipital | Soft violet | `#8B7FC7` | lateral_occipital_cortex, lingual_gyrus, cuneus, occipital_pole |
| Limbic / Cingulate | Rose | `#C2617A` | cingulate_gyrus, hippocampus, amygdala, fornix |
| Insula | Peach | `#D4885A` | insula |
| Subcortical / Basal Ganglia | Slate grey | `#7B8FA1` | thalamus, hypothalamus, caudate_nucleus, putamen, globus_pallidus, corpus_callosum, red_nucleus |
| Brainstem | Warm brown | `#B07040` | midbrain, pons, medulla_oblongata |
| Cerebellum | Teal | `#3A9E9E` | cerebellum |

Implementation: Add a `REGION_LOBE_COLOR` map in `Brain.tsx`. In `useMemo`, set each mesh's `material.color` to its lobe colour. The existing hover/selection glow system (emissive + opacity) remains unchanged.

---

## PHASE 4 — Disease Expansion
*Add 5 more diseases → total 12.*

| # | Disease | Key Regions | Pathway IDs | Stage Labels | Status |
|---|---|---|---|---|---|
| 4.1 | Multiple Sclerosis (MS) | corpus_callosum, cerebellum, pons, optic radiation areas | arcuate_fasciculus, corticospinal, dcml | Relapsing / Secondary Progressive / Primary Progressive | ✅ |
| 4.2 | Epilepsy | hippocampus, amygdala, parahippocampal_gyrus, insula | papez_circuit, default_mode | Focal / Secondarily Generalised / Status | ✅ |
| 4.3 | Traumatic Brain Injury (TBI) | precentral_gyrus, prefrontal (middle/superior frontal), hippocampus, corpus_callosum | corticospinal, default_mode | Mild (concussion) / Moderate / Severe (DAI) | ✅ |
| 4.4 | OCD | caudate_nucleus, putamen, thalamus, cingulate_gyrus, inferior_frontal_gyrus | bg_direct, bg_indirect, salience_network | Subclinical / Moderate / Severe | ✅ |
| 4.5 | ALS | precentral_gyrus, midbrain, pons, medulla_oblongata | corticospinal, corticobulbar | UMN Dominant / Mixed / Bulbar | ✅ |

Each disease follows the same `diseases.ts` schema: `regions[]`, `pathwayIds[]`, `stageLabels[]`, `autoClip`, `description`.

---

## PHASE 5 — 2 More Clinical Tests
*Add to `clinicalScales.ts`. Currently have 15 — target 17.*

| # | Scale | Abbreviation | Region(s) | Domain | Status |
|---|---|---|---|---|---|
| 5.1 | Cranial Nerve Bedside Screen | CNBS | midbrain, pons, medulla_oblongata | Cranial nerve / brainstem | ✅ |
| 5.2 | Autonomic & Interoception Screen | AIS | hypothalamus, insula | Autonomic / interoception | ✅ |

---

## PHASE 6 — MRI/CT Reference Viewer
*Static educational images, not real DICOM streaming (static site constraint).*

| # | Task | Details | Status |
|---|---|---|---|
| 6.1 | Healthy brain MRI — Radiopaedia | M. Debowski 2018, CC BY-NC-SA. 320 annotated slices (75 axial, 75 coronal, 80 sagittal, 90 3D) in `public/mri/healthy/`. | ✅ |
| 6.2 | MRI Viewer panel (`MRIViewer.tsx`) | Right-side 480px panel. 4 view tabs, slice slider, arrow buttons, keyboard nav (←/→ slice, ↑/↓ view, M toggle). `MRIButton.tsx` top-center pill. Disease image placeholder hook in store. | ✅ |

**Pending user action:** User to provide specific OpenNeuro dataset IDs or confirm which images to source. Implementation waits for image assets but viewer UI can be scaffolded first.

---

## PHASE 7 — WAIS-Inspired Cognitive Battery
*Top-level feature, not region-specific. Mandatory disclaimer before starting.*

| # | Task | Details | Status |
|---|---|---|---|
| 7.1 | Domain data file | `src/data/waisInspired.ts` — 4 domains × 3 subtests each. Own test items (NOT copied from Pearson's WAIS). | 🔲 |
| 7.2 | Battery runner component | `WAISBattery.tsx` — full-screen assessment flow. Disclaimer → domain intro → subtest → score → next domain. | 🔲 |
| 7.3 | Results panel | Radar chart (4 domain scores), percentile bands by age, brain region glow proportional to domain scores. | 🔲 |
| 7.4 | Entry point | "Assess Your Brain" button in top header area. | 🔲 |

**4 Domains + brain region mappings:**
| Domain | Abbreviation | Linked Regions |
|---|---|---|
| Verbal Comprehension | VC | superior_temporal_gyrus, inferior_frontal_gyrus, angular_gyrus |
| Perceptual Reasoning | PR | superior_parietal_lobule, precuneus, lateral_occipital_cortex |
| Working Memory | WM | middle_frontal_gyrus, hippocampus, caudate_nucleus, thalamus |
| Processing Speed | PS | putamen, caudate_nucleus, thalamus, cerebellum |

**Legal note:** Our implementation is inspired by WAIS domain structure. Items are original. Output is a domain profile, NOT a clinical IQ score. Mandatory disclaimer: *"This educational tool is inspired by Wechsler Adult Intelligence Scale (WAIS) cognitive domains. It is not the WAIS, is not validated, and produces no clinical diagnosis or IQ score."*

---

## PHASE 8 — Vascular Anatomy Layer
*Last feature. Built to be removable without touching anything else.*

| # | Task | Details | Status |
|---|---|---|---|
| 8.1 | VascularLayer component | `VascularLayer.tsx` — inside main Canvas, renders coloured transparent overlays on regions by vessel territory. Uses `strokeTerritories.ts` territory data already in the codebase. | 🔲 |
| 8.2 | VascularStore | `useVascularStore.ts` — `isVascularActive: boolean`, toggle. | 🔲 |
| 8.3 | Toggle button | Small "Arteries" toggle button near ClipControls (bottom-left area). | 🔲 |
| 8.4 | Vessel legend | Floating legend showing 6 vessel colours when layer is active. | 🔲 |
| 8.5 | Integration with stroke sim | When vascular layer is on, hovering shows "Supplied by: [Vessel Name]". Clicking still works normally. | 🔲 |

**Vessel colour coding:**
| Vessel | Colour | Hex |
|---|---|---|
| MCA (Middle Cerebral A.) | Coral red | `#FF6B6B` |
| ACA (Anterior Cerebral A.) | Sky blue | `#4FC3F7` |
| PCA (Posterior Cerebral A.) | Lime green | `#81C784` |
| PICA | Lavender | `#CE93D8` |
| Basilar | Amber | `#FFB74D` |
| Lenticulostriate | Teal | `#4DB6AC` |

---

## PHASE 9 — Launch Infrastructure
*Wire everything up for public deployment.*

| # | Task | Details | Status |
|---|---|---|---|
| 9.1 | Share / Screenshot | Native `html2canvas` screenshot of the 3D view → download PNG or copy link. | 🔲 |
| 9.2 | About page | One-page overlay: what NeuroAtlas is, Z-Anatomy CC-BY-SA 4.0 credit, "Built by Hussain Al-Moathen, medical student", educational disclaimer, OpenNeuro source credit. | 🔲 |
| 9.3 | ESLint + Prettier | Add `eslint.config.js` + `.prettierrc`. Enforce consistent code style. | 🔲 |
| 9.4 | GitHub repository | Push to GitHub (new private/public repo). `.gitignore` configured (exclude `node_modules`, `dist`, `z_anatomy_download`). | 🔲 |
| 9.5 | GitHub Actions CI | `.github/workflows/ci.yml` — on every push: `npm ci` → `npm run build`. Fails if TypeScript errors or build fails. | 🔲 |
| 9.6 | Sentry | Add `@sentry/react`. Catch WebGL crashes and runtime errors. Free tier (5k events/month). | 🔲 |
| 9.7 | Vercel deploy | Connect GitHub repo → Vercel. Auto-deploy on push to `main`. Set custom domain. | 🔲 |
| 9.8 | GLB caching | `vercel.json`: `Cache-Control: public, max-age=31536000, immutable` for `/models/*`. Returning users don't re-download 6.48 MB. | 🔲 |

---

## Iron Rules (Non-Negotiable)

1. **Brain structure is frozen.** Never edit the GLB file for colour. Colours are applied in `Brain.tsx` via `material.color`. Only `z_anatomy_assembler.py` touches the GLB, and only for mesh additions, never for existing structure.
2. **No phase skipping.** If Phase 1 (critical blockers) isn't done, Phase 4 (diseases) doesn't start.
3. **Zero TS errors gate.** Every task ends with `npm run build` passing clean.
4. **Lobe colours integrate with the existing glow system.** Hover amber glow (emissive) sits on top of lobe base colour. Selection (strong amber emissive) overtakes everything. This is additive, not replacing.
5. **DICOM = static PNGs only.** This is a static Vite site. No backend, no DICOM streaming. OpenNeuro images are downloaded, pre-processed to PNG, and served as static assets.
6. **WAIS battery = educational only.** Never show a number labelled "IQ score". Output is a domain profile. Legal disclaimer is mandatory and non-dismissable.
7. **VascularLayer is self-contained.** If it needs to be cut before launch, deleting `VascularLayer.tsx`, `useVascularStore.ts`, and 2 lines in `App.tsx` removes it completely. No other file touches it.

---

## Feature Count Summary (when complete)

| Category | Count |
|---|---|
| Selectable brain regions | 37 |
| Lobar colour groups | 9 |
| Neural pathways | 26 |
| Diseases | 12 |
| Clinical scales | 17 |
| Cognitive games | 8 |
| WAIS cognitive domains | 4 |
| Vessel territories (vascular layer) | 6 |
| Disease reference image sets | 12 |
