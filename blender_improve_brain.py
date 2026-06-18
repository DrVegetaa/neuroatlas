"""
blender_improve_brain.py — v2
Loads original brain.glb, subdivides + smooths, applies MRI material, re-exports.
Run: blender.exe --background --python blender_improve_brain.py
"""

import bpy, os, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

PROJECT = r"C:\Users\hussa\neuroatlas"
INPUT   = os.path.join(PROJECT, "public", "models", "brain.glb")
OUTPUT  = os.path.join(PROJECT, "public", "models", "brain_improved.glb")

SELECTABLE = {
    'precentral_gyrus','postcentral_gyrus','superior_frontal_gyrus','middle_frontal_gyrus',
    'inferior_frontal_gyrus','superior_parietal_lobule','angular_gyrus','precuneus',
    'superior_temporal_gyrus','middle_temporal_gyrus','inferior_temporal_gyrus',
    'fusiform_gyrus','parahippocampal_gyrus','middle_occipital_gyrus','cingulate_gyrus',
    'insula','hippocampus','amygdala','thalamus','hypothalamus','caudate_nucleus',
    'putamen','globus_pallidus','midbrain','pons','brainstem','cerebellum','fornix','red_nucleus',
}

print("\n[v2] Clearing scene...")
bpy.ops.wm.read_factory_settings(use_empty=True)

print(f"[v2] Importing: {INPUT}")
bpy.ops.import_scene.gltf(filepath=INPUT)

# Move ALL objects into the scene's master collection so they are in the ViewLayer
scene_col = bpy.context.scene.collection
for obj in bpy.data.objects:
    if obj.name not in [c.name for c in scene_col.objects]:
        scene_col.objects.link(obj)

mesh_objects = [o for o in bpy.data.objects if o.type == 'MESH']
print(f"[v2] Mesh objects: {len(mesh_objects)}")

# ── Material ──────────────────────────────────────────────────────────────────
mat = bpy.data.materials.new("MRI_Brain")
mat.use_nodes = True
nodes = mat.node_tree.nodes
links = mat.node_tree.links
nodes.clear()
bsdf = nodes.new("ShaderNodeBsdfPrincipled")
bsdf.inputs["Base Color"].default_value = (0.75, 0.72, 0.68, 1.0)
bsdf.inputs["Roughness"].default_value  = 0.70
bsdf.inputs["Metallic"].default_value   = 0.0
for k in ("Subsurface Weight", "Subsurface"):
    if k in bsdf.inputs:
        try: bsdf.inputs[k].default_value = 0.015
        except: pass
out = nodes.new("ShaderNodeOutputMaterial"); out.location = (300, 0)
links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

# ── Per-mesh processing ───────────────────────────────────────────────────────
print("[v2] Processing meshes...")
total_before = 0
total_after  = 0

for obj in mesh_objects:
    # Make sure object is in ViewLayer
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj

    n_before = len(obj.data.polygons)
    total_before += n_before
    name = obj.name

    try:
        # Apply all transforms (location, rotation, negative scale)
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

        # Choose subdivision based on face count
        if name in SELECTABLE:
            levels = 3 if n_before < 80 else (2 if n_before < 400 else 1)
        else:
            levels = 1 if n_before < 150 else 0

        if levels > 0:
            mod = obj.modifiers.new("S", "SUBSURF")
            mod.subdivision_type = 'CATMULL_CLARK'
            mod.levels = levels
            mod.render_levels = levels
            bpy.ops.object.modifier_apply(modifier="S")

        # Light laplacian smooth
        sm = obj.modifiers.new("L", "LAPLACIANSMOOTH")
        sm.iterations = 2
        sm.lambda_factor = 0.4
        bpy.ops.object.modifier_apply(modifier="L")

        # Recalculate normals
        bpy.ops.object.mode_set(mode='EDIT')
        bpy.ops.mesh.select_all(action='SELECT')
        bpy.ops.mesh.normals_make_consistent(inside=False)
        bpy.ops.object.mode_set(mode='OBJECT')

        # Smooth shading
        bpy.ops.object.shade_smooth()

        n_after = len(obj.data.polygons)
        tag = " <SEL>" if name in SELECTABLE else ""
        print(f"  {name[:50]:50s} {n_before:4d} -> {n_after:5d}f{tag}")

    except Exception as e:
        print(f"  SKIP {name}: {e}")
        n_after = n_before

    # Material
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    total_after += len(obj.data.polygons)

print(f"\n[v2] Polygons: {total_before:,} -> {total_after:,}")

# ── Export ────────────────────────────────────────────────────────────────────
print(f"[v2] Exporting to: {OUTPUT}")
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(
    filepath=OUTPUT,
    export_format="GLB",
    use_selection=True,
    export_materials="EXPORT",
    export_normals=True,
    export_apply=True,
    export_yup=True,
)

if os.path.exists(OUTPUT):
    mb = round(os.path.getsize(OUTPUT) / 1_048_576, 2)
    print(f"[v2] SUCCESS — {OUTPUT} ({mb} MB)")
else:
    print("[v2] ERROR: file not created")
