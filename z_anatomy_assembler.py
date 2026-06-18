"""
z_anatomy_assembler.py  (v4 — complete, anatomically correct mappings)
=======================================================================
Fixed:
  • cerebellum: added all 10 missing lobules (biventral, gracile, superior/
    inferior semilunar, flocculus + peduncle, culmen, declive, central lobule,
    wing of central lobule)
  • inferior_frontal_gyrus: added orbital gyri + straight gyrus
  • cingulate_gyrus: added marginal cingulate sulcus
  • middle_temporal_gyrus: added temporal pole
  • midbrain: added superior + inferior colliculi
  • medulla_oblongata: added pyramids of medulla
  • lateral_occipital_cortex: added inferior occipital gyrus

Run: blender.exe --background --python z_anatomy_assembler.py
"""

import bpy, bmesh, sys, io, mathutils, os
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

BLEND  = r"C:\Users\hussa\neuroatlas\z_anatomy_download\extracted\Z-Anatomy\Startup.blend"
OUTPUT = r"C:\Users\hussa\neuroatlas\public\models\brain_zanatomy.glb"

CONTRACT_MAP = {
    # ── Frontal cortex ────────────────────────────────────────────────────────
    'precentral_gyrus':        ['Precentral gyrus.l', 'Precentral gyrus.r'],
    'superior_frontal_gyrus':  [
        'Superior frontal gyrus.l', 'Superior frontal gyrus.r',
        'Transverse frontopolar gyrus and sulcus*.l',
        'Transverse frontopolar gyrus and sulcus*.r',
    ],
    'middle_frontal_gyrus':    ['Middle frontal gyrus.l', 'Middle frontal gyrus.r'],
    'inferior_frontal_gyrus':  [
        'Opercular part of inferior frontal gyrus.l',
        'Opercular part of inferior frontal gyrus.r',
        'Orbital part of  inferior frontal gyrus.l',    # note double-space
        'Orbital part of  inferior frontal gyrus.r',
        'Triangular part of inferior frontal gyrus.l',
        'Triangular part of inferior frontal gyrus.r',
        'Orbital gyri.l', 'Orbital gyri.r',
        'Orbital gyri (Frontomarginal gyrus and sulcus*).l',
        'Orbital gyri (Frontomarginal gyrus and sulcus*).r',
        'Straight gyrus (Gyrus rectus).l', 'Straight gyrus (Gyrus rectus).r',
    ],
    'paracentral_lobule':      [
        'Paracentral gyrus and sulcus*.l', 'Paracentral gyrus and sulcus*.r',
    ],

    # ── Parietal cortex ───────────────────────────────────────────────────────
    'postcentral_gyrus':       ['Postcentral gyrus.l', 'Postcentral gyrus.r'],
    'superior_parietal_lobule':['Superior parietal lobule.l', 'Superior parietal lobule.r'],
    'supramarginal_gyrus':     ['Supramarginal gyrus.l', 'Supramarginal gyrus.r'],
    'angular_gyrus':           ['Angular gyrus.l', 'Angular gyrus.r'],
    'precuneus':               ['Precuneus.l', 'Precuneus.r'],
    'inferior_parietal_lobule':[
        'Angular gyrus.l', 'Angular gyrus.r',
        'Supramarginal gyrus.l', 'Supramarginal gyrus.r',
    ],

    # ── Temporal cortex ───────────────────────────────────────────────────────
    'superior_temporal_gyrus': [
        'Superior temporal gyrus (Lateral part).l',
        'Superior temporal gyrus (Lateral part).r',
        'Temporal plane.l', 'Temporal plane.r',
    ],
    'transverse_temporal_gyrus': ['Transverse temporal gyri.l', 'Transverse temporal gyri.r'],
    'middle_temporal_gyrus':   [
        'Middle temporal gyrus.l', 'Middle temporal gyrus.r',
        'Temporal pole.l', 'Temporal pole.r',
    ],
    'inferior_temporal_gyrus': ['Inferior temporal gyrus.l', 'Inferior temporal gyrus.r'],
    'fusiform_gyrus':          [
        'Lateral occipitotemporal gyrus.l', 'Lateral occipitotemporal gyrus.r',
    ],
    'parahippocampal_gyrus':   [
        'Medial occipitotemporal gyrus (Parahippocampal*).l',
        'Medial occipitotemporal gyrus (Parahippocampal*).r',
    ],

    # ── Occipital cortex ──────────────────────────────────────────────────────
    'lateral_occipital_cortex': [
        'Lateral occipital gyrus (Middle occipital gyrus*).l',
        'Lateral occipital gyrus (Middle occipital gyrus*).r',
        'Superior occipital gyri.l', 'Superior occipital gyri.r',
        'Inferior occipital gyrus and sulcus*.l',
        'Inferior occipital gyrus and sulcus*.r',
    ],
    'lingual_gyrus':           ['Lingual gyrus.l', 'Lingual gyrus.r'],
    'cuneus':                  ['Cuneus.l', 'Cuneus.r'],
    'occipital_pole':          ['Occipital pole.l', 'Occipital pole.r'],

    # ── Cingulate / insula / limbic ───────────────────────────────────────────
    'cingulate_gyrus': [
        'Cingulate gyrus (Posteroventral part*).l',
        'Cingulate gyrus (Posteroventral part*).r',
        'Cingulate gyrus and sulcus (Middle anterior part).l',
        'Cingulate gyrus and sulcus (Middle anterior part).r',
        'Cingulate gyrus and sulcus (Middle posterior part).l',
        'Cingulate gyrus and sulcus (Middle posterior part).r',
        'Cingulate gyrus and sulcus (Posterior dorsal part).l',
        'Cingulate gyrus and sulcus (Posterior dorsal part).r',
        'Cingulate sulcus (Marginal part*).l',
        'Cingulate sulcus (Marginal part*).r',
    ],
    'insula': [
        'Insula (Subcentral gyrus and ant. and post. sulci*).l',
        'Insula (Subcentral gyrus and ant. and post. sulci*).r',
        'Circular sulcus of insula.l', 'Circular sulcus of insula.r',
    ],

    # ── Subcortical / deep ────────────────────────────────────────────────────
    'hippocampus':             ['Hippocampus.l', 'Hippocampus.r'],
    'amygdala':                ['Amygdaloid body.l', 'Amygdaloid body.r'],
    'thalamus':                ['Thalamus.l', 'Thalamus.r'],
    'hypothalamus':            ['Hypothalamus'],
    'caudate_nucleus':         ['Caudate nucleus.l', 'Caudate nucleus.r'],
    'putamen':                 ['Putamen.l', 'Putamen.r'],
    'globus_pallidus':         ['Globus pallidus.l', 'Globus pallidus.r'],
    'corpus_callosum':         ['Corpus callosum'],
    'fornix':                  ['Fornix.l', 'Fornix.r'],
    'red_nucleus':             ['Red nucleus.l', 'Red nucleus.r'],

    # ── Brainstem ─────────────────────────────────────────────────────────────
    'midbrain': [
        'Midbrain.l', 'Midbrain.r',
        'Superior colliculus.l', 'Superior colliculus.r',
        'Inferior colliculus.l', 'Inferior colliculus.r',
    ],
    'pons':                    ['Pons.l', 'Pons.r'],
    'medulla_oblongata': [
        'Medulla oblongata.l', 'Medulla oblongata.r',
        'Pyramid of medulla oblongata.l', 'Pyramid of medulla oblongata.r',
    ],

    # ── Cerebellum (complete — all lobules) ───────────────────────────────────
    'cerebellum': [
        # Anterior lobe
        'Lingula of cerebellum',
        'Central lobule',
        'Wing of central lobule.l',  'Wing of central lobule.r',
        'Culmen',
        'Anterior quadrangular lobule.l', 'Anterior quadrangular lobule.r',
        # Posterior lobe
        'Posterior quadrangular lobule.l', 'Posterior quadrangular lobule.r',
        'Superior semilunar lobule.l',    'Superior semilunar lobule.r',
        'Declive',
        'Folium of vermis',
        'Tuber of vermis',
        'Inferior semilunar lobule.l',    'Inferior semilunar lobule.r',
        'Gracile lobule.l',               'Gracile lobule.r',
        'Biventral lobule.l',             'Biventral lobule.r',
        'Pyramis of vermis',
        'Uvula of vermis',
        'Tonsil of cerebellum.l',         'Tonsil of cerebellum.r',
        'Nodule of vermis',
        # Flocculonodular lobe
        'Flocculus.l',                    'Flocculus.r',
        'Peduncle of flocculus.l',        'Peduncle of flocculus.r',
        # Peduncles
        'Superior cerebellar peduncle.l', 'Superior cerebellar peduncle.r',
    ],
}

