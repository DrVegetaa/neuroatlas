"""
blender_assembler_v4.py — two fixes over v3:
  1. Y-axis flip → frontal lobe faces the viewer (not occipital)
  2. Solidify modifier on cortical patches → thick walls, no see-through holes

Run: blender.exe --background --python blender_assembler_v4.py
"""

import bpy, os, sys, io, math
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

OBJ_DIR    = r"C:\Users\hussa\neuroatlas\brain_meshes_v3"
OUTPUT_GLB = r"C:\Users\hussa\neuroatlas\public\models\brain_v4.glb"

# Cortical regions = thin surface patches → need Solidify to close edges
# Subcortical = marching-cubes closed meshes → already solid, no Solidify needed
CORTICAL = {
    'precentral_gyrus', 'postcentral_gyrus', 'superior_frontal_gyrus',
    'middle_frontal_gyrus', 'inferior_frontal_gyrus', 'superior_parietal_lobule',
    'angular_gyrus', 'precuneus', 'superior_temporal_gyrus', 'middle_temporal_gyrus',
    'inferior_temporal_gyrus', 'fusiform_gyrus', 'parahippocampal_gyrus',
    'middle_occipital_gyrus', 'cingulate_gyrus', 'insula',
}

SOLIDIFY_THICKNESS = 4.0   # 4 mm — realistic cortical thickness in FreeSurfer mm space

print(f'\n[v4 Blender] OBJ dir : {OBJ_DIR}')
print(f'[v4 Blender] Output  : {OUTPUT_GLB}')

# ── Clear scene ───────────────────────────────────────────────────────────────
bpy.ops.wm.read_factory_settings(use_empty=True)
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
for m in list(bpy.data.meshes):  bpy.data.meshes.remove(m, do_unlink=True)

# ── MRI material ──────────────────────────────────────────────────────────────
mat = bpy.data.materials.new("MRI_Brain")
mat.use_nodes = True
nodes = mat.node_tree.nodes; links = mat.node_tree.links
nodes.clear()
bsdf = nodes.new("ShaderNodeBsdfPrincipled")
bsdf.inputs["Base Color"].default_value  = (0.76, 0.73, 0.69, 1.0)
bsdf.inputs["Roughness"].default_value   = 0.72
bsdf.inputs["Metallic"].default_value    = 0.0
for k in ("Subsurface Weight", "Subsurface"):
    if k in bsdf.inputs:
        try: bsdf.inputs[k].default_value = 0.012
        except: pass
out_node = nodes.new("ShaderNodeOutputMaterial"); out_node.location = (300, 0)
links.new(bsdf.outputs["BSDF"], out_node.inputs["Surface"])

# ── Import OBJ files ──────────────────────────────────────────────────────────
obj_files = sorted([f for f in os.listdir(OBJ_DIR) if f.endswith('.obj')])
print(f'\n[v4 Blender] Importing {len(obj_files)} OBJ files...')

imported_names = []
for fname in obj_files:
    contract_name = fname.replace('.obj', '')
    fpath = os.path.join(OBJ_DIR, fname)
    before = set(o.name for o in bpy.data.objects)
    try:
        bpy.ops.wm.obj_import(filepath=fpath)
    except Exception:
        try:   bpy.ops.import_scene.obj(filepath=fpath)
        except Exception as e: print(f'  SKIP {fname}: {e}'); continue

    after   = set(o.name for o in bpy.data.objects)
    new_obs = [bpy.data.objects[n] for n in (after - before)
               if bpy.data.objects[n].type == 'MESH']
    if not new_obs: continue

    for o in new_obs:
        try: bpy.context.scene.collection.objects.link(o)
        except: pass

    bpy.ops.object.select_all(action='DESELECT')
    for o in new_obs: o.select_set(True)
    bpy.context.view_layer.objects.active = new_obs[0]
    if len(new_obs) > 1: bpy.ops.object.join()

    obj = bpy.context.active_object
    obj.name      = contract_name
    obj.data.name = contract_name
    imported_names.append(contract_name)

