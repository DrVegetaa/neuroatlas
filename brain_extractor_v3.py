#!/usr/bin/env python3
"""
brain_extractor_v3.py — Symmetric brain from FreeSurfer native surfaces
=======================================================================
Uses the LEFT hemisphere pial surface (163k vertices, full fsaverage resolution)
and mirrors it to create a PERFECTLY SYMMETRIC right hemisphere.
All data comes from a single FreeSurfer space — no coordinate mixing.

Run: "C:\Program Files\Blender Foundation\Blender 5.1\5.1\python\bin\python.exe" brain_extractor_v3.py
"""

import os, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

import numpy as np
import nibabel as nib
import trimesh
import scipy.ndimage as ndimage
from skimage.measure import marching_cubes

FS_DIR     = r'C:\Users\hussa\mne_data\MNE-fsaverage-data\fsaverage'
OUTPUT_DIR = r'C:\Users\hussa\neuroatlas\brain_meshes_v3'
os.makedirs(OUTPUT_DIR, exist_ok=True)

# Clear previous output
for f in os.listdir(OUTPUT_DIR):
    if f.endswith('.obj'): os.remove(os.path.join(OUTPUT_DIR, f))

print('\n[v3 Symmetric Extractor]')
print(f'  Source : {FS_DIR}')
print(f'  Output : {OUTPUT_DIR}\n')

# ── 1. Load left hemisphere pial surface (full fsaverage = 163k vertices) ─────
print('[1/4] Loading lh.pial (163k vertices, full resolution)...')
lh_verts, lh_faces = nib.freesurfer.read_geometry(
    os.path.join(FS_DIR, 'surf', 'lh.pial')
)
lh_verts = lh_verts.astype(np.float32)
lh_faces = lh_faces.astype(np.int32)
print(f'   Vertices: {len(lh_verts):,}   Faces: {len(lh_faces):,}')
print(f'   X[{lh_verts[:,0].min():.1f}, {lh_verts[:,0].max():.1f}]  '
      f'Y[{lh_verts[:,1].min():.1f}, {lh_verts[:,1].max():.1f}]  '
      f'Z[{lh_verts[:,2].min():.1f}, {lh_verts[:,2].max():.1f}]')

# ── 2. Load Desikan-Killiany annotation ───────────────────────────────────────
print('\n[2/4] Loading lh.aparc.annot (Desikan-Killiany atlas)...')
lh_labels, _, raw_names = nib.freesurfer.read_annot(
    os.path.join(FS_DIR, 'label', 'lh.aparc.annot')
)
dk_names = [n.decode() if isinstance(n, bytes) else n for n in raw_names]
print(f'   Regions: {len(dk_names)}  ({dk_names})')

# ── Core extraction helper ────────────────────────────────────────────────────
def extract_dilated(verts, faces, labels, region_idx):
    """
    Extract faces where AT LEAST ONE vertex has the given label.
    'Dilation' mode: closes gaps at region borders instead of leaving holes.
    """
    vert_mask  = (labels == region_idx)
    face_mask  = np.any(vert_mask[faces], axis=1)
    sel_faces  = faces[face_mask]
    if len(sel_faces) == 0:
        return None

    uniq_idx = np.unique(sel_faces)
    remap     = np.full(len(verts), -1, dtype=np.int32)
    remap[uniq_idx] = np.arange(len(uniq_idx))
    new_verts = verts[uniq_idx].copy()
    new_faces = remap[sel_faces]
    return trimesh.Trimesh(vertices=new_verts, faces=new_faces, process=False)

def mirror_mesh(mesh):
    """
    Mirror a mesh by negating the X coordinate (left → right hemisphere).
    Reverses face winding order so normals point outward after the flip.
    """
    mirrored_verts = mesh.vertices.copy()
    mirrored_verts[:, 0] *= -1                       # flip X axis
    mirrored_faces = mesh.faces[:, [0, 2, 1]].copy() # reverse winding → fix normals
    return trimesh.Trimesh(vertices=mirrored_verts, faces=mirrored_faces, process=False)

def make_bilateral(mesh_left):
    """Combine original left mesh with its X-mirror to create a bilateral mesh."""
    mesh_right = mirror_mesh(mesh_left)
    return trimesh.util.concatenate([mesh_left, mesh_right])