# Non-selectable fill — white matter fills gaps between cortical patches
FILL_MAP = {
    'brain_fill': [
        'White matter of telencephalon.l',
        'White matter of telencephalon.r',
    ],
}

# ── Load ─────────────────────────────────────────────────────────────────────
print(f'\n[Z] Loading blend...')
bpy.ops.wm.open_mainfile(filepath=BLEND)
print(f'[Z] {len(bpy.data.objects)} objects loaded')
for o in bpy.data.objects:
    o.hide_set(False); o.hide_viewport = False; o.hide_render = False

# ── Material ──────────────────────────────────────────────────────────────────
mat = bpy.data.materials.new("MRI_Brain")
mat.use_nodes = True
nd = mat.node_tree.nodes; lk = mat.node_tree.links; nd.clear()
bsdf = nd.new("ShaderNodeBsdfPrincipled")
bsdf.inputs["Base Color"].default_value = (0.76, 0.73, 0.69, 1.0)
bsdf.inputs["Roughness"].default_value  = 0.72
bsdf.inputs["Metallic"].default_value   = 0.0
for k in ("Subsurface Weight", "Subsurface"):
    if k in bsdf.inputs:
        try: bsdf.inputs[k].default_value = 0.012
        except: pass
out = nd.new("ShaderNodeOutputMaterial"); out.location = (300, 0)
lk.new(bsdf.outputs["BSDF"], out.inputs["Surface"])

