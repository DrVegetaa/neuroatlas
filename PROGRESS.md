# NeuroAtlas — Project Progress Summary
**Last updated:** 2026-06-15  
**Author:** Hussain (medical student, builder)

---

## What NeuroAtlas Is

An interactive 3D brain anatomy educational website. You rotate a real human brain, click any region, and immediately get its clinical description, associated disorders, related neural pathways, disease overlays, and a stroke simulator. Built entirely from scratch.

**Stack:** Vite + React 18 + TypeScript + React Three Fiber + Zustand

---

## The Journey — Chapter by Chapter

### Chapter 1 — The Foundation (Before This Summary)

The project was scaffolded with a placeholder brain model (`brain_v1_backup.glb`) from the SPL/NAC Brain Atlas — a very low-poly (47k polygons, 23 regions) artistic model. The app was built around this:

- React Three Fiber canvas with OrbitControls
- Per-frame mesh colouring (hover glow, selection amber, dim effect)
- `anatomyData` / `structures.ts` keyed by mesh name — the "contract"
- 26 neural pathways rendered as CatmullRom curves through the brain
- Stroke simulator: right-click → vessel territory → lesion core (necrotic red) + penumbra (adjacent regions only, clinically accurate)
- 7 disease overlays: Alzheimer's, Huntington's, ADHD, Schizophrenia, Parkinson's, Depression, PTSD
- Clinical tools tab: NIHSS, MMSE, MoCA scales + cognitive games
- Layout: InfoPanel (left), PathwayPanel (right float), DiseaseBar (bottom center), ClipControls (bottom left)

Everything worked. The limiting factor was the brain model itself — low-poly, inaccurate, not anatomically representative.

---

### Chapter 2 — The FreeSurfer Attempt (brain_v1 → brain_v5)

**Goal:** Replace the placeholder model with a 100% accurate brain built from real MRI data.

**Approach:** FreeSurfer's `fsaverage` average brain (built from 150+ real MRIs):
- Cortical parcels from Desikan-Killiany (DK) atlas labels in `aparc+aseg.mgz`
- Marching cubes (`skimage.measure.marching_cubes`) to convert voxel labels → surface meshes
- Gaussian smoothing (σ=1.6 cortical, σ=1.4 subcortical) to remove voxel staircase artifacts
- Left hemisphere extracted → mirrored for right (perfect bilateral symmetry)
- Trimesh for Laplacian smoothing + quadric decimation
- Blender headlessly for GLB export

**Coordinate system lessons (critical, hard-won):**
- FreeSurfer RAS: X=right, Y=anterior, Z=superior
- Blender OBJ importer treats OBJ Y as "up" (maps to Blender Z)
- Fix: pre-swap Y/Z when saving OBJ — save `(FS_X, FS_Z, FS_Y)` so Blender maps `FS_Z → up ✓`
- After GLTF Y-up export: `GLTF_Y = FS_Z (up)`, `GLTF_Z = FS_Y (frontal faces camera ✓)`
- Chirality rule: Y/Z swap = reflection (det=-1) → reverse face winding. X-negate (mirror) = another reflection. Combined = rotation (det=+1) → keep winding.

**Problems encountered and solved:**
| Problem | Root cause | Fix |
|---|---|---|
| Brain facing up | FreeSurfer Y (anterior) was mapped to Blender Z (up) | Pre-swap Y/Z in OBJ output |
| Holes in cortex | Surface-extracted patches had open borders | Switched to volumetric marching cubes for cortex |
| Spikes at borders | Solidify modifier on open-edge patches | Volumetric extraction produces closed meshes, no Solidify needed |
| Disconnected "puzzle pieces" | Surface patches per region had visible gaps | All regions from same voxel source → adjacent regions share boundaries |
| Box artifact for hypothalamus | Sphere placeholder from earlier test | Replaced with volumetric extraction of label 26 |

**Final FreeSurfer result (brain_v5.glb):** 1.95 MB, 112k polygons, 27 regions, anatomically derived.

---

### Chapter 3 — Z-Anatomy (Current — brain.glb)

**Why the switch:** Despite FreeSurfer being scientifically accurate at the voxel level, the visual result still looked like marching-cubes geometry. The user wanted "one organ from human atlas anatomy."

**Z-Anatomy** is a libre open-source 3D anatomical atlas (Blender-based, CC-BY-SA 4.0) built by anatomists — every gyrus, lobule, and sulcus is hand-modelled to atlas quality. Available at https://github.com/Z-Anatomy

