"""
Processes the Z-Anatomy Startup.blend:
- Keeps only brain structures matched by KEEP_MAP
- Joins L/R halves, renames to snake_case ids
- Decimates to DECIMATE_RATIO
- Exports brain.glb
"""

import bpy
import os
import mathutils
import bmesh as _bmesh

BLEND_FILE    = r"C:\Users\hussa\neuroatlas\public\models\Models-of-human-anatomy-master\Z-Anatomy-extracted\Z-Anatomy\Startup.blend"
OUTPUT_GLB    = r"C:\Users\hussa\neuroatlas\public\models\brain.glb"
DECIMATE_RATIO = 0.12

# (substrings_all_must_match, target_snake_case_id)
KEEP_MAP = [
    # ── Lobes (joined surfaces) ──────────────────────────────────────────
    (["frontal lobe"],              "frontal_lobe"),
    (["parietal lobe"],             "parietal_lobe"),
    (["temporal lobe"],             "temporal_lobe"),
    (["occipital lobe"],            "occipital_lobe"),
    (["insular lobe"],              "insula"),
    (["cingulate gyrus"],           "cingulate_gyrus"),
    # ── Frontal gyri ──────────────────────────────────────────────────────
    (["precentral gyrus"],          "precentral_gyrus"),
    (["superior frontal gyrus"],    "superior_frontal_gyrus"),
    (["middle frontal gyrus"],      "middle_frontal_gyrus"),
    (["inferior frontal gyrus"],    "inferior_frontal_gyrus"),
    (["orbitofrontal"],             "orbitofrontal_cortex"),
    (["supplementary motor"],       "supplementary_motor_area"),
    (["paracentral lobule"],        "paracentral_lobule"),
    # ── Parietal gyri ─────────────────────────────────────────────────────
    (["postcentral gyrus"],         "postcentral_gyrus"),
    (["superior parietal lobule"],  "superior_parietal_lobule"),
    (["inferior parietal lobule"],  "inferior_parietal_lobule"),
    (["supramarginal gyrus"],       "supramarginal_gyrus"),
    (["angular gyrus"],             "angular_gyrus"),
    (["precuneus"],                 "precuneus"),
    # ── Temporal gyri ─────────────────────────────────────────────────────
    (["superior temporal gyrus"],   "superior_temporal_gyrus"),
    (["middle temporal gyrus"],     "middle_temporal_gyrus"),
    (["inferior temporal gyrus"],   "inferior_temporal_gyrus"),
    (["fusiform gyrus"],            "fusiform_gyrus"),
    (["parahippocampal gyrus"],     "parahippocampal_gyrus"),
    (["transverse temporal"],       "transverse_temporal_gyrus"),
    # ── Occipital gyri ────────────────────────────────────────────────────
    (["lingual gyrus"],             "lingual_gyrus"),
    (["cuneus"],                    "cuneus"),
    (["calcarine"],                 "calcarine_cortex"),
    (["lateral occipital"],         "lateral_occipital_cortex"),
    # ── Cerebellum & brainstem ────────────────────────────────────────────
    (["cerebellum"],                "cerebellum"),
    (["midbrain"],                  "midbrain"),
    (["pons"],                      "pons"),
    (["medulla oblongata"],         "medulla_oblongata"),
    # ── Deep / subcortical structures ─────────────────────────────────────
    (["hypothalamus"],              "hypothalamus"),
    (["thalamus"],                  "thalamus"),
    (["hippocampus"],               "hippocampus"),
    (["amygdala"],                  "amygdala"),
    (["caudate nucleus"],           "caudate_nucleus"),
    (["putamen"],                   "putamen"),
    (["globus pallidus"],           "globus_pallidus"),
    (["nucleus accumbens"],         "nucleus_accumbens"),
    (["corpus callosum"],           "corpus_callosum"),
    (["fornix"],                    "fornix"),
    (["substantia nigra"],          "substantia_nigra"),
    (["red nucleus"],               "red_nucleus"),
    (["subthalamic nucleus"],       "subthalamic_nucleus"),
]

# Filler objects are accepted by COLLECTION membership, not by object-name keywords.
# Filtering on the object name pulled in body parts that share anatomical words
# ("capsule" → joint capsule, "fissure" → lung fissure, "cortex" → bone cortex).
# Collection membership has no such false positives.
def nl(name): return name.lower()