coll = bpy.data.collections.new("Brain")
bpy.context.scene.collection.children.link(coll)
depsgraph = bpy.context.evaluated_depsgraph_get()

def build_mesh(name, sources, target_faces=None):
    combined = bmesh.new()
    found = 0; missing = []
    for sname in sources:
        src = bpy.data.objects.get(sname)
        if src is None or src.type != 'MESH':
            missing.append(sname); continue
        if len(src.data.polygons) == 0:
            continue
        try:
            ev = src.evaluated_get(depsgraph)
            tm = bpy.data.meshes.new_from_object(ev)
            tm.transform(src.matrix_world)
            sub = bmesh.new(); sub.from_mesh(tm)
            off = len(combined.verts)
            for v in sub.verts: combined.verts.new(v.co)
            combined.verts.ensure_lookup_table()
            for f in sub.faces:
                try: combined.faces.new([combined.verts[off + v.index] for v in f.verts])
                except: pass
            sub.free(); bpy.data.meshes.remove(tm); found += 1
        except Exception as e:
            missing.append(f'{sname}(err)')
    if found == 0:
        combined.free()
        print(f'  SKIP {name}  missing={missing}')
        return None
    if missing:
        print(f'  WARN {name}  missing={missing}')

    # Decimation for large fill meshes only
    if target_faces and len(combined.faces) > target_faces:
        tmp_m = bpy.data.meshes.new('_tmp')
        combined.to_mesh(tmp_m); combined.free()
        tmp_o = bpy.data.objects.new('_tmp', tmp_m)
        bpy.context.scene.collection.objects.link(tmp_o)
        bpy.ops.object.select_all(action='DESELECT')
        tmp_o.select_set(True); bpy.context.view_layer.objects.active = tmp_o
        mod = tmp_o.modifiers.new('Dec', 'DECIMATE')
        mod.ratio = max(0.01, target_faces / len(tmp_m.polygons))
        bpy.ops.object.modifier_apply(modifier='Dec')
        combined = bmesh.new(); combined.from_mesh(tmp_o.data)
        bpy.data.objects.remove(tmp_o, do_unlink=True)

    bmesh.ops.recalc_face_normals(combined, faces=combined.faces[:])
    new_m = bpy.data.meshes.new(name)
    combined.to_mesh(new_m); combined.free(); new_m.update()
    obj = bpy.data.objects.new(name, new_m)
    coll.objects.link(obj)
    new_m.materials.append(mat)
    for p in new_m.polygons: p.use_smooth = True
    return obj

# ── Build selectable meshes ───────────────────────────────────────────────────
print(f'\n[Z] Building {len(CONTRACT_MAP)} selectable meshes...')
built = []
for cname in sorted(CONTRACT_MAP.keys()):
    obj = build_mesh(cname, CONTRACT_MAP[cname])
    if obj:
        built.append(obj)
        print(f'  OK  {cname:38s} {len(obj.data.polygons):6d}f')

# ── Build fill mesh ───────────────────────────────────────────────────────────
print(f'\n[Z] Building fill mesh...')
fills = []
for fname, srcs in FILL_MAP.items():
    obj = build_mesh(fname, srcs, target_faces=12000)
    if obj:
        fills.append(obj)
        print(f'  FILL {fname:35s} {len(obj.data.polygons):6d}f')

all_objs = built + fills

# ── Centre ────────────────────────────────────────────────────────────────────
mn = mathutils.Vector(( 1e9, 1e9, 1e9))
mx = mathutils.Vector((-1e9,-1e9,-1e9))
for o in all_objs:
    for c in o.bound_box:
        w = o.matrix_world @ mathutils.Vector(c)
        mn = mathutils.Vector((min(mn.x,w.x),min(mn.y,w.y),min(mn.z,w.z)))
        mx = mathutils.Vector((max(mx.x,w.x),max(mx.y,w.y),max(mx.z,w.z)))
offset = -((mn+mx)/2)
for o in all_objs:
    o.location += offset
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=True, rotation=False, scale=False)
print(f'[Z] Centred. Offset ({offset.x:.1f}, {offset.y:.1f}, {offset.z:.1f})')

# ── Export ────────────────────────────────────────────────────────────────────
bpy.ops.object.select_all(action='DESELECT')
for o in all_objs: o.select_set(True)
total_f = sum(len(o.data.polygons) for o in all_objs)
print(f'\n[Z] Total polygons: {total_f:,}')
print(f'[Z] Exporting → {OUTPUT}')
bpy.ops.export_scene.gltf(
    filepath=OUTPUT, export_format="GLB", use_selection=True,
    export_materials="EXPORT", export_normals=True,
    export_apply=True, export_yup=True,
)
if os.path.exists(OUTPUT):
    mb = round(os.path.getsize(OUTPUT)/1_048_576, 2)
    print(f'\n[Z] SUCCESS — {mb} MB  ({len(built)} selectable, {len(fills)} fill)')
    missing = sorted(set(CONTRACT_MAP.keys()) - {o.name for o in built})
    if missing: print(f'[Z] MISSING: {missing}')
    else: print('[Z] All contract names present ✓')
else:
    print('[Z] ERROR: GLB not written!')
