# =============================================================================
# blender_prepare_brain.py
# -----------------------------------------------------------------------------
# One-click Blender script to turn the raw Z-Anatomy nervous-system GLB into the
# trimmed brain-only model NeuroAtlas needs.
#
# WHAT IT DOES (in order):
#   1. Builds an explicit KEEP list (gyri + major deep structures). Anything not
#      in the list is deleted -- sulci, spinal cord, peripheral nerves, eye, ear,
#      meninges, ventricles, the "HOW TO ..." helper object, blank "Mesh" objects.
#   2. For each kept structure, JOINS its left (.l) and right (.r) halves into a
#      single object so the user selects e.g. "hippocampus", not two halves.
#   3. RENAMES each kept object to a clean snake_case id (the KEEP map below).
#   4. Applies a DECIMATE modifier (ratio 0.15) to every kept mesh to shrink the
#      file well under the 10 MB budget.
#   5. EXPORTS to public/models/brain.glb with object names preserved.
#
# THE ONE RULE: the snake_case names produced here MUST equal the keys in
# src/data/structures.ts. The KEEP map below is the single source of those names;
# structures.ts was written to match it exactly. Do not rename one side only.
#
# HOW TO RUN: see the numbered steps in the chat message that delivered this file.
# Safe to re-run: it operates on a fresh import each time (it does not rely on
# prior edits), but run it on the ORIGINAL raw GLB, not an already-trimmed one.
# =============================================================================

import bpy
import os

# -----------------------------------------------------------------------------
# CONFIG -- adjust only if your paths differ.
# -----------------------------------------------------------------------------
RAW_GLB    = r"C:\Users\hussa\neuroatlas\public\models\brain_raw.glb"
OUTPUT_GLB = r"C:\Users\hussa\neuroatlas\public\models\brain.glb"
DECIMATE_RATIO = 0.15

# -----------------------------------------------------------------------------
# KEEP MAP: exact Z-Anatomy base object name (WITHOUT the .l/.r suffix) -> the
# clean snake_case id we want in the final GLB and in structures.ts.
#
# Only objects whose base name is a key here survive. Everything else is deleted.
# This is an explicit allow-list on purpose: several real gyri have the word
# "sulcus" inside their own name (e.g. "Paracentral gyrus and sulcus*"), so a
# substring blocklist would wrongly delete structures we want. An allow-list is
# deterministic and safe.
# -----------------------------------------------------------------------------
KEEP = {
    # ---- Frontal lobe (gyri) ----
    "Superior frontal gyrus": "superior_frontal_gyrus",
    "Middle frontal gyrus": "middle_frontal_gyrus",
    "Precentral gyrus": "precentral_gyrus",
    "Opercular part of inferior frontal gyrus": "opercular_part_inferior_frontal_gyrus",
    "Triangular part of inferior frontal gyrus": "triangular_part_inferior_frontal_gyrus",
    "Orbital part of  inferior frontal gyrus": "orbital_part_inferior_frontal_gyrus",  # note: double space in source
    "Orbital gyri": "orbital_gyri",
    "Straight gyrus (Gyrus rectus)": "straight_gyrus",
    "Paracentral gyrus and sulcus*": "paracentral_lobule",

    # ---- Parietal lobe (gyri / lobules) ----
    "Postcentral gyrus": "postcentral_gyrus",
    "Superior parietal lobule": "superior_parietal_lobule",
    "Supramarginal gyrus": "supramarginal_gyrus",
    "Angular gyrus": "angular_gyrus",
    "Precuneus": "precuneus",

    # ---- Temporal lobe (gyri) ----
    "Superior temporal gyrus (Lateral part)": "superior_temporal_gyrus",
    "Middle temporal gyrus": "middle_temporal_gyrus",
    "Inferior temporal gyrus": "inferior_temporal_gyrus",
    "Transverse temporal gyri": "transverse_temporal_gyri",
    "Temporal pole": "temporal_pole",
    "Lateral occipitotemporal gyrus": "fusiform_gyrus",
    "Medial occipitotemporal gyrus (Parahippocampal*)": "parahippocampal_gyrus",

    # ---- Occipital lobe (gyri) ----
    "Cuneus": "cuneus",
    "Lingual gyrus": "lingual_gyrus",
    "Lateral occipital gyrus (Middle occipital gyrus*)": "lateral_occipital_gyrus",
    "Superior occipital gyri": "superior_occipital_gyrus",
    "Occipital pole": "occipital_pole",

    # ---- Limbic / cingulate ----
    "Cingulate gyrus and sulcus (Middle anterior part)": "anterior_cingulate_gyrus",
    "Cingulate gyrus and sulcus (Middle posterior part)": "posterior_cingulate_gyrus",
    "Cingulate gyrus and sulcus (Posterior dorsal part)": "dorsal_posterior_cingulate_gyrus",
    "Cingulate gyrus (Posteroventral part*)": "ventral_posterior_cingulate_gyrus",

    # ---- Insula ----
    "Insula (Subcentral gyrus and ant. and post. sulci*)": "insula",

    # ---- Deep grey matter / basal ganglia / diencephalon ----
    "Thalamus": "thalamus",
    "Hypothalamus": "hypothalamus",
    "Caudate nucleus": "caudate_nucleus",
    "Putamen": "putamen",
    "Globus pallidus": "globus_pallidus",
    "Amygdaloid body": "amygdala",
    "Hippocampus": "hippocampus",
    "Septal nuclei": "septal_nuclei",
    "Habenula": "habenula",
    "Mamillary body": "mamillary_body",

    # ---- White-matter commissures / tracts (major, named) ----
    "Corpus callosum": "corpus_callosum",
    "Fornix": "fornix",
    "Anterior commissure": "anterior_commissure",
    "Septum pellucidum": "septum_pellucidum",
    "Optic chiasm": "optic_chiasm",

    # ---- Brainstem ----
    "Midbrain": "midbrain",
    "Pons": "pons",
    "Medulla oblongata": "medulla_oblongata",
    "Superior colliculus": "superior_colliculus",
    "Inferior colliculus": "inferior_colliculus",

    # ---- Cerebellum (lobules + vermis parts) ----
    "Anterior quadrangular lobule": "anterior_quadrangular_lobule",
    "Posterior quadrangular lobule": "posterior_quadrangular_lobule",
    "Superior semilunar lobule": "superior_semilunar_lobule",
    "Inferior semilunar lobule": "inferior_semilunar_lobule",
    "Biventral lobule": "biventral_lobule",
    "Gracile lobule": "gracile_lobule",
    "Tonsil of cerebellum": "cerebellar_tonsil",
    "Flocculus": "flocculus",
    "Central lobule": "central_lobule",
    "Culmen": "culmen",
    "Declive": "declive",
    "Folium of vermis": "folium_of_vermis",
    "Tuber of vermis": "tuber_of_vermis",
    "Pyramis of vermis": "pyramis_of_vermis",
    "Uvula of vermis": "uvula_of_vermis",
    "Nodule of vermis": "nodule_of_vermis",
    "Lingula of cerebellum": "lingula_of_cerebellum",
}


