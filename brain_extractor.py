#!/usr/bin/env python3
# brain_extractor.py  (v2 - GIFTI + Destrieux)
# Extracts named OBJ mesh files for NeuroAtlas.
# Run via Blender's Python: see run_brain_upgrade.ps1

import os, sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')
import numpy as np

MISSING = []
for pkg, mod in [("nilearn","nilearn"),("nibabel","nibabel"),
                 ("trimesh","trimesh"),("scikit-image","skimage"),("scipy","scipy")]:
    try: __import__(mod)
    except ImportError: MISSING.append(pkg)
if MISSING:
    print(f"\n[ERROR] Missing: {', '.join(MISSING)}")
    print(f"  Fix: pip install {' '.join(MISSING)}\n"); sys.exit(1)

import nibabel as nib
import trimesh
import scipy.ndimage as ndimage
from nilearn import datasets as nl_datasets
from skimage.measure import marching_cubes

OUTPUT_DIR = "brain_meshes"
os.makedirs(OUTPUT_DIR, exist_ok=True)

print(f"\n[NeuroAtlas Brain Extractor v2]")
print(f"  Output: {os.path.abspath(OUTPUT_DIR)}\n")

# ── 1. Load fsaverage5 surface (GIFTI format) ─────────────────────────────────
print("[1/4] Loading fsaverage5 pial surfaces...")
fsa = nl_datasets.fetch_surf_fsaverage("fsaverage5")

def load_gifti_surf(path):
    img = nib.load(str(path))
    verts = img.darrays[0].data.astype(np.float32)   # (N, 3)
    faces = img.darrays[1].data.astype(np.int32)      # (M, 3)
    if faces.ndim == 1: faces = faces.reshape(-1, 3)
    return verts, faces

lh_v, lh_f = load_gifti_surf(fsa.pial_left)
rh_v, rh_f = load_gifti_surf(fsa.pial_right)
print(f"   LH: {len(lh_v)} verts, {len(lh_f)} faces")
print(f"   RH: {len(rh_v)} verts, {len(rh_f)} faces")

# ── 2. Load Destrieux cortical parcellation ───────────────────────────────────
print("\n[2/4] Loading Destrieux cortical atlas...")
destr = nl_datasets.fetch_atlas_surf_destrieux()
lh_labels = np.array(destr.map_left,  dtype=np.int32)   # per-vertex label index
rh_labels = np.array(destr.map_right, dtype=np.int32)
label_names = list(destr.labels)
print(f"   {len(label_names)} Destrieux regions available")

