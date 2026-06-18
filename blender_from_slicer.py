"""
blender_from_slicer.py
======================
Imports the OBJ files exported from 3D Slicer, merges L+R pairs, renames to
our underscore contract names, applies MRI material, exports as brain_slicer.glb.

Run:  blender.exe --background --python blender_from_slicer.py
"""

import bpy, os, sys, io, re
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

PROJECT    = r"C:\Users\hussa\neuroatlas"
OBJ_DIR    = os.path.join(PROJECT, "slicer_output")
OUTPUT_GLB = os.path.join(PROJECT, "public", "models", "brain_slicer.glb")

print(f'\n[Blender/Slicer] OBJ dir : {OBJ_DIR}')
print(f'[Blender/Slicer] Output  : {OUTPUT_GLB}')

obj_files = sorted([f for f in os.listdir(OBJ_DIR) if f.endswith('.obj')])
print(f'[Blender/Slicer] OBJ files found: {len(obj_files)}')

# ── FreeSurfer segment name → contract name mapping ────────────────────────────
# Keys are LOWERCASE substrings found in the OBJ filename (sanitised FS name).
# First match wins. Entries cover both hyphen and underscore separators.
FS_TO_CONTRACT = [
    (['ctx_lh_precentral',      'ctx_rh_precentral',
      'ctx-lh-precentral',      'ctx-rh-precentral',
      'ctx_lh_paracentral',     'ctx_rh_paracentral'],   'precentral_gyrus'),

    (['ctx_lh_postcentral',     'ctx_rh_postcentral',
      'ctx-lh-postcentral',     'ctx-rh-postcentral'],   'postcentral_gyrus'),

    (['ctx_lh_superiorfrontal', 'ctx_rh_superiorfrontal',
      'ctx-lh-superiorfrontal', 'ctx-rh-superiorfrontal'], 'superior_frontal_gyrus'),

    (['ctx_lh_rostralmiddlefrontal', 'ctx_rh_rostralmiddlefrontal',
      'ctx_lh_caudalmiddlefrontal',  'ctx_rh_caudalmiddlefrontal',
      'ctx-lh-rostralmiddlefrontal', 'ctx-rh-rostralmiddlefrontal',
      'ctx-lh-caudalmiddlefrontal',  'ctx-rh-caudalmiddlefrontal'],  'middle_frontal_gyrus'),

    (['ctx_lh_parsopercularis',  'ctx_rh_parsopercularis',
      'ctx_lh_parstriangularis', 'ctx_rh_parstriangularis',
      'ctx_lh_parsorbitalis',    'ctx_rh_parsorbitalis',
      'ctx_lh_lateralorbitofrontal','ctx_rh_lateralorbitofrontal',
      'ctx_lh_medialorbitofrontal', 'ctx_rh_medialorbitofrontal',
      'ctx-lh-parsopercularis',  'ctx-rh-parsopercularis',
      'ctx-lh-parstriangularis', 'ctx-rh-parstriangularis'],  'inferior_frontal_gyrus'),

    (['ctx_lh_superiorparietal', 'ctx_rh_superiorparietal',
      'ctx-lh-superiorparietal', 'ctx-rh-superiorparietal'],  'superior_parietal_lobule'),

    (['ctx_lh_inferiorparietal', 'ctx_rh_inferiorparietal',
      'ctx_lh_supramarginal',    'ctx_rh_supramarginal',
      'ctx-lh-inferiorparietal', 'ctx-rh-inferiorparietal',
      'ctx-lh-supramarginal',    'ctx-rh-supramarginal'],     'angular_gyrus'),

    (['ctx_lh_precuneus',   'ctx_rh_precuneus',
      'ctx-lh-precuneus',   'ctx-rh-precuneus'],              'precuneus'),

    (['ctx_lh_superiortemporal',   'ctx_rh_superiortemporal',
      'ctx_lh_transversetemporal', 'ctx_rh_transversetemporal',
      'ctx-lh-superiortemporal',   'ctx-rh-superiortemporal',
      'ctx-lh-transversetemporal', 'ctx-rh-transversetemporal'], 'superior_temporal_gyrus'),

    (['ctx_lh_middletemporal', 'ctx_rh_middletemporal',
      'ctx_lh_temporalpole',   'ctx_rh_temporalpole',
      'ctx-lh-middletemporal', 'ctx-rh-middletemporal',
      'ctx-lh-temporalpole',   'ctx-rh-temporalpole'],        'middle_temporal_gyrus'),

    (['ctx_lh_inferiortemporal', 'ctx_rh_inferiortemporal',
      'ctx-lh-inferiortemporal', 'ctx-rh-inferiortemporal'],  'inferior_temporal_gyrus'),

    (['ctx_lh_fusiform',   'ctx_rh_fusiform',
      'ctx-lh-fusiform',   'ctx-rh-fusiform'],                'fusiform_gyrus'),

    (['ctx_lh_parahippocampal', 'ctx_rh_parahippocampal',
      'ctx_lh_entorhinal',      'ctx_rh_entorhinal',
      'ctx-lh-parahippocampal', 'ctx-rh-parahippocampal',
      'ctx-lh-entorhinal',      'ctx-rh-entorhinal'],         'parahippocampal_gyrus'),

    (['ctx_lh_lateraloccipital', 'ctx_rh_lateraloccipital',
      'ctx_lh_lingual',          'ctx_rh_lingual',
      'ctx_lh_pericalcarine',    'ctx_rh_pericalcarine',
      'ctx_lh_cuneus',           'ctx_rh_cuneus',
      'ctx-lh-lateraloccipital', 'ctx-rh-lateraloccipital',
      'ctx-lh-lingual',          'ctx-rh-lingual'],           'middle_occipital_gyrus'),

    (['ctx_lh_caudalanteriorcingulate', 'ctx_rh_caudalanteriorcingulate',
      'ctx_lh_rostralanteriorcingulate','ctx_rh_rostralanteriorcingulate',
      'ctx_lh_posteriorcingulate','ctx_rh_posteriorcingulate',
      'ctx_lh_isthmuscingulate', 'ctx_rh_isthmuscingulate',
      'ctx-lh-caudalanteriorcingulate', 'ctx-rh-caudalanteriorcingulate',
      'ctx-lh-rostralanteriorcingulate','ctx-rh-rostralanteriorcingulate',
      'ctx-lh-posteriorcingulate','ctx-rh-posteriorcingulate',
      'ctx-lh-isthmuscingulate', 'ctx-rh-isthmuscingulate'],  'cingulate_gyrus'),

    (['ctx_lh_insula', 'ctx_rh_insula',
      'ctx-lh-insula', 'ctx-rh-insula'],                      'insula'),

    # Subcortical — lowercase substring matches on sanitised filename
    (['left_hippocampus',   'right_hippocampus',
      'left-hippocampus',   'right-hippocampus'],              'hippocampus'),
    (['left_amygdala',      'right_amygdala',
      'left-amygdala',      'right-amygdala'],                 'amygdala'),
    (['left_thalamus',      'right_thalamus',
      'left-thalamus',      'right-thalamus',
      'left_thalamus_proper','right_thalamus_proper'],         'thalamus'),
    (['hypothalamus'],                                         'hypothalamus'),
    (['left_caudate',       'right_caudate',
      'left-caudate',       'right-caudate'],                  'caudate_nucleus'),
    (['left_putamen',       'right_putamen',
      'left-putamen',       'right-putamen'],                  'putamen'),
    (['left_pallidum',      'right_pallidum',
      'left-pallidum',      'right-pallidum'],                 'globus_pallidus'),
    (['left_cerebellum',    'right_cerebellum',
      'left-cerebellum',    'right-cerebellum'],               'cerebellum'),
    (['brain_stem',         'brain-stem',  'brainstem'],       'brainstem'),
    (['left_ventraldc',     'right_ventraldc',
      'ventraldc'],                                            'midbrain'),
    (['fornix'],                                               'fornix'),
]

