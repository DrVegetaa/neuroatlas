#!/usr/bin/env python3
"""
brain_extractor_v4.py
=====================
Volumetric marching-cubes extraction for ALL brain regions (cortical AND
subcortical) from FreeSurfer's aparc+aseg.mgz.  Using one consistent source:
  • Adjacent regions share voxel boundaries → they CONNECT visually (one organ)
  • Marching cubes gives closed, solid meshes → no holes, no open edges, no spikes
  • Left hemisphere extracted, right mirrored → perfect bilateral symmetry

OBJ coordinates are saved in Y-swapped space so Blender's importer maps them
to the correct Blender axes WITHOUT any rotation fix in the assembler script.
  FreeSurfer: X=right, Y=anterior, Z=superior
  Saved OBJ:  X=FS_X,  Y=FS_Z,    Z=FS_Y   (Y/Z swapped)
  → Blender import (Y-up OBJ): Blender_Z=FS_Z(up), Blender_Y=-FS_Y(forward)
  → GLTF Y-up export:          GLTF_Y=FS_Z(up), GLTF_Z=FS_Y(frontal faces camera)
"""

import os, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

import numpy as np
import nibabel as nib
import trimesh
import scipy.ndimage as nd
from skimage.measure import marching_cubes

FS_DIR     = r'C:\Users\hussa\mne_data\MNE-fsaverage-data\fsaverage'
OUTPUT_DIR = r'C:\Users\hussa\neuroatlas\brain_meshes_v4'
os.makedirs(OUTPUT_DIR, exist_ok=True)
for f in os.listdir(OUTPUT_DIR):
    if f.endswith('.obj'): os.remove(os.path.join(OUTPUT_DIR, f))

print('\n[v4 Extractor] Volumetric extraction — aparc+aseg.mgz')
print(f'  Output: {OUTPUT_DIR}\n')

# ── Load aparc+aseg ───────────────────────────────────────────────────────────
aseg_img  = nib.load(os.path.join(FS_DIR, 'mri', 'aparc+aseg.mgz'))
data      = np.asarray(aseg_img.dataobj).astype(np.int32)
affine    = aseg_img.affine
print(f'Volume shape: {data.shape}')

# ── Coordinate helpers ────────────────────────────────────────────────────────
def vox_to_ras(vox_pts):
    """Convert (N,3) voxel indices to FreeSurfer RAS mm coordinates."""
    ones = np.ones((len(vox_pts), 1), dtype=np.float32)
    return (affine @ np.hstack([vox_pts.astype(np.float32), ones]).T).T[:, :3]

def ras_to_obj(ras):
    """
    Save as OBJ with Y/Z swapped so Blender's Y-up importer gives correct axes:
      OBJ X = FS X (right)
      OBJ Y = FS Z (superior → Blender treats as 'up' → maps to Blender Z)
      OBJ Z = FS Y (anterior → Blender treats as 'depth' → maps to -Blender Y)
    Result in Three.js: Y=superior(up), Z=anterior(toward camera). ✓
    """
    out = ras.copy()
    out[:, 1] = ras[:, 2]   # OBJ Y = FS Z
    out[:, 2] = ras[:, 1]   # OBJ Z = FS Y
    return out

def mirror_ras_to_obj(ras):
    """Mirror (negate X) and apply Y/Z swap for right hemisphere."""
    out = ras.copy()
    out[:, 0] = -ras[:, 0]  # mirror X
    out[:, 1] =  ras[:, 2]  # OBJ Y = FS Z
    out[:, 2] =  ras[:, 1]  # OBJ Z = FS Y
    return out

def extract_vol_mesh(label_vals, smooth=1.6, target_faces=4000, midline=False):
    """
    Extract a closed surface mesh for a set of label values from the volume.
    For midline structures (brainstem, fornix): use all labels as-is, no mirror.
    For other structures: use label_vals as LEFT hemisphere, mirror for RIGHT.
    Returns a trimesh.Trimesh in OBJ coordinate space, or None.
    """
    binary = np.zeros(data.shape, dtype=np.float32)
    for lv in label_vals:
        binary += (data == lv).astype(np.float32)
    binary = np.clip(binary, 0, 1)
    if not np.any(binary > 0):
        return None

    binary = nd.gaussian_filter(binary, sigma=smooth)
    try:
        vox, faces, _, _ = marching_cubes(binary, level=0.4, allow_degenerate=False)
    except (ValueError, RuntimeError) as e:
        print(f'    marching_cubes failed: {e}')
        return None

    ras = vox_to_ras(vox)

    if midline:
        # Just apply Y/Z swap, no mirror.  T det=-1, so reverse winding.
        obj_verts = ras_to_obj(ras)
        obj_faces = faces[:, [0, 2, 1]]
        m = trimesh.Trimesh(vertices=obj_verts, faces=obj_faces, process=False)
    else:
        # Left hemisphere: Y/Z swap, reversed winding (det T=-1)
        lh_verts = ras_to_obj(ras)
        lh_faces = faces[:, [0, 2, 1]]
        # Right hemisphere (mirror X): Y/Z swap + X-negate = det T=+1, keep winding
        rh_verts = mirror_ras_to_obj(ras)
        rh_faces = faces           # same winding
        m = trimesh.util.concatenate([
            trimesh.Trimesh(vertices=lh_verts, faces=lh_faces, process=False),
            trimesh.Trimesh(vertices=rh_verts, faces=rh_faces, process=False),
        ])

    # Light Laplacian smooth to remove voxel staircase artifacts
    trimesh.smoothing.filter_laplacian(m, iterations=5, lamb=0.5)

    # Decimate to web budget
    if len(m.faces) > target_faces:
        m = m.simplify_quadric_decimation(face_count=target_faces)

    return m