**Pipeline:**
1. Downloaded `Z-Anatomy.zip` (~87 MB) from the Z-Anatomy GitHub organisation (`Models-of-human-anatomy` repo)
2. Extracted `Startup.blend` (306 MB Blender template containing 7,184 objects, 4,569 of which are meshes)
3. Wrote `z_anatomy_assembler.py`: Blender headless script using `bmesh` + `depsgraph` to:
   - Find each Z-Anatomy object by its exact name
   - Combine bilateral halves (`.l` + `.r`) via bmesh merge with world transforms applied
   - Rename combined mesh to the NeuroAtlas contract name
   - Apply MRI material, smooth shading
   - Centre brain at origin
   - Export Y-up GLB with `use_selection=True` (skips the 7,147 non-brain objects)
4. Added `brain_fill` mesh: white matter of telencephalon (both hemispheres, decimated to ~23k faces) as a non-selectable fill layer to close gaps between cortical patches
5. Fixed orientation in `Brain.tsx`: Z-Anatomy has anterior at +Y Blender → GLTF -Z → occipital faces camera. Fix: `<group rotation={[0, Math.PI, 0]}>` wraps the brain, flipping front/back.
6. Made fill mesh click-through: non-selectable meshes get `mesh.raycast = () => {}` in `useMemo` so clicks pass through to selectable regions beneath.

**Complete Z-Anatomy → Contract mapping (v4, current):**

| Contract name | Z-Anatomy source objects |
|---|---|
| `precentral_gyrus` | Precentral gyrus .l/.r |
| `superior_frontal_gyrus` | Superior frontal gyrus .l/.r + Transverse frontopolar gyrus .l/.r |
| `middle_frontal_gyrus` | Middle frontal gyrus .l/.r |
| `inferior_frontal_gyrus` | Opercular + Orbital + Triangular parts .l/.r + Orbital gyri .l/.r + Straight gyrus .l/.r |
| `paracentral_lobule` | Paracentral gyrus and sulcus* .l/.r |
| `postcentral_gyrus` | Postcentral gyrus .l/.r |
| `superior_parietal_lobule` | Superior parietal lobule .l/.r |
| `supramarginal_gyrus` | Supramarginal gyrus .l/.r |
| `angular_gyrus` | Angular gyrus .l/.r |
| `precuneus` | Precuneus .l/.r |
| `inferior_parietal_lobule` | Angular gyrus + Supramarginal gyrus .l/.r (centroid reference only) |
| `superior_temporal_gyrus` | Superior temporal gyrus (Lateral part) .l/.r + Temporal plane .l/.r |
| `transverse_temporal_gyrus` | Transverse temporal gyri .l/.r |
| `middle_temporal_gyrus` | Middle temporal gyrus .l/.r + Temporal pole .l/.r |
| `inferior_temporal_gyrus` | Inferior temporal gyrus .l/.r |
| `fusiform_gyrus` | Lateral occipitotemporal gyrus .l/.r |
| `parahippocampal_gyrus` | Medial occipitotemporal gyrus (Parahippocampal*) .l/.r |
| `lateral_occipital_cortex` | Lateral occipital gyrus + Superior occipital gyri + Inferior occipital gyrus .l/.r |
| `lingual_gyrus` | Lingual gyrus .l/.r |
| `cuneus` | Cuneus .l/.r |
| `occipital_pole` | Occipital pole .l/.r |
| `cingulate_gyrus` | All 4 cingulate parts + Marginal sulcus .l/.r |
| `insula` | Insula (Subcentral gyrus...) + Circular sulcus .l/.r |
| `hippocampus` | Hippocampus .l/.r |
| `amygdala` | Amygdaloid body .l/.r |
| `thalamus` | Thalamus .l/.r |
| `hypothalamus` | Hypothalamus (midline) |
| `caudate_nucleus` | Caudate nucleus .l/.r |
| `putamen` | Putamen .l/.r |
| `globus_pallidus` | Globus pallidus .l/.r |
| `corpus_callosum` | Corpus callosum (midline) |
| `fornix` | Fornix .l/.r |
| `red_nucleus` | Red nucleus .l/.r |
| `midbrain` | Midbrain .l/.r + Superior colliculus .l/.r + Inferior colliculus .l/.r |
| `pons` | Pons .l/.r |
| `medulla_oblongata` | Medulla oblongata .l/.r + Pyramid of medulla .l/.r |
| `cerebellum` | **All 20 lobules:** Lingula, Central lobule, Wing of central lobule, Culmen, Anterior quadrangular, Posterior quadrangular, Superior semilunar, Declive, Folium, Tuber, Inferior semilunar, Gracile, Biventral, Pyramis, Uvula, Tonsil, Nodule, Flocculus, Peduncle of flocculus, Superior cerebellar peduncle |
| `brain_fill` *(non-selectable)* | White matter of telencephalon .l/.r (decimated, fills gaps) |