# Every brain object in Z-Anatomy is directly assigned to the "Brain" collection.
# Blood vessels, nerves, and body parts are NOT in "Brain" even if nearby.
# This is the most reliable filter possible — no keyword guessing.

def is_brain_surface(obj):
    """True if the object is directly a member of the Z-Anatomy 'Brain' collection."""
    return any(c.name == "Brain" for c in obj.users_collection)

def match_selectable(name):
    """Returns snake_case id if this mesh should be a selectable structure, else None."""
    n = nl(name)
    for substrings, target_id in KEEP_MAP:
        if all(s in n for s in substrings):
            return target_id
    return None

def mirror_filler_obj(src_obj, new_name):
    """
    Create an X-mirrored duplicate of src_obj.
    Steps:
      1. Duplicate with independent mesh data
      2. Bake world transform into vertex positions using src_obj.matrix_local
         (= world matrix after parent clearing; matrix_world on a dup is
          lazily evaluated so it may still be identity right after obj.copy())
      3. Negate X on every vertex → reflects across the sagittal (X=0) plane
      4. Flip face winding via bmesh so normals point outward again
    The result has identity transform and geometry already at its correct
    mirrored world position — the GLTF exporter picks this up directly.
    """
    dup = src_obj.copy()
    dup.data = src_obj.data.copy()
    bpy.context.scene.collection.objects.link(dup)
    dup.name = new_name

    # Use src_obj.matrix_local (guaranteed up-to-date; equals world matrix
    # after the parent-clearing step that ran at script start)
    mat = src_obj.matrix_local.copy()
    for v in dup.data.vertices:
        v.co = mat @ v.co
    dup.matrix_local = mathutils.Matrix.Identity(4)

    # Mirror X across the sagittal plane
    for v in dup.data.vertices:
        v.co.x = -v.co.x

    # Flip face normals (X-flip reverses winding order)
    bm = _bmesh.new()
    bm.from_mesh(dup.data)
    for face in bm.faces:
        face.normal_flip()
    bm.to_mesh(dup.data)
    bm.free()
    dup.data.update()

    return dup

# ── Load ──────────────────────────────────────────────────────────────────────
bpy.ops.wm.open_mainfile(filepath=BLEND_FILE)
print(f"Loaded. Total objects: {len(bpy.data.objects)}")

# Clear all object-parent relationships while preserving world transforms.
# Z-Anatomy uses parenting internally; deleting non-brain parents without
# applying transforms causes child objects to snap to the origin.
cleared = 0
for obj in bpy.data.objects:
    if obj.parent is not None:
        mw = obj.matrix_world.copy()
        obj.parent = None
        obj.matrix_world = mw
        cleared += 1
if cleared:
    print(f"Cleared {cleared} parent relationships (world transforms preserved)")

# ── Print top-level collection hierarchy so we can see how Z-Anatomy groups things ──
print("\nTop-level collections (name — direct objects / child collections):")
scene_root = bpy.context.scene.collection
for child in scene_root.children:
    print(f"  {child.name} — {len(child.objects)} objs, {len(child.children)} subcollections")
    for sub in child.children:
        print(f"      └─ {sub.name} — {len(sub.objects)} objs, {len(sub.children)} subcollections")

# ── Classify every mesh ───────────────────────────────────────────────────────
groups  = {}   # target_id -> [obj, ...]  (selectable structures)
fillers = []   # [obj, ...]               (brain surface fill — not interactive)

for obj in list(bpy.data.objects):
    if obj.type != "MESH":
        continue
    tid = match_selectable(obj.name)
    if tid:
        groups.setdefault(tid, []).append(obj)
    elif is_brain_surface(obj):
        fillers.append(obj)
    # else: body part — will be deleted

print(f"\nSelectable groups: {len(groups)}")
print(f"Filler meshes:     {len(fillers)}")

# Drop groups whose every part is zero-polygon (.j objects don't evaluate in bg)
for tid in list(groups.keys()):
    live = [o for o in groups[tid] if len(o.data.polygons) > 0]
    if live:
        groups[tid] = live
    else:
        print(f"  WARN: {tid} all-zero geometry — dropping")
        del groups[tid]

# Drop zero-polygon fillers too
fillers = [o for o in fillers if len(o.data.polygons) > 0]
print(f"Fillers with geometry: {len(fillers)}")

if not groups and not fillers:
    raise SystemExit("Nothing matched, aborting.")

