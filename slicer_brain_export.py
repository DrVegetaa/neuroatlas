"""
slicer_brain_export.py
======================
Run inside 3D Slicer's Python Interactor — NO extensions required.

  View -> Python Interactor, then paste:
  exec(open(r'C:\\Users\\hussa\\neuroatlas\\slicer_brain_export.py').read())

Exports each brain region as a separate OBJ file into slicer_output/.
Uses FreeSurfer fsaverage aparc+aseg.mgz downloaded via MNE-Python.
"""

import slicer, vtk, os, time

FS_DIR     = r'C:\Users\hussa\mne_data\MNE-fsaverage-data\fsaverage'
OUTPUT_DIR = r'C:\Users\hussa\neuroatlas\slicer_output'
os.makedirs(OUTPUT_DIR, exist_ok=True)

# Clear any previous output
for f in os.listdir(OUTPUT_DIR):
    if f.endswith('.obj'):
        os.remove(os.path.join(OUTPUT_DIR, f))

print('\n=== NeuroAtlas Slicer Export (no extension needed) ===')
print(f'Output: {OUTPUT_DIR}\n')

# ── 1. Load T1 background ─────────────────────────────────────────────────────
t1_path = os.path.join(FS_DIR, 'mri', 'T1.mgz')
print(f'[1/4] Loading T1: {t1_path}')
t1_node = slicer.util.loadVolume(t1_path)
if not t1_node:
    raise RuntimeError(f'Cannot load T1. Check path: {t1_path}')

# ── 2. Load parcellation label map ────────────────────────────────────────────
lm_path = os.path.join(FS_DIR, 'mri', 'aparc+aseg.mgz')
print(f'[2/4] Loading aparc+aseg: {lm_path}')
lm_node = slicer.util.loadLabelVolume(lm_path)
if not lm_node:
    raise RuntimeError(f'Cannot load label map. Check path: {lm_path}')

# ── 3. Convert label map to segmentation ──────────────────────────────────────
print('[3/4] Creating segmentation from label map...')
seg_node = slicer.mrmlScene.AddNewNodeByClass('vtkMRMLSegmentationNode')
seg_node.SetName('fsaverage_brain')

slicer.modules.segmentations.logic().ImportLabelmapToSegmentationNode(
    lm_node, seg_node, t1_node
)

n = seg_node.GetSegmentation().GetNumberOfSegments()
print(f'      Segments: {n}')

# Print segment inventory
print('\n--- Segment names in this Slicer version ---')
all_seg_names = []
for i in range(n):
    sid  = seg_node.GetSegmentation().GetNthSegmentID(i)
    name = seg_node.GetSegmentation().GetSegment(sid).GetName()
    all_seg_names.append((sid, name))
    print(f'  [{i:3d}] {name}')
print('--- End of list ---\n')

# ── 4. Create closed surface and export each segment as OBJ ───────────────────
print('[4/4] Creating surfaces and exporting OBJ files...')

# Create surface representation (this is the key step — Slicer renders volumes as surfaces)
seg_node.CreateClosedSurfaceRepresentation()
print('      Closed surface representation created')

# Smoothing parameters for the surface
smoothing_factor = 0.5   # 0=no smooth, 1=max smooth
seg_node.GetSegmentation().SetConversionParameter(
    'Smoothing factor', str(smoothing_factor)
)

# Re-create with smoothing
seg_node.RemoveRepresentation('Closed surface')
seg_node.CreateClosedSurfaceRepresentation()

exported = []
skipped  = []

for sid, seg_name in all_seg_names:
    # Get the closed surface polydata for this segment
    poly = vtk.vtkPolyData()
    ok   = seg_node.GetClosedSurfaceRepresentation(sid, poly)

    if not ok or poly.GetNumberOfPoints() == 0:
        skipped.append(seg_name)
        continue

    # Sanitise name for filename (replace spaces and special chars with underscores)
    import re
    safe_name = re.sub(r'[^a-zA-Z0-9_\-]', '_', seg_name).strip('_')

    # Apply triangle filter for clean mesh
    tri = vtk.vtkTriangleFilter()
    tri.SetInputData(poly)
    tri.Update()

    # Write OBJ
    out_path = os.path.join(OUTPUT_DIR, safe_name + '.obj')
    writer = vtk.vtkOBJWriter()
    writer.SetFileName(out_path)
    writer.SetInputData(tri.GetOutput())
    writer.Write()

    n_pts = tri.GetOutput().GetNumberOfPoints()
    n_tri = tri.GetOutput().GetNumberOfCells()
    print(f'  OK  {seg_name:45s}  {n_pts:6d}v  {n_tri:6d}f  -> {os.path.basename(out_path)}')
    exported.append(seg_name)

print(f'\n=== EXPORT COMPLETE ===')
print(f'  Exported : {len(exported)} segments')
print(f'  Skipped  : {len(skipped)} (empty meshes)')
print(f'  Output   : {OUTPUT_DIR}')
print()
print('OBJ files written:')
for f in sorted(os.listdir(OUTPUT_DIR)):
    if f.endswith('.obj'):
        sz = round(os.path.getsize(os.path.join(OUTPUT_DIR, f)) / 1024)
        print(f'  {f}  ({sz} KB)')
print()
print('NEXT STEP — run in PowerShell:')
print('  cd C:\\Users\\hussa\\neuroatlas')
print('  & "C:\\Program Files\\Blender Foundation\\Blender 5.1\\blender.exe"'
      ' --background --python blender_from_slicer.py')