# ── 3. Destrieux → NeuroAtlas contract name mapping ──────────────────────────
# Every Destrieux label that maps to the same contract name is merged into one mesh.
# Includes both gyri (G_*) and their adjacent sulci for complete visual coverage.
DESTRIEUX_MAP = {
    # ── Precentral gyrus (primary motor cortex) ──
    "G_precentral":              "precentral_gyrus",
    "S_precentral-inf-part":     "precentral_gyrus",
    "S_precentral-sup-part":     "precentral_gyrus",
    "G_and_S_paracentral":       "precentral_gyrus",   # paracentral lobule — motor leg area

    # ── Postcentral gyrus (primary somatosensory) ──
    "G_postcentral":             "postcentral_gyrus",
    "S_postcentral":             "postcentral_gyrus",
    "S_central":                 "postcentral_gyrus",   # central sulcus shared wall

    # ── Superior frontal gyrus ──
    "G_front_sup":               "superior_frontal_gyrus",
    "S_front_sup":               "superior_frontal_gyrus",
    "G_and_S_transv_frontopol":  "superior_frontal_gyrus",

    # ── Middle frontal gyrus ──
    "G_front_middle":            "middle_frontal_gyrus",
    "S_front_middle":            "middle_frontal_gyrus",
    "G_and_S_frontomargin":      "middle_frontal_gyrus",
    "S_front_inf":               "middle_frontal_gyrus",

    # ── Inferior frontal gyrus (Broca's area on left) ──
    "G_front_inf-Opercular":     "inferior_frontal_gyrus",
    "G_front_inf-Orbital":       "inferior_frontal_gyrus",
    "G_front_inf-Triangul":      "inferior_frontal_gyrus",
    "G_orbital":                 "inferior_frontal_gyrus",
    "G_rectus":                  "inferior_frontal_gyrus",
    "G_subcallosal":             "inferior_frontal_gyrus",
    "S_orbital_lateral":         "inferior_frontal_gyrus",
    "S_orbital_med-olfact":      "inferior_frontal_gyrus",
    "S_orbital-H_Shaped":        "inferior_frontal_gyrus",
    "S_suborbital":              "inferior_frontal_gyrus",

    # ── Superior parietal lobule ──
    "G_parietal_sup":            "superior_parietal_lobule",
    "S_intrapariet_and_P_trans": "superior_parietal_lobule",

    # ── Angular gyrus (+ supramarginal, subcentral) ──
    "G_pariet_inf-Angular":      "angular_gyrus",
    "G_pariet_inf-Supramar":     "angular_gyrus",
    "G_and_S_subcentral":        "angular_gyrus",

    # ── Precuneus ──
    "G_precuneus":               "precuneus",
    "S_subparietal":             "precuneus",

    # ── Superior temporal gyrus (incl. Heschl's / planum temporale) ──
    "G_temp_sup-Lateral":        "superior_temporal_gyrus",
    "G_temp_sup-G_T_transv":     "superior_temporal_gyrus",
    "G_temp_sup-Plan_polar":     "superior_temporal_gyrus",
    "G_temp_sup-Plan_tempo":     "superior_temporal_gyrus",
    "S_temporal_sup":            "superior_temporal_gyrus",
    "S_temporal_transverse":     "superior_temporal_gyrus",
    "Lat_Fis-post":              "superior_temporal_gyrus",
    "Lat_Fis-ant-Horizont":      "superior_temporal_gyrus",
    "Lat_Fis-ant-Vertical":      "superior_temporal_gyrus",

    # ── Middle temporal gyrus ──
    "G_temporal_middle":         "middle_temporal_gyrus",
    "Pole_temporal":             "middle_temporal_gyrus",
    "S_temporal_inf":            "middle_temporal_gyrus",

    # ── Inferior temporal gyrus ──
    "G_temporal_inf":            "inferior_temporal_gyrus",

    # ── Fusiform gyrus (lateral occipitotemporal) ──
    "G_oc-temp_lat-fusifor":     "fusiform_gyrus",
    "S_oc-temp_lat":             "fusiform_gyrus",
    "S_collat_transv_ant":       "fusiform_gyrus",
    "S_collat_transv_post":      "fusiform_gyrus",

    # ── Parahippocampal gyrus ──
    "G_oc-temp_med-Parahip":     "parahippocampal_gyrus",
    "S_oc-temp_med_and_Lingual": "parahippocampal_gyrus",

    # ── Middle occipital gyrus (V1 + V2, cuneus, lingual, occipital pole) ──
    "G_occipital_middle":        "middle_occipital_gyrus",
    "G_occipital_sup":           "middle_occipital_gyrus",
    "G_and_S_occipital_inf":     "middle_occipital_gyrus",
    "G_oc-temp_med-Lingual":     "middle_occipital_gyrus",
    "G_cuneus":                  "middle_occipital_gyrus",
    "Pole_occipital":            "middle_occipital_gyrus",
    "S_calcarine":               "middle_occipital_gyrus",
    "S_oc_middle_and_Lunatus":   "middle_occipital_gyrus",
    "S_oc_sup_and_transversal":  "middle_occipital_gyrus",
    "S_occipital_ant":           "middle_occipital_gyrus",
    "S_parieto_occipital":       "middle_occipital_gyrus",

    # ── Cingulate gyrus (ant + mid + post) ──
    "G_and_S_cingul-Ant":        "cingulate_gyrus",
    "G_and_S_cingul-Mid-Ant":    "cingulate_gyrus",
    "G_and_S_cingul-Mid-Post":   "cingulate_gyrus",
    "G_cingul-Post-dorsal":      "cingulate_gyrus",
    "G_cingul-Post-ventral":     "cingulate_gyrus",
    "S_cingul-Marginalis":       "cingulate_gyrus",
    "S_pericallosal":            "cingulate_gyrus",

    # ── Insula ──
    "G_Ins_lg_and_S_cent_ins":   "insula",
    "G_insular_short":           "insula",
    "S_circular_insula_ant":     "insula",
    "S_circular_insula_inf":     "insula",
    "S_circular_insula_sup":     "insula",

    # Skip: Medial_wall, S_interm_prim-Jensen (tiny / ambiguous)
}