**Result:** 314k polygons, 6.48 MB GLB, 37 selectable + 1 fill mesh.

---

## Current App Features — Full Status

| Feature | Status | Notes |
|---|---|---|
| 3D brain model | ✅ Z-Anatomy, atlas quality | 37 individually selectable regions |
| Hover / click interaction | ✅ | Amber glow, region dim on selection |
| InfoPanel (4 tabs) | ✅ | Overview, Pathways, Tools, Stroke |
| 26 Neural pathways | ✅ | CatmullRom curves, X-ray fade |
| Pathway panel | ✅ | Right-float, doesn't replace InfoPanel |
| Stroke simulator | ✅ | Clinically accurate penumbra (adjacency-based) |
| 7 Disease overlays | ✅ | With stage slider, pathway + region effects |
| Clinical scales | ✅ | NIHSS, MMSE, MoCA (educational placeholders) |
| Cognitive games | ✅ partial | Memory + reaction built; word-assoc + spatial-rotation missing UI |
| Brain cross-section | ✅ | Axial / sagittal clip planes |
| Persistent results | ✅ | Zustand `persist` to localStorage |
| White matter fill | ✅ | No visible holes between cortical patches |

---

## Files That Regenerate the Brain Model

If the brain model ever needs to be rebuilt from scratch:

```
C:\Users\hussa\neuroatlas\z_anatomy_assembler.py   ← Main assembler (run with Blender)
C:\Users\hussa\neuroatlas\z_audit_structures.py    ← Lists all Z-Anatomy structures
C:\Users\hussa\neuroatlas\z_list_brain.py          ← Lists brain-keyword objects
C:\Users\hussa\neuroatlas\z_search_all.py          ← Searches by keyword

Blend file: C:\Users\hussa\neuroatlas\z_anatomy_download\extracted\Z-Anatomy\Startup.blend
Blender:    C:\Program Files\Blender Foundation\Blender 5.1\blender.exe

Rebuild command:
  blender.exe --background --python z_anatomy_assembler.py

Output: public/models/brain_zanatomy.glb  →  copy to  public/models/brain.glb
```

---

## Architecture Decisions & Rules

### The GLB Contract
Every key in `structures.ts`, every `regionId` in `diseases.ts`, every `region` in `pathways.ts` — must exactly match a mesh name inside `brain.glb`. Byte-identical. No fallbacks. When something doesn't glow, check this first.

### Brain.tsx rotation
`<group rotation={[0, Math.PI, 0]}>` wraps the brain to correct Z-Anatomy's anterior-facing-away orientation. Do not remove.

### Fill mesh click-through
In `Brain.tsx useMemo`: non-selectable meshes (not in `anatomyData`) get `mesh.raycast = () => {}` so clicks pass through to the selectable regions behind them.

### Never use `"catmullrom"` curve type
Always `"centripetal"` — catmullrom causes looping artefacts between distant brain centroids.

### Disease Canvas isolation
`DiseaseBrain.tsx` has its own `<Canvas>`. Clip planes set inside it do NOT affect the main brain. This is intentional.

### Penumbra = adjacency only
The stroke penumbra is NOT the full vessel territory — it's the intersection of `REGION_ADJACENCY[coreId]` with the vessel territory. This was a deliberate clinical accuracy correction.

---

## What's Pending

| Task | Status | Notes |
|---|---|---|
| Word-association game UI | 🔲 Not built | Data exists in `cognitiveGames.ts` |
| Spatial-rotation game UI | 🔲 Not built | Data exists in `cognitiveGames.ts` |
| IQ/EQ battery | 🔲 Blocked | Awaiting psychologist consultation |
| CT/MRI reference images | 🔲 Phase 2 | Static per-disease-stage images |
| Additional diseases | 🔲 Open | User to specify |
| Validated scale content | 🔲 Phase 2 | Current content is educational placeholder |

---

## Key Numbers

| Metric | Value |
|---|---|
| Brain model source | Z-Anatomy (CC-BY-SA 4.0) |
| Selectable brain regions | 37 |
| Neural pathways | 26 |
| Diseases modelled | 7 |
| Clinical scales | 5 |
| Brain polygons | 314,671 |
| GLB file size | 6.48 MB |
| TypeScript errors | 0 |
