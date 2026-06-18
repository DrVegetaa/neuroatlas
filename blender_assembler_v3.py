"""
blender_assembler_v3.py
Imports symmetric v3 OBJ meshes, applies MRI material + smooth shading,
corrects orientation for Three.js (FreeSurfer RAS → Y-up), exports brain.glb.

Run: blender.exe --background --python blender_assembler_v3.py
"""

import bpy, os, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

OBJ_DIR    = r"C:\Users\hussa\neuroatlas\brain_meshes_v3"
OUTPUT_GLB = r"C:\Users\hussa\neuroatlas\public\models\brain_v3.glb"

print(f'\n[v3 Blender] OBJ dir : {OBJ_DIR}')
print(f'[v3 Blender] Output  : {OUTPUT_GLB}')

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
bsdf.inputs["Base Color"].default_value  = (0.76, 0.73, 0.69, 1.0)  # warm cortical gray
bsdf.inputs["Roughness"].default_value   = 0.72
bsdf.inputs["Metallic"].default_value    = 0.0
for k in ("Subsurface Weight", "Subsurface"):
    if k in bsdf.inputs:
        try: bsdf.inputs[k].default_value = 0.012
        except: pass
out_node = nodes.new("ShaderNodeOutputMaterial"); out_node.location = (300,0)
links.new(bsdf.outputs["BSDF"], out_node.inputs["Surface"])

# ── Import all OBJ files ──────────────────────────────────────────────────────
obj_files = sorted([f for f in os.listdir(OBJ_DIR) if f.endswith('.obj')])
print(f'\n[v3 Blender] Importing {len(obj_files)} OBJ files...')

imported = []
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
    new_obs = [bpy.data.objects[n] for n in (after-before) if bpy.data.objects[n].type=='MESH']
    if not new_obs: continue

    # Link to scene collection
    for o in new_obs:
        try: bpy.context.scene.collection.objects.link(o)
        except: pass

    # Join multiple parts
    bpy.ops.object.select_all(action='DESELECT')
    for o in new_obs: o.select_set(True)
    bpy.context.view_layer.objects.active = new_obs[0]
    if len(new_obs) > 1: bpy.ops.object.join()

    obj = bpy.context.active_object
    obj.name      = contract_name
    obj.data.name = contract_name
    imported.append(contract_name)

print(f'  Imported: {len(imported)} objects')

# ── Per-mesh processing ───────────────────────────────────────────────────────
print('\n[v3 Blender] Smoothing normals and applying material...')
for obj in [o for o in bpy.data.objects if o.type == 'MESH']:
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj

    try:
        bpy.ops.object.make_single_user(object=True, obdata=True)
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

        # Recalculate normals — mirroring reverses winding, ensure they're outward
        bpy.ops.object.mode_set(mode='EDIT')
        bpy.ops.mesh.select_all(action='SELECT')
        bpy.ops.mesh.normals_make_consistent(inside=False)
        bpy.ops.object.mode_set(mode='OBJECT')
    except Exception as e:
        print(f'  WARN {obj.name}: {e}')

    bpy.ops.object.shade_smooth()
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    print(f'  OK  {obj.name:38s} {len(obj.data.polygons):6d}f')

# ── Centre at origin ──────────────────────────────────────────────────────────
import mathutils
meshes = [o for o in bpy.data.objects if o.type == 'MESH']
mn = mathutils.Vector((1e9, 1e9, 1e9))
mx = mathutils.Vector((-1e9,-1e9,-1e9))
for o in meshes:
    for c in o.bound_box:
        w = o.matrix_world @ mathutils.Vector(c)
        mn = mathutils.Vector((min(mn.x,w.x), min(mn.y,w.y), min(mn.z,w.z)))
        mx = mathutils.Vector((max(mx.x,w.x), max(mx.y,w.y), max(mx.z,w.z)))
offset = -((mn+mx)/2)
for o in meshes: o.location += offset
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.transform_apply(location=True, rotation=False, scale=False)
print(f'\n[v3 Blender] Brain centred. Offset applied: {offset}')

# ── Export GLB (export_yup converts FreeSurfer RAS → Three.js Y-up) ──────────
total_f = sum(len(o.data.polygons) for o in meshes)
print(f'[v3 Blender] Total polygons: {total_f:,}')
print(f'[v3 Blender] Exporting: {OUTPUT_GLB}')

bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(
    filepath=OUTPUT_GLB,
    export_format="GLB",
    use_selection=True,
    export_materials="EXPORT",
    export_normals=True,
    export_apply=True,
    export_yup=True,   # FreeSurfer Z(superior)→GLTF Y(up), FreeSurfer Y(anterior)→GLTF-Z
)

if os.path.exists(OUTPUT_GLB):
    mb = round(os.path.getsize(OUTPUT_GLB)/1_048_576, 2)
    print(f'\n[v3 Blender] SUCCESS — {mb} MB')
else:
    print('[v3 Blender] ERROR: GLB not created')