# ── 4. Extract cortical region meshes ─────────────────────────────────────────
print("\n[3/4] Extracting cortical region meshes...")

def extract_label_mesh(verts, faces, labels, label_idx):
    """Extract sub-mesh for a single label index. Returns trimesh or None."""
    vert_mask = labels == label_idx
    if not np.any(vert_mask):
        return None
    vert_indices = np.where(vert_mask)[0]
    vert_set = set(vert_indices.tolist())
    # Only keep faces where ALL 3 vertices are in the mask
    face_mask = np.array([f[0] in vert_set and f[1] in vert_set and f[2] in vert_set
                          for f in faces])
    sel_faces = faces[face_mask]
    if len(sel_faces) == 0:
        return None
    remap = {old: new for new, old in enumerate(vert_indices)}
    new_faces = np.array([[remap[v] for v in f] for f in sel_faces], dtype=np.int32)
    return trimesh.Trimesh(vertices=verts[vert_indices], faces=new_faces, process=False)

def merge(meshes):
    valid = [m for m in meshes if m is not None and len(m.faces) > 0]
    if not valid: return None
    return valid[0] if len(valid) == 1 else trimesh.util.concatenate(valid)

# Group Destrieux labels → contract name
contract_groups = {}
for dk, contract in DESTRIEUX_MAP.items():
    contract_groups.setdefault(contract, []).append(dk)

exported_cortical = []
for contract_name, dk_names in sorted(contract_groups.items()):
    parts = []
    for dk in dk_names:
        if dk not in label_names:
            continue
        idx = label_names.index(dk)
        m_lh = extract_label_mesh(lh_v, lh_f, lh_labels, idx)
        m_rh = extract_label_mesh(rh_v, rh_f, rh_labels, idx)
        if m_lh: parts.append(m_lh)
        if m_rh: parts.append(m_rh)

    combined = merge(parts)
    if combined is None:
        print(f"   WARNING: no mesh for {contract_name}")
        continue

    path = os.path.join(OUTPUT_DIR, f"{contract_name}.obj")
    combined.export(path)
    print(f"   ✓  {contract_name:36s} {len(combined.vertices):6d}v  {len(combined.faces):6d}f")
    exported_cortical.append(contract_name)

# ── 5. Subcortical structures — Harvard-Oxford atlas ─────────────────────────
print("\n[4/4] Extracting subcortical structures via Harvard-Oxford atlas...")
hoa = nl_datasets.fetch_atlas_harvard_oxford("sub-maxprob-thr25-1mm")
atlas_data = np.asarray(hoa.maps.dataobj)
affine     = hoa.maps.affine
atlas_labels = list(hoa.labels)

HOA_MAP = {
    "Left Hippocampus":    "hippocampus",
    "Right Hippocampus":   "hippocampus",
    "Left Amygdala":       "amygdala",
    "Right Amygdala":      "amygdala",
    "Left Thalamus":       "thalamus",
    "Right Thalamus":      "thalamus",
    "Left Caudate":        "caudate_nucleus",
    "Right Caudate":       "caudate_nucleus",
    "Left Putamen":        "putamen",
    "Right Putamen":       "putamen",
    "Left Pallidum":       "globus_pallidus",
    "Right Pallidum":      "globus_pallidus",
    "Left Cerebellum":     "cerebellum",
    "Right Cerebellum":    "cerebellum",
    "Brainstem":           "brainstem",
    "Brain-Stem":          "brainstem",
}

def vol_to_mesh(data, label_idx, affine, smooth=1.2, level=0.4):
    binary = (data == label_idx).astype(np.float32)
    if not np.any(binary): return None
    binary = ndimage.gaussian_filter(binary, sigma=smooth)
    try:
        v, f, _, _ = marching_cubes(binary, level=level, allow_degenerate=False)
    except (ValueError, RuntimeError): return None
    ones = np.ones((len(v), 1))
    v_mm = (affine @ np.hstack([v, ones]).T).T[:, :3].astype(np.float32)
    return trimesh.Trimesh(vertices=v_mm, faces=f, process=False)

subcort_parts = {}
for hoa_label, contract in HOA_MAP.items():
    idx = None
    for i, lbl in enumerate(atlas_labels):
        if lbl == hoa_label:
            idx = i + 1; break
    if idx is None:
        for i, lbl in enumerate(atlas_labels):
            if hoa_label.lower() in lbl.lower():
                idx = i + 1; break
    if idx is None:
        print(f"   WARNING: '{hoa_label}' not found in atlas"); continue
    m = vol_to_mesh(atlas_data, idx, affine)
    if m is not None:
        subcort_parts.setdefault(contract, []).append(m)

