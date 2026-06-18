# Brain Model Upgrade Plan
## Goal: Replace brain.glb with a 100% anatomically accurate MRI-derived model

---

## What We Want vs. What We Have

| Property | Current model | Target model |
|---|---|---|
| Geometry source | Unknown / stylized | FreeSurfer fsaverage — average of 150+ real T1 MRIs |
| Sulci/gyri | Approximate | Accurate — real MRI topology with deep sulci |
| Proportions | Approximate | Correct — MNI152 standard space |
| Appearance | Uniform color | MRI-like warm gray with sulcal shading |
| Region count | ~30 named meshes | Same contract names, better geometry |
| Safety | N/A | Full backup — rollback in 30 seconds if anything breaks |

---

## Pipeline Overview

```
FreeSurfer fsaverage          Harvard-Oxford Atlas
(cortical surface + DK atlas)  (subcortical volumes)
         │                              │
         ▼                              ▼
  brain_extractor.py ─────────────────────────
         │  (Python — extracts named OBJ meshes)
         ▼
  ~30 individual OBJ files (one per region)
         │
         ▼
  Blender (MCP connected ✓)
    • Import all OBJ files
    • Rename objects → our mesh contract names
    • Merge L+R hemispheres per structure
    • Decimate to web budget (~300k triangles total)
    • Apply MRI-like material (warm gray, roughness 0.72)
    • Export → brain_new.glb
         │
         ▼
  Swap public/models/brain.glb
  Run npm run dev → verify in browser
  Run npm run build → confirm zero TS errors
```

---

## Step 0 — Safety Backup (2 minutes)

```powershell
# Backup the current model — we can revert instantly if anything breaks
Copy-Item "public\models\brain.glb" "public\models\brain_v1_backup.glb"
```

---

## Step 1 — Install Python Dependencies (5 minutes)

Open a terminal and run:
```powershell
py -m pip install nilearn nibabel trimesh numpy scipy scikit-image
```

What each package does:
- **nilearn** — downloads the fsaverage brain surfaces automatically
- **nibabel** — reads FreeSurfer annotation files (parcellation labels)
- **trimesh** — mesh operations (merge, decimate, export OBJ)
- **scikit-image** — marching cubes for subcortical volume → mesh

---

## Step 2 — Run the Extraction Script (15-30 minutes)

Run from the neuroatlas project root:
```powershell
py brain_extractor.py
```

The script (already created as `brain_extractor.py`):
1. Downloads the fsaverage5 brain surfaces via nilearn (~50MB, auto-cached)
2. Downloads the Harvard-Oxford subcortical atlas (~20MB)
3. Extracts each cortical region using the Desikan-Killiany parcellation
4. Extracts subcortical structures using marching cubes on the volumetric atlas
5. Merges left + right hemispheres into single bilateral meshes
6. Writes `brain_meshes/` folder with ~28 OBJ files, named to match our contract

Output folder structure:
```
brain_meshes/
  precentral_gyrus.obj
  superior_frontal_gyrus.obj
  middle_frontal_gyrus.obj
  inferior_frontal_gyrus.obj
  postcentral_gyrus.obj
  superior_parietal_lobule.obj
  angular_gyrus.obj
  precuneus.obj
  superior_temporal_gyrus.obj
  middle_temporal_gyrus.obj
  inferior_temporal_gyrus.obj
  fusiform_gyrus.obj
  parahippocampal_gyrus.obj
  middle_occipital_gyrus.obj
  cingulate_gyrus.obj
  insula.obj
  hippocampus.obj
  amygdala.obj
  thalamus.obj
  hypothalamus.obj
  caudate_nucleus.obj
  putamen.obj
  globus_pallidus.obj
  midbrain.obj
  pons.obj
  brainstem.obj  (medulla + remaining stem)
  cerebellum.obj
  fornix.obj
```

---

## Step 3 — Blender Processing (Blender MCP is already connected ✓)

The Blender MCP at `C:\Users\hussa\Desktop\BLENDER-MCP\` is running. We will:

### 3a. Import all OBJ files
- Use `mcp__blender__import_from_url` or script import
- Each OBJ imports as a separate named object

### 3b. Decimate to web budget
- Target: ~300,000 total triangles
- Per region budget: small structures ~3k, large cortical regions ~15k
- Blender's Decimate modifier (Collapse, ratio ~0.3-0.5)

### 3c. Apply MRI T1-like material
- Base color: `#C4BDB0` (warm gray — similar to T1 cortical signal)
- Roughness: 0.72 (non-reflective, matte like brain tissue)
- Metalness: 0
- Emissive: black (no self-illumination)
- Vertex color bake: bake sulcal depth as ambient occlusion → darker sulci, brighter gyral crowns

### 3d. Export as brain.glb
- Format: GLB (binary GLTF 2.0)
- Include: meshes + materials (no animations, no cameras)
- Mesh names must match contract exactly

---

## Step 4 — Integration (15 minutes)

```powershell
# Swap the model
Copy-Item "brain_meshes\brain_final.glb" "public\models\brain.glb" -Force

# Start dev server
npm run dev
```