def classify(filename):
    """Return contract name for an OBJ filename, or None."""
    fl = filename.lower().replace('.obj', '')
    for patterns, contract in FS_TO_CONTRACT:
        if any(p.lower() in fl for p in patterns):
            return contract
    return None

# ── Clear scene ───────────────────────────────────────────────────────────────
bpy.ops.wm.read_factory_settings(use_empty=True)
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
for m in list(bpy.data.meshes):  bpy.data.meshes.remove(m, do_unlink=True)

# ── Classify all OBJ files ────────────────────────────────────────────────────
contract_files = {}   # contract_name → [filepath, ...]
unclassified   = []

print('\n[Blender/Slicer] Classifying OBJ files...')
for fname in obj_files:
    c = classify(fname)
    if c:
        contract_files.setdefault(c, []).append(os.path.join(OBJ_DIR, fname))
    else:
        unclassified.append(fname)

print(f'  Classified  : {sum(len(v) for v in contract_files.values())} files -> {len(contract_files)} regions')
print(f'  Unclassified: {len(unclassified)} (will be excluded)')
for name, files in sorted(contract_files.items()):
    fnames = [os.path.basename(f) for f in files]
    print(f'  {name:38s} <- {fnames}')

# ── MRI material ──────────────────────────────────────────────────────────────
mat = bpy.data.materials.new("MRI_Brain")
mat.use_nodes = True
nodes = mat.node_tree.nodes; links = mat.node_tree.links
nodes.clear()
bsdf = nodes.new("ShaderNodeBsdfPrincipled")
bsdf.inputs["Base Color"].default_value  = (0.75, 0.72, 0.68, 1.0)
bsdf.inputs["Roughness"].default_value   = 0.70
bsdf.inputs["Metallic"].default_value    = 0.0
for k in ("Subsurface Weight", "Subsurface"):
    if k in bsdf.inputs:
        try: bsdf.inputs[k].default_value = 0.015
        except: pass