exported_subcortical = []
for contract, parts in subcort_parts.items():
    m = merge(parts)
    if m is None: continue
    m.export(os.path.join(OUTPUT_DIR, f"{contract}.obj"))
    print(f"   ✓  {contract:36s} {len(m.vertices):6d}v  {len(m.faces):6d}f")
    exported_subcortical.append(contract)

# ── Brainstem slices for midbrain / pons ─────────────────────────────────────
def brainstem_slice(data, affine, z_min, z_max):
    z_idx = np.arange(data.shape[2])
    z_mm  = affine[2, 2] * z_idx + affine[2, 3]
    zmask = (z_mm >= z_min) & (z_mm <= z_max)
    binary = np.zeros_like(data, dtype=np.float32)
    binary[:, :, zmask] = (data[:, :, zmask] > 0).astype(np.float32)
    if not np.any(binary): return None
    binary = ndimage.gaussian_filter(binary, sigma=0.8)
    try:
        v, f, _, _ = marching_cubes(binary, level=0.3, allow_degenerate=False)
    except (ValueError, RuntimeError): return None
    ones = np.ones((len(v), 1))
    v_mm = (affine @ np.hstack([v, ones]).T).T[:, :3].astype(np.float32)
    return trimesh.Trimesh(vertices=v_mm, faces=f, process=False)

for name, z_range in [("midbrain", (-30, -18)), ("pons", (-42, -30))]:
    if name not in exported_subcortical:
        m = brainstem_slice(atlas_data, affine, *z_range)
        if m and len(m.faces) > 0:
            m.export(os.path.join(OUTPUT_DIR, f"{name}.obj"))
            print(f"   ✓  {name:36s} {len(m.vertices):6d}v  (brainstem slice z={z_range})")
            exported_subcortical.append(name)

# Hypothalamus — small sphere at MNI centroid (very hard to segment reliably)
if "hypothalamus" not in exported_subcortical:
    s = trimesh.creation.icosphere(subdivisions=3, radius=4.0)
    s.apply_translation([0, -4, -10])
    s.export(os.path.join(OUTPUT_DIR, "hypothalamus.obj"))
    print(f"   ~  hypothalamus: sphere at MNI centroid (refine in Blender if needed)")
    exported_subcortical.append("hypothalamus")

# Fornix — thin white-matter arch; placeholder cylinder
if "fornix" not in exported_subcortical:
    c = trimesh.creation.cylinder(radius=1.5, height=30, sections=8)
    c.apply_translation([0, -15, 5])
    c.export(os.path.join(OUTPUT_DIR, "fornix.obj"))
    print(f"   ~  fornix: placeholder cylinder (arch shape can be refined in Blender)")
    exported_subcortical.append("fornix")

# ── Summary ───────────────────────────────────────────────────────────────────
all_exported = sorted(set(exported_cortical + exported_subcortical))
CONTRACT = {
    "precentral_gyrus","postcentral_gyrus","superior_frontal_gyrus","middle_frontal_gyrus",
    "inferior_frontal_gyrus","superior_parietal_lobule","angular_gyrus","precuneus",
    "superior_temporal_gyrus","middle_temporal_gyrus","inferior_temporal_gyrus",
    "fusiform_gyrus","parahippocampal_gyrus","middle_occipital_gyrus","cingulate_gyrus",
    "insula","hippocampus","amygdala","thalamus","hypothalamus","caudate_nucleus",
    "putamen","globus_pallidus","midbrain","pons","brainstem","cerebellum","fornix",
}
missing = CONTRACT - set(all_exported)

print(f"\n{'='*58}")
print(f"EXTRACTION COMPLETE")
print(f"  Cortical  : {len(exported_cortical)}")
print(f"  Subcortical: {len(exported_subcortical)}")
print(f"  Output    : {os.path.abspath(OUTPUT_DIR)}")
if missing:
    print(f"  MISSING   : {sorted(missing)}")
else:
    print(f"  All 28 contract names covered ✓")
print(f"{'='*58}")
print("\nNEXT: Run blender_brain_assembler.py via Blender --background")