# ── 3. Extract cortical regions ───────────────────────────────────────────────
print('\n[3/4] Extracting cortical regions (left + mirror → symmetric bilateral)...')

# Desikan-Killiany region name → our contract name.
# Labels that map to the same contract name are merged together.
DK_MAP = {
    'precentral':             'precentral_gyrus',
    'paracentral':            'precentral_gyrus',
    'postcentral':            'postcentral_gyrus',
    'superiorfrontal':        'superior_frontal_gyrus',
    'rostralmiddlefrontal':   'middle_frontal_gyrus',
    'caudalmiddlefrontal':    'middle_frontal_gyrus',
    'frontalpole':            'middle_frontal_gyrus',
    'parsopercularis':        'inferior_frontal_gyrus',
    'parstriangularis':       'inferior_frontal_gyrus',
    'parsorbitalis':          'inferior_frontal_gyrus',
    'lateralorbitofrontal':   'inferior_frontal_gyrus',
    'medialorbitofrontal':    'inferior_frontal_gyrus',
    'superiorparietal':       'superior_parietal_lobule',
    'inferiorparietal':       'angular_gyrus',
    'supramarginal':          'angular_gyrus',
    'precuneus':              'precuneus',
    'superiortemporal':       'superior_temporal_gyrus',
    'transversetemporal':     'superior_temporal_gyrus',
    'bankssts':               'superior_temporal_gyrus',
    'middletemporal':         'middle_temporal_gyrus',
    'temporalpole':           'middle_temporal_gyrus',
    'inferiortemporal':       'inferior_temporal_gyrus',
    'fusiform':               'fusiform_gyrus',
    'parahippocampal':        'parahippocampal_gyrus',
    'entorhinal':             'parahippocampal_gyrus',
    'lateraloccipital':       'middle_occipital_gyrus',
    'lingual':                'middle_occipital_gyrus',
    'pericalcarine':          'middle_occipital_gyrus',
    'cuneus':                 'middle_occipital_gyrus',
    'caudalanteriorcingulate':'cingulate_gyrus',
    'rostralanteriorcingulate':'cingulate_gyrus',
    'posteriorcingulate':     'cingulate_gyrus',
    'isthmuscingulate':       'cingulate_gyrus',
    'insula':                 'insula',
}

# Group DK names → contract name
contract_parts = {}
for dk_name, contract in DK_MAP.items():
    if dk_name in dk_names:
        contract_parts.setdefault(contract, []).append(dk_name)

exported_cortical = []
for contract, dk_list in sorted(contract_parts.items()):
    parts = []
    for dk in dk_list:
        idx = dk_names.index(dk)
        m = extract_dilated(lh_verts, lh_faces, lh_labels, idx)
        if m is not None:
            parts.append(m)

    if not parts:
        print(f'   WARN: no mesh for {contract}')
        continue

    # Merge all left-side parts for this region, then make symmetric
    lh_mesh  = trimesh.util.concatenate(parts) if len(parts) > 1 else parts[0]
    bilateral = make_bilateral(lh_mesh)

    # Decimate — 163k vertex surface gives very dense meshes; target ~5k faces per region
    target_ratio = min(1.0, 5000 / max(len(bilateral.faces), 1))
    if target_ratio < 0.99:
        bilateral = bilateral.simplify_quadric_decimation(
            face_count=int(len(bilateral.faces) * target_ratio)
        )

    out = os.path.join(OUTPUT_DIR, f'{contract}.obj')
    bilateral.export(out)
    print(f'   OK  {contract:38s} {len(bilateral.vertices):6d}v  {len(bilateral.faces):6d}f')
    exported_cortical.append(contract)

# ── 4. Extract subcortical structures from aparc+aseg.mgz ─────────────────────
print('\n[4/4] Extracting subcortical structures from aparc+aseg.mgz...')

aseg_path = os.path.join(FS_DIR, 'mri', 'aparc+aseg.mgz')
aseg_img   = nib.load(aseg_path)
aseg_data  = np.asarray(aseg_img.dataobj).astype(np.int32)
aseg_aff   = aseg_img.affine
print(f'   aparc+aseg shape: {aseg_data.shape}, affine:\n{aseg_aff}')