# ── Delete everything else ────────────────────────────────────────────────────
keep_names = (
    {o.name for objs in groups.values() for o in objs} |
    {o.name for o in fillers}
)
removed = 0
for obj in list(bpy.data.objects):
    if obj.name not in keep_names:
        bpy.data.objects.remove(obj, do_unlink=True)
        removed += 1
print(f"Removed {removed} non-brain objects. Remaining: {len(bpy.data.objects)}")

# ── Ensure all objects are in scene collection ────────────────────────────────
scene = bpy.context.scene
for obj in bpy.data.objects:
    if obj.name not in scene.collection.objects:
        scene.collection.objects.link(obj)

# ── Join L/R halves and rename selectable structures ─────────────────────────
for tid, objs in groups.items():
    live = [o for o in objs if o.name in bpy.data.objects]
    if not live:
        continue
    if len(live) == 1:
        live[0].name = tid
    else:
        bpy.ops.object.select_all(action="DESELECT")
        for o in live:
            o.select_set(True)
        bpy.context.view_layer.objects.active = live[0]
        bpy.ops.object.join()
        live[0].name = tid
        print(f"  Joined {len(live)} parts → {tid}")

print(f"\nSelectable after join: {sorted(o.name for o in bpy.data.objects if o.type=='MESH' and o.name in groups)}")

# ── Remove stray leftovers: old-named parts that failed to join ───────────────
# Keep: snake_case selectable ids + original filler names
valid_ids    = set(groups.keys())
filler_names = {o.name for o in fillers if o.name in bpy.data.objects}
for obj in list(bpy.data.objects):
    if obj.type == "MESH" and obj.name not in valid_ids and obj.name not in filler_names:
        bpy.data.objects.remove(obj, do_unlink=True)
print(f"After cleanup — selectable: {len([o for o in bpy.data.objects if o.name in valid_ids])}, fillers: {len([o for o in bpy.data.objects if o.name in filler_names])}")

# ── Enforce bilateral symmetry ─────────────────────────────────────────────────
# Z-Anatomy's filler meshes are not perfectly symmetric: some sulci exist only on
# the left, some .r versions have different polygon counts than their .l counterpart,
# producing visible holes on one side. Strategy:
#   1. Delete every .r filler whose .l counterpart exists (replace with our mirror)
#   2. Mirror every .l filler → guaranteed .r with identical surface coverage
#   3. Mirror any .r-only filler → .l  (rare, but handles edge cases)
# This gives a perfectly symmetric brain surface without another Blender modelling pass.

# Step 1 — remove .r fillers that have a .l counterpart
replaced = 0
for name in list(filler_names):
    if not name.endswith(".r"):
        continue
    if (name[:-2] + ".l") in filler_names:
        obj = bpy.data.objects.get(name)
        if obj:
            bpy.data.objects.remove(obj, do_unlink=True)
            filler_names.discard(name)
            replaced += 1
print(f"Symmetry: removed {replaced} .r fillers (will be replaced by mirrored .l)")

# Step 2 — mirror every .l filler to create .r
mirrored_r = 0
for name in list(filler_names):
    if not name.endswith(".l"):
        continue
    src = bpy.data.objects.get(name)
    if not src or len(src.data.polygons) == 0:
        continue
    r_name = name[:-2] + ".r"
    mirror_filler_obj(src, r_name)
    filler_names.add(r_name)
    mirrored_r += 1

# Step 3 — mirror any .r-only filler to create its .l counterpart
mirrored_l = 0
for name in list(filler_names):
    if not name.endswith(".r"):
        continue
    l_name = name[:-2] + ".l"
    if l_name in filler_names:
        continue
    src = bpy.data.objects.get(name)
    if not src or len(src.data.polygons) == 0:
        continue
    mirror_filler_obj(src, l_name)
    filler_names.add(l_name)
    mirrored_l += 1

print(f"Symmetry: created {mirrored_r} .r mirrors + {mirrored_l} .l mirrors → {len(filler_names)} total fillers")

# ── Bounding-box filter: drop fillers outside the brain's spatial extent ─────
# Compute Z range from selectable (joined) structures — Blender Z maps to Y in GLB.
brain_zs = []
for obj in bpy.data.objects:
    if obj.type == "MESH" and obj.name in valid_ids:
        for corner in obj.bound_box:
            world_corner = obj.matrix_world @ mathutils.Vector(corner)
            brain_zs.append(world_corner.z)