print(f'  Imported: {len(imported_names)} objects')

# ── Process each mesh ─────────────────────────────────────────────────────────
print('\n[v4 Blender] Processing (flip → solidify → smooth → material)...')

all_meshes = [o for o in bpy.data.objects if o.type == 'MESH']

for obj in all_meshes:
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    name = obj.name

    try:
        bpy.ops.object.make_single_user(object=True, obdata=True)
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

        # ── FIX 1: Flip Y axis so frontal lobe faces the camera ──────────────
        # FreeSurfer Y = anterior (+) / posterior (-)
        # After GLTF Y-up export: GLTF_Z = -Blender_Y = -FS_Y
        # Without flip: frontal (FS_Y=+50) → GLTF_Z=-50 → camera at +Z sees
        #               occipital first (it's at +Z, closer to camera).
        # With Y-flip:  frontal → Blender_Y=-50 → GLTF_Z=+50 → frontal IS
        #               the closest face to a camera at positive Z. ✓
        obj.scale[1] = -1.0
        bpy.ops.object.transform_apply(scale=True)

        # Recalculate normals — Y-flip inverts face winding
        bpy.ops.object.mode_set(mode='EDIT')
        bpy.ops.mesh.select_all(action='SELECT')
        bpy.ops.mesh.normals_make_consistent(inside=False)
        bpy.ops.object.mode_set(mode='OBJECT')

        # ── FIX 2: Solidify cortical patches → thick walls, no holes ─────────
        if name in CORTICAL:
            mod = obj.modifiers.new("Solidify", "SOLIDIFY")
            mod.thickness          = SOLIDIFY_THICKNESS   # 4 mm
            mod.offset             = -1.0                 # extrude inward
            mod.use_even_offset    = True
            mod.use_quality_normals= True
            bpy.ops.object.modifier_apply(modifier="Solidify")

            # Merge vertices that snapped together at thin edges
            bpy.ops.object.mode_set(mode='EDIT')
            bpy.ops.mesh.select_all(action='SELECT')
            bpy.ops.mesh.remove_doubles(threshold=0.01)
            bpy.ops.mesh.normals_make_consistent(inside=False)
            bpy.ops.object.mode_set(mode='OBJECT')

    except Exception as e:
        print(f'  WARN {name}: {e}')

    bpy.ops.object.shade_smooth()
    obj.data.materials.clear()
    obj.data.materials.append(mat)

    n_f   = len(obj.data.polygons)
    solid = " [solidified]" if name in CORTICAL else " [closed]"
    print(f'  OK  {name:38s} {n_f:6d}f{solid}')

# ── Centre at origin ──────────────────────────────────────────────────────────
import mathutils
mn = mathutils.Vector(( 1e9,  1e9,  1e9))
mx = mathutils.Vector((-1e9, -1e9, -1e9))
for o in all_meshes:
    for c in o.bound_box:
        w = o.matrix_world @ mathutils.Vector(c)
        mn = mathutils.Vector((min(mn.x,w.x), min(mn.y,w.y), min(mn.z,w.z)))
        mx = mathutils.Vector((max(mx.x,w.x), max(mx.y,w.y), max(mx.z,w.z)))
offset = -((mn + mx) / 2)
for o in all_meshes: o.location += offset
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.transform_apply(location=True, rotation=False, scale=False)
print(f'\n[v4 Blender] Brain centred (offset {offset.x:.1f}, {offset.y:.1f}, {offset.z:.1f})')

# ── Export GLB ────────────────────────────────────────────────────────────────
total_f = sum(len(o.data.polygons) for o in all_meshes)
print(f'[v4 Blender] Total polygons: {total_f:,}')
print(f'[v4 Blender] Exporting: {OUTPUT_GLB}')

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
    mb = round(os.path.getsize(OUTPUT_GLB) / 1_048_576, 2)
    print(f'\n[v4 Blender] SUCCESS — {mb} MB')
else:
    print('[v4 Blender] ERROR: GLB not created')