out = nodes.new("ShaderNodeOutputMaterial"); out.location = (300,0)
links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

# ── Import, merge, rename, process ───────────────────────────────────────────
print('\n[Blender/Slicer] Importing and processing...')
processed = []

for contract_name, filepaths in sorted(contract_files.items()):
    imported_objs = []
    for fpath in filepaths:
        before = set(o.name for o in bpy.data.objects)
        try:
            bpy.ops.wm.obj_import(filepath=fpath)
        except Exception:
            try:
                bpy.ops.import_scene.obj(filepath=fpath)
            except Exception as e:
                print(f'  SKIP {fpath}: {e}'); continue
        after  = set(o.name for o in bpy.data.objects)
        new_names = after - before
        imported_objs += [bpy.data.objects[n] for n in new_names if bpy.data.objects[n].type == 'MESH']

    if not imported_objs:
        print(f'  SKIP {contract_name}: no meshes imported')
        continue

    # Link all to scene collection
    for obj in imported_objs:
        try: bpy.context.scene.collection.objects.link(obj)
        except: pass

    # Join into one object
    bpy.ops.object.select_all(action='DESELECT')
    for obj in imported_objs:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = imported_objs[0]
    if len(imported_objs) > 1:
        bpy.ops.object.join()

    obj = bpy.context.active_object
    obj.name      = contract_name
    obj.data.name = contract_name

    try:
        bpy.ops.object.make_single_user(object=True, obdata=True)
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

        # Light smooth to remove minor staircase artefacts from the voxel→surface step
        sm = obj.modifiers.new("S", "LAPLACIANSMOOTH")
        sm.iterations = 4
        sm.lambda_factor = 0.5
        bpy.ops.object.modifier_apply(modifier="S")

        bpy.ops.object.mode_set(mode='EDIT')
        bpy.ops.mesh.select_all(action='SELECT')
        bpy.ops.mesh.normals_make_consistent(inside=False)
        bpy.ops.object.mode_set(mode='OBJECT')
    except Exception as e:
        print(f'  WARN {contract_name}: {e}')

    bpy.ops.object.shade_smooth()
    obj.data.materials.clear()
    obj.data.materials.append(mat)

    n_f = len(obj.data.polygons)
    print(f'  OK  {contract_name:38s} {n_f:6d}f')
    processed.append(contract_name)

# ── Summary ───────────────────────────────────────────────────────────────────
total_f = sum(len(o.data.polygons) for o in bpy.data.objects if o.type=='MESH')
print(f'\n[Blender/Slicer] Regions processed : {len(processed)}')
print(f'[Blender/Slicer] Total polygons    : {total_f:,}')

missing = set([
    'precentral_gyrus','postcentral_gyrus','superior_frontal_gyrus',
    'middle_frontal_gyrus','inferior_frontal_gyrus','superior_parietal_lobule',
    'angular_gyrus','precuneus','superior_temporal_gyrus','middle_temporal_gyrus',
    'inferior_temporal_gyrus','fusiform_gyrus','parahippocampal_gyrus',
    'middle_occipital_gyrus','cingulate_gyrus','insula','hippocampus','amygdala',
    'thalamus','caudate_nucleus','putamen','globus_pallidus','cerebellum','brainstem',
]) - set(processed)
if missing:
    print(f'[Blender/Slicer] Missing contract names: {sorted(missing)}')

# ── Export GLB ────────────────────────────────────────────────────────────────
print(f'\n[Blender/Slicer] Exporting GLB...')
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(
    filepath=OUTPUT_GLB,
    export_format="GLB",
    use_selection=True,
    export_materials="EXPORT",
    export_normals=True,
    export_apply=True,
    export_yup=True,
)

if os.path.exists(OUTPUT_GLB):
    mb = round(os.path.getsize(OUTPUT_GLB)/1_048_576, 2)
    print(f'\n[Blender/Slicer] SUCCESS — {mb} MB')
    print(f'Deploy: Copy-Item "{OUTPUT_GLB}" "public\\models\\brain.glb" -Force')
else:
    print('[Blender/Slicer] ERROR: GLB not created')