if brain_zs:
    b_z_min = min(brain_zs)
    b_z_max = max(brain_zs)
    margin   = (b_z_max - b_z_min) * 0.35   # 35% padding outside brain extent
    lo, hi   = b_z_min - margin, b_z_max + margin
    print(f"\nBrain Z range: {b_z_min:.0f} → {b_z_max:.0f}  filter window: {lo:.0f} → {hi:.0f}")
    removed_oob = []
    for obj in list(bpy.data.objects):
        if obj.name not in filler_names:
            continue
        bb_corners = [obj.matrix_world @ mathutils.Vector(c) for c in obj.bound_box]
        z_vals = [c.z for c in bb_corners]
        obj_min_z = min(z_vals)
        obj_max_z = max(z_vals)
        cz = (obj_min_z + obj_max_z) / 2
        if cz < lo or cz > hi or obj_min_z < b_z_min - margin:
            print(f"  OOB filler (cz={cz:.2f}, min_z={obj_min_z:.2f}): {obj.name}")
            removed_oob.append(obj)
    for obj in removed_oob:
        filler_names.discard(obj.name)
        bpy.data.objects.remove(obj, do_unlink=True)
    print(f"Fillers after bounds filter: {len([o for o in bpy.data.objects if o.name in filler_names])}")

FILLER_DECIMATE = 0.05   # fillers need less detail — 5% of original

def realize_and_triangulate(obj):
    """Convert to real mesh geometry and triangulate. Returns True if has faces."""
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    try:
        bpy.ops.object.convert(target="MESH")
    except Exception:
        pass
    if obj.data and obj.data.users > 1:
        obj.data = obj.data.copy()
    if obj.type == "MESH" and obj.data.polygons:
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.mesh.quads_convert_to_tris()
        bpy.ops.object.mode_set(mode="OBJECT")
        return True
    return False

def apply_decimate(obj, ratio):
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    mod = obj.modifiers.new("Decimate", "DECIMATE")
    mod.ratio = ratio
    try:
        bpy.ops.object.modifier_apply(modifier=mod.name)
        return True
    except RuntimeError as e:
        print(f"  WARN decimate {obj.name}: {e}")
        try: obj.modifiers.remove(mod)
        except: pass
        return False

# ── Realize + triangulate + decimate all meshes ───────────────────────────────
print("\nProcessing selectable structures...")
to_delete = []
for obj in [o for o in bpy.data.objects if o.type == "MESH" and o.name in valid_ids]:
    if realize_and_triangulate(obj) and obj.data.polygons:
        apply_decimate(obj, DECIMATE_RATIO)
        print(f"  ✓ {obj.name} ({len(obj.data.polygons)} tris)")
    else:
        print(f"  ✗ {obj.name} — no geometry, removing")
        to_delete.append(obj)
for obj in to_delete:
    bpy.data.objects.remove(obj, do_unlink=True)

print(f"\nProcessing {len([o for o in bpy.data.objects if o.name in filler_names])} filler meshes...")
to_delete = []
for obj in [o for o in bpy.data.objects if o.name in filler_names]:
    if realize_and_triangulate(obj) and obj.data.polygons:
        apply_decimate(obj, FILLER_DECIMATE)
    else:
        to_delete.append(obj)
for obj in to_delete:
    bpy.data.objects.remove(obj, do_unlink=True)
print(f"  Filler meshes kept: {len([o for o in bpy.data.objects if o.name in filler_names])}")

# ── Force all remaining objects into the active view layer before export ──────
vl = bpy.context.view_layer
for obj in bpy.data.objects:
    if obj.name not in vl.objects:
        bpy.context.scene.collection.objects.link(obj)

# ── Export GLB (use_selection=False to catch view-layer-excluded objects) ─────
bpy.ops.export_scene.gltf(
    filepath=OUTPUT_GLB,
    export_format="GLB",
    use_selection=False,
    export_apply=True,
    export_materials="NONE",
)
size_mb = os.path.getsize(OUTPUT_GLB) / (1024 * 1024)
print(f"\nExported: {OUTPUT_GLB}  ({size_mb:.1f} MB)")
print("\nFinal structure ids exported:")
for obj in bpy.data.objects:
    if obj.type == "MESH":
        print(f"  {obj.name}")