# ── Cortical label groups (left DK labels, 1000-series) ──────────────────────
# FreeSurfer aparc+aseg cortical labels: 1000 + DK_index for LH, 2000 + DK_index for RH
# We use LEFT (1000-series) only and mirror for RIGHT.
CORTICAL = [
    ('precentral_gyrus',         [1024, 1017]),          # precentral + paracentral
    ('postcentral_gyrus',        [1022]),
    ('superior_frontal_gyrus',   [1028]),
    ('middle_frontal_gyrus',     [1027, 1003, 1032]),    # rostralmid + caudalmid + frontalpole
    ('inferior_frontal_gyrus',   [1018, 1019, 1020, 1012, 1014]),  # parsopc+orb+tri+lat/medOF
    ('superior_parietal_lobule', [1029]),
    ('angular_gyrus',            [1008, 1031]),           # inferiorparietal + supramarginal
    ('precuneus',                [1025]),
    ('superior_temporal_gyrus',  [1030, 1034, 1001]),    # STG + transverse + bankssts
    ('middle_temporal_gyrus',    [1015, 1033]),           # MTG + temporalpole
    ('inferior_temporal_gyrus',  [1009]),
    ('fusiform_gyrus',           [1007]),
    ('parahippocampal_gyrus',    [1016, 1006]),           # parahip + entorhinal
    ('middle_occipital_gyrus',   [1011, 1013, 1021, 1005]),  # latOcc + lingual + pericalc + cuneus
    ('cingulate_gyrus',          [1002, 1026, 1023, 1010]), # all cingulate subdivisions
    ('insula',                   [1035]),
]

# ── Subcortical label groups (left-side labels, will be mirrored) ─────────────
SUBCORTICAL = [
    ('hippocampus',    [17],        False),
    ('amygdala',       [18],        False),
    ('thalamus',       [10],        False),
    ('caudate_nucleus',[11],        False),
    ('putamen',        [12],        False),
    ('globus_pallidus',[13],        False),
    ('cerebellum',     [7, 8],      False),   # cortex + WM
    ('midbrain',       [28, 60],    True),    # VentralDC bilateral (midline-ish)
    ('brainstem',      [16],        True),    # Brain-Stem (midline)
    ('hypothalamus',   [26],        False),
    ('fornix',         [251,252,253,254,255], True),  # CC-region approx midline
]

# ── Extract cortical ──────────────────────────────────────────────────────────
print('[1/2] Cortical regions (volumetric, left-mirrored for symmetry)...')
exported = []
for name, labels in CORTICAL:
    m = extract_vol_mesh(labels, smooth=1.6, target_faces=5000, midline=False)
    if m is None:
        print(f'  WARN: no mesh for {name}  (labels {labels})')
        continue
    m.export(os.path.join(OUTPUT_DIR, f'{name}.obj'))
    print(f'  OK  {name:38s} {len(m.vertices):6d}v  {len(m.faces):6d}f')
    exported.append(name)

# ── Extract subcortical ───────────────────────────────────────────────────────
print('\n[2/2] Subcortical structures...')
for name, labels, midline in SUBCORTICAL:
    m = extract_vol_mesh(labels, smooth=1.4, target_faces=3000, midline=midline)
    if m is None:
        print(f'  WARN: no mesh for {name}  (labels {labels})')
        continue
    m.export(os.path.join(OUTPUT_DIR, f'{name}.obj'))
    tag = ' [midline]' if midline else ' [mirrored]'
    print(f'  OK  {name:38s} {len(m.vertices):6d}v  {len(m.faces):6d}f{tag}')
    exported.append(name)

# ── Summary ───────────────────────────────────────────────────────────────────
CONTRACT = {
    'precentral_gyrus','postcentral_gyrus','superior_frontal_gyrus','middle_frontal_gyrus',
    'inferior_frontal_gyrus','superior_parietal_lobule','angular_gyrus','precuneus',
    'superior_temporal_gyrus','middle_temporal_gyrus','inferior_temporal_gyrus',
    'fusiform_gyrus','parahippocampal_gyrus','middle_occipital_gyrus','cingulate_gyrus',
    'insula','hippocampus','amygdala','thalamus','hypothalamus','caudate_nucleus',
    'putamen','globus_pallidus','midbrain','brainstem','cerebellum','fornix',
}
missing = CONTRACT - set(exported)
print(f'\n{"="*55}')
print(f'COMPLETE: {len(exported)} regions in {OUTPUT_DIR}')
if missing: print(f'MISSING : {sorted(missing)}')
else:        print('All 27 contract names covered')
print(f'{"="*55}')