# FreeSurfer aparc+aseg label numbers for LEFT subcortical structures.
# We extract left side only, then mirror for perfect symmetry.
LEFT_SUBCORTICAL = {
    17:  'hippocampus',
    18:  'amygdala',
    10:  'thalamus',
    12:  'putamen',
    11:  'caudate_nucleus',
    13:  'globus_pallidus',
    7:   'cerebellum',        # Left-Cerebellum-Cortex
    8:   'cerebellum',        # Left-Cerebellum-White-Matter (merged with cortex)
    16:  'brainstem',         # Brain-Stem (already midline, no mirroring)
    173: 'midbrain',          # Left-VentralDC
    25:  'fornix',            # Fornix (small, midline)
    26:  'hypothalamus',      # hypothalamus (if present)
}

MIDLINE_LABELS = {16, 25}  # brainstem and fornix are midline — don't mirror

def label_to_mesh(data, affine, label_val, smooth=1.4, level=0.5):
    """Volumetric label → closed surface mesh via marching cubes."""
    binary = (data == label_val).astype(np.float32)
    if not np.any(binary):
        return None
    binary = ndimage.gaussian_filter(binary, sigma=smooth)
    try:
        v, f, _, _ = marching_cubes(binary, level=level, allow_degenerate=False)
    except (ValueError, RuntimeError):
        return None
    # Apply FreeSurfer vox→mm affine to get RAS coordinates
    ones   = np.ones((len(v), 1), dtype=np.float32)
    v_ras  = (affine @ np.hstack([v, ones]).T).T[:, :3].astype(np.float32)
    return trimesh.Trimesh(vertices=v_ras, faces=f, process=False)

# Group labels that map to the same contract name (e.g., cerebellum cortex + WM)
subcort_parts = {}
for label_val, contract in LEFT_SUBCORTICAL.items():
    m = label_to_mesh(aseg_data, aseg_aff, label_val)
    if m is not None:
        subcort_parts.setdefault(contract, []).append((label_val, m))

exported_subcortical = []
for contract, entries in sorted(subcort_parts.items()):
    parts = [m for _, m in entries]
    labels_used = [lv for lv, _ in entries]
    merged = trimesh.util.concatenate(parts) if len(parts) > 1 else parts[0]

    if not any(lv in MIDLINE_LABELS for lv in labels_used):
        # Mirror: left side → right side, then combine
        merged = make_bilateral(merged)

    # Smooth marching-cubes staircase
    trimesh.smoothing.filter_laplacian(merged, iterations=3, lamb=0.5)

    # Decimate to web budget
    target = 3000
    if len(merged.faces) > target:
        ratio = target / len(merged.faces)
        merged = merged.simplify_quadric_decimation(face_count=target)

    out = os.path.join(OUTPUT_DIR, f'{contract}.obj')
    merged.export(out)
    print(f'   OK  {contract:38s} {len(merged.vertices):6d}v  {len(merged.faces):6d}f  labels={labels_used}')
    exported_subcortical.append(contract)

# ── Summary ───────────────────────────────────────────────────────────────────
all_done = sorted(set(exported_cortical + exported_subcortical))
CONTRACT = {
    'precentral_gyrus','postcentral_gyrus','superior_frontal_gyrus','middle_frontal_gyrus',
    'inferior_frontal_gyrus','superior_parietal_lobule','angular_gyrus','precuneus',
    'superior_temporal_gyrus','middle_temporal_gyrus','inferior_temporal_gyrus',
    'fusiform_gyrus','parahippocampal_gyrus','middle_occipital_gyrus','cingulate_gyrus',
    'insula','hippocampus','amygdala','thalamus','hypothalamus','caudate_nucleus',
    'putamen','globus_pallidus','midbrain','brainstem','cerebellum','fornix',
}
missing = CONTRACT - set(all_done)

print(f'\n{"="*58}')
print(f'COMPLETE')
print(f'  Cortical   : {len(exported_cortical)}')
print(f'  Subcortical: {len(exported_subcortical)}')
print(f'  Output     : {OUTPUT_DIR}')
if missing: print(f'  MISSING    : {sorted(missing)}')
else:        print(f'  All contract names covered')
print(f'{"="*58}')
print('\nNEXT: py brain_assembler_v3.py')
