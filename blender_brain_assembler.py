"""
blender_brain_assembler.py
Run via: blender.exe --background --python blender_brain_assembler.py
"""

import bpy, os, sys, math

PROJECT_ROOT = r"C:\Users\hussa\neuroatlas"
OBJ_DIR      = os.path.join(PROJECT_ROOT, "brain_meshes")
OUTPUT_GLB   = os.path.join(PROJECT_ROOT, "brain_meshes", "brain_new.glb")

# Per-region decimate ratio (lower = fewer polygons)
DECIMATE = {
    "precentral_gyrus": 0.30, "postcentral_gyrus": 0.30,
    "superior_frontal_gyrus": 0.25, "middle_frontal_gyrus": 0.28,
    "inferior_frontal_gyrus": 0.30, "superior_parietal_lobule": 0.28,
    "angular_gyrus": 0.30, "precuneus": 0.30,
    "superior_temporal_gyrus": 0.25, "middle_temporal_gyrus": 0.28,
    "inferior_temporal_gyrus": 0.30, "fusiform_gyrus": 0.30,
    "parahippocampal_gyrus": 0.30, "middle_occipital_gyrus": 0.22,
    "cingulate_gyrus": 0.28, "insula": 0.30,
    "hippocampus": 0.35, "amygdala": 0.40, "thalamus": 0.25,
    "hypothalamus": 0.60, "caudate_nucleus": 0.18, "putamen": 0.25,
    "globus_pallidus": 0.12, "midbrain": 0.08, "pons": 0.10,
    "brainstem": 0.20, "cerebellum": 0.08, "fornix": 0.80,
}

print("\n[Blender Assembler] Starting...")
print(f"  OBJ dir : {OBJ_DIR}")
print(f"  Output  : {OUTPUT_GLB}")

# ── Clear scene ───────────────────────────────────────────────────────────────
for obj in list(bpy.data.objects):
    bpy.data.objects.remove(obj, do_unlink=True)
for mesh in list(bpy.data.meshes):
    bpy.data.meshes.remove(mesh, do_unlink=True)
print("[Blender Assembler] Scene cleared")

# ── Create MRI-like material ──────────────────────────────────────────────────
mat = bpy.data.materials.new(name="BrainTissue")
mat.use_nodes = True
nodes = mat.node_tree.nodes
links = mat.node_tree.links
nodes.clear()

bsdf = nodes.new("ShaderNodeBsdfPrincipled")
bsdf.location = (0, 0)
# Warm cortical gray — T1 MRI gray matter signal
bsdf.inputs["Base Color"].default_value    = (0.73, 0.70, 0.66, 1.0)
bsdf.inputs["Roughness"].default_value     = 0.72
bsdf.inputs["Metallic"].default_value      = 0.0
# Subtle subsurface for tissue feel (Blender 4+ key may differ)
for key in ("Subsurface Weight", "Subsurface", "Subsurface IOR"):
    if key in bsdf.inputs:
        try: bsdf.inputs[key].default_value = 0.02
        except: pass

out = nodes.new("ShaderNodeOutputMaterial")
out.location = (300, 0)
links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
print("[Blender Assembler] Material created")

# ── Import OBJ files ──────────────────────────────────────────────────────────
obj_files = sorted([f for f in os.listdir(OBJ_DIR) if f.endswith(".obj")])
print(f"\n[Blender Assembler] Importing {len(obj_files)} OBJ files...")

imported = []
for filename in obj_files:
    contract_name = filename.replace(".obj", "")
    filepath = os.path.join(OBJ_DIR, filename)

    # Deselect all before import so we can identify what was just imported
    bpy.ops.object.select_all(action="DESELECT")
    before = set(o.name for o in bpy.data.objects)

    # Blender 4+ API
    try:
        bpy.ops.wm.obj_import(filepath=filepath)
    except Exception:
        try:
            bpy.ops.import_scene.obj(filepath=filepath)
        except Exception as e:
            print(f"  SKIP {filename}: {e}"); continue

    after  = set(o.name for o in bpy.data.objects)
    new_objs = [bpy.data.objects[n] for n in (after - before) if bpy.data.objects[n].type == "MESH"]
    if not new_objs:
        print(f"  SKIP {filename}: no mesh objects imported"); continue

    # Join multiple parts into one
    bpy.ops.object.select_all(action="DESELECT")
    for o in new_objs: o.select_set(True)
    bpy.context.view_layer.objects.active = new_objs[0]
    if len(new_objs) > 1:
        bpy.ops.object.join()

    obj = bpy.context.active_object
    obj.name      = contract_name
    obj.data.name = contract_name

    # Assign material
    obj.data.materials.clear()
    obj.data.materials.append(mat)

    # Decimate
    ratio = DECIMATE.get(contract_name, 0.25)
    mod = obj.modifiers.new("Dec", "DECIMATE")
    mod.ratio = ratio
    bpy.ops.object.modifier_apply(modifier="Dec")

    # Clean normals
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode="OBJECT")

    n_v = len(obj.data.vertices)
    n_f = len(obj.data.polygons)
    print(f"  OK  {contract_name:38s} {n_v:6d}v  {n_f:6d}f  (ratio {ratio})")
    imported.append(contract_name)

# ── Centre at origin ──────────────────────────────────────────────────────────
all_meshes = [o for o in bpy.data.objects if o.type == "MESH"]
if all_meshes:
    import mathutils
    mn = mathutils.Vector((1e9, 1e9, 1e9))
    mx = mathutils.Vector((-1e9, -1e9, -1e9))
    for o in all_meshes:
        for corner in o.bound_box:
            wc = o.matrix_world @ mathutils.Vector(corner)
            mn = mathutils.Vector((min(mn.x, wc.x), min(mn.y, wc.y), min(mn.z, wc.z)))
            mx = mathutils.Vector((max(mx.x, wc.x), max(mx.y, wc.y), max(mx.z, wc.z)))
    offset = -((mn + mx) / 2)
    for o in all_meshes:
        o.location += offset
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    print(f"\n[Blender Assembler] Brain centred at origin (offset {offset})")

# ── Export GLB ────────────────────────────────────────────────────────────────
bpy.ops.object.select_all(action="SELECT")
print(f"\n[Blender Assembler] Exporting GLB...")

bpy.ops.export_scene.gltf(
    filepath=OUTPUT_GLB,
    export_format="GLB",
    use_selection=True,
    export_materials="EXPORT",
    export_normals=True,
    export_apply=True,
    export_yup=True,
)

total_v = sum(len(o.data.vertices) for o in all_meshes)
total_f = sum(len(o.data.polygons)  for o in all_meshes)
size_mb = round(os.path.getsize(OUTPUT_GLB) / 1_048_576, 1) if os.path.exists(OUTPUT_GLB) else 0

print(f"\n{'='*55}")
print(f"BLENDER ASSEMBLY COMPLETE")
print(f"  Regions   : {len(imported)}")
print(f"  Vertices  : {total_v:,}")
print(f"  Triangles : {total_f:,}")
print(f"  File size : {size_mb} MB")
print(f"  Output    : {OUTPUT_GLB}")
print(f"{'='*55}")