Open http://localhost:5173. The Brain.tsx component already has this console check:
```typescript
console.log(`[NeuroAtlas] ${matched} selectable, ${unmatched} filler meshes`);
```
If any mesh name is wrong, it'll show as an unmatched filler (won't glow/click). Fix the OBJ name and re-export.

```powershell
# Final build check — must be zero TypeScript errors
npm run build
```

---

## Mesh Name Contract (the non-negotiable list)

Every mesh exported from Blender MUST have exactly one of these names:

```
precentral_gyrus          postcentral_gyrus         superior_frontal_gyrus
middle_frontal_gyrus      inferior_frontal_gyrus    superior_parietal_lobule
angular_gyrus             precuneus                 superior_temporal_gyrus
middle_temporal_gyrus     inferior_temporal_gyrus   fusiform_gyrus
parahippocampal_gyrus     middle_occipital_gyrus    cingulate_gyrus
insula                    hippocampus               amygdala
thalamus                  hypothalamus              caudate_nucleus
putamen                   globus_pallidus           midbrain
pons                      brainstem                 cerebellum
fornix
```

---

## FreeSurfer → Contract Name Mapping

### Cortical (Desikan-Killiany atlas, merged bilateral):

| FreeSurfer DK label | → Our name |
|---|---|
| precentral | precentral_gyrus |
| superiorfrontal | superior_frontal_gyrus |
| rostralmiddlefrontal + caudalmiddlefrontal | middle_frontal_gyrus |
| parsopercularis + parstriangularis + parsorbitalis + lateralorbitofrontal + medialorbitofrontal | inferior_frontal_gyrus |
| postcentral | postcentral_gyrus |
| superiorparietal | superior_parietal_lobule |
| inferiorparietal + supramarginal | angular_gyrus |
| precuneus | precuneus |
| superiortemporal | superior_temporal_gyrus |
| middletemporal + temporalpole | middle_temporal_gyrus |
| inferiortemporal | inferior_temporal_gyrus |
| fusiform | fusiform_gyrus |
| parahippocampal | parahippocampal_gyrus |
| lateraloccipital + lingual + pericalcarine | middle_occipital_gyrus |
| caudalanteriorcingulate + rostralanteriorcingulate + posteriorcingulate + isthmuscingulate | cingulate_gyrus |
| insula | insula |

### Subcortical (Harvard-Oxford atlas, marching cubes):

| Atlas region | → Our name |
|---|---|
| Left/Right Hippocampus | hippocampus |
| Left/Right Amygdala | amygdala |
| Left/Right Thalamus | thalamus |
| Hypothalamus | hypothalamus |
| Left/Right Caudate Nucleus | caudate_nucleus |
| Left/Right Putamen | putamen |
| Left/Right Pallidum | globus_pallidus |
| Midbrain (brain stem parcel) | midbrain |
| Pons | pons |
| Medulla oblongata | brainstem |
| Left/Right Cerebellum (cortex) | cerebellum |
| Fornix (from white matter atlas) | fornix |

---

## MRI Appearance Explanation

The model will look like a **T1-weighted MRI reconstruction** because:
1. **fsaverage geometry** is derived directly from real MRI data — sulci are genuine indentations, gyral topology is correct
2. **Sulcal depth baked** as ambient occlusion → sulci appear darker (like CSF in T1), gyral crowns brighter
3. **Material color** matches T1 cortical gray matter signal (warm gray `#C4BDB0`)
4. **No shiny/specular** — brain tissue is completely matte
5. **Accurate proportions** — fsaverage is in MNI152 space, where all structures have medically correct relative sizes

---

## Rollback Plan

If anything breaks:
```powershell
Copy-Item "public\models\brain_v1_backup.glb" "public\models\brain.glb" -Force
```
All app features immediately restored. Zero downtime risk.

---

## Tools Used

| Tool | Purpose | Status |
|---|---|---|
| Python + nilearn | Download fsaverage brain surfaces | Need: `pip install nilearn nibabel trimesh` |
| Python + nibabel | Read Desikan-Killiany parcellation | Same pip install |
| Python + scikit-image | Marching cubes for subcortical meshes | Same pip install |
| Blender MCP | Import OBJ → apply materials → export GLB | ✓ Running at C:\Users\hussa\Desktop\BLENDER-MCP\ |
| npm run dev | Test in browser | ✓ Standard |
| npm run build | TypeScript verification | ✓ Standard |

---

## Sources

- FreeSurfer fsaverage: Fischl et al., NeuroImage 2012 — standard reference brain
- Desikan-Killiany atlas: Desikan et al., NeuroImage 2006 — 68 cortical parcels
- Harvard-Oxford subcortical atlas: built into FSL, available via nilearn
- SPL/NAC Brain Atlas (Harvard): 300+ expert-labeled structures (alternative source)
- BrainGlobe Atlas API: brainglobe.info — programmatic atlas access
- brain2print: niivue/brain2print — MRI to 3D mesh tool
- SlicerOpenAnatomy: PerkLab/SlicerOpenAnatomy — GLTF export from 3D Slicer