def base_name(obj_name):
    """Strip a trailing .l / .r side suffix so 'Hippocampus.r' -> 'Hippocampus'."""
    if obj_name.endswith(".l") or obj_name.endswith(".r"):
        return obj_name[:-2]
    return obj_name


def clean_scene_to_brain():
    # ---- Step 0: start from a clean Blender file, then import the raw GLB ----
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete()
    bpy.ops.import_scene.gltf(filepath=RAW_GLB)
    print("[NeuroAtlas] Imported:", RAW_GLB)

    # ---- Step 1: delete everything whose base name is not in KEEP ----
    # We also drop empties/containers (.g groups) -- only real meshes survive.
    deleted = 0
    for obj in list(bpy.data.objects):
        if obj.type != "MESH" or base_name(obj.name) not in KEEP:
            bpy.data.objects.remove(obj, do_unlink=True)
            deleted += 1
    print(f"[NeuroAtlas] Deleted {deleted} non-kept objects.")

    # ---- Step 2: group survivors by their target snake_case id ----
    groups = {}  # snake_case id -> list of objects (its .l and .r halves)
    for obj in bpy.data.objects:
        if obj.type != "MESH":
            continue
        target = KEEP[base_name(obj.name)]
        groups.setdefault(target, []).append(obj)

    # ---- Step 3: join L/R halves, rename to snake_case, decimate ----
    bpy.ops.object.select_all(action="DESELECT")
    final_names = []
    for snake_id, objs in groups.items():
        # Join all halves into the first object.
        bpy.ops.object.select_all(action="DESELECT")
        for o in objs:
            o.select_set(True)
        bpy.context.view_layer.objects.active = objs[0]
        if len(objs) > 1:
            bpy.ops.object.join()
        merged = bpy.context.view_layer.objects.active
        merged.name = snake_id
        if merged.data:
            merged.data.name = snake_id  # also name the mesh-data block

        # Decimate to shrink geometry.
        mod = merged.modifiers.new(name="Decimate", type="DECIMATE")
        mod.ratio = DECIMATE_RATIO
        bpy.context.view_layer.objects.active = merged
        bpy.ops.object.modifier_apply(modifier=mod.name)

        final_names.append(snake_id)

    final_names.sort()
    print(f"[NeuroAtlas] Kept {len(final_names)} structures:")
    for n in final_names:
        print("   ", n)
    return final_names


def export_glb():
    os.makedirs(os.path.dirname(OUTPUT_GLB), exist_ok=True)
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.export_scene.gltf(
        filepath=OUTPUT_GLB,
        export_format="GLB",
        use_selection=True,
        # Keep object names as node names so the mesh-name contract holds.
        export_apply=True,
    )
    size_mb = os.path.getsize(OUTPUT_GLB) / (1024 * 1024)
    print(f"[NeuroAtlas] Exported -> {OUTPUT_GLB}  ({size_mb:.1f} MB)")


# Make sure we're in OBJECT mode before doing ops.
if bpy.context.object and bpy.context.object.mode != "OBJECT":
    bpy.ops.object.mode_set(mode="OBJECT")

clean_scene_to_brain()
export_glb()
print("[NeuroAtlas] DONE. Reload the app to see the trimmed brain.")
