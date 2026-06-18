"""
List only brain-related mesh objects in Z-Anatomy and save to file.
"""
import bpy, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

BLEND  = r"C:\Users\hussa\neuroatlas\z_anatomy_download\extracted\Z-Anatomy\Startup.blend"
OUTFILE = r"C:\Users\hussa\neuroatlas\z_brain_objects.txt"

print("\n[LIST] Loading blend file (306 MB, may take ~30s)...")
bpy.ops.wm.open_mainfile(filepath=BLEND)
print(f"[LIST] Done. Objects: {len(bpy.data.objects)}")

all_meshes = sorted(o.name for o in bpy.data.objects if o.type == 'MESH')

BRAIN_KW = [
    'brain', 'cerebr', 'frontal', 'parietal', 'temporal', 'occipital',
    'gyrus', 'gyri', 'sulcus', 'cortex', 'lobe',
    'precentral', 'postcentral', 'cingulate', 'insula',
    'precuneus', 'cuneus', 'angular', 'supramarginal', 'fusiform', 'parahippocampal',
    'hippocampus', 'hippocampal', 'amygdala', 'amygdaloid',
    'thalamus', 'thalamic', 'hypothalamus',
    'caudate', 'putamen', 'globus pallidus', 'globus', 'pallidus', 'striatum', 'lentiform',
    'brainstem', 'brain stem', 'midbrain', 'mesencephalon',
    'pons', 'medulla', 'cerebellum', 'cerebellar',
    'corpus callosum', 'fornix', 'ventricle',
    'white matter', 'grey matter', 'gray matter',
    'claustrum', 'olfactory', 'uncus', 'vermis',
    'basilar', 'operculum', 'capsule', 'corona radiata',
]

brain_objs = []
for name in all_meshes:
    low = name.lower()
    if any(kw in low for kw in BRAIN_KW):
        obj = bpy.data.objects[name]
        brain_objs.append((name, len(obj.data.polygons)))

brain_objs.sort(key=lambda x: x[0])

lines = []
lines.append(f"Z-Anatomy Brain Objects ({len(brain_objs)} found)\n")
lines.append("=" * 70)
for name, faces in brain_objs:
    lines.append(f"  [{faces:6d}f]  {name}")

text = "\n".join(lines)
with open(OUTFILE, 'w', encoding='utf-8') as f:
    f.write(text)

print(text)
print(f"\n[LIST] Saved to {OUTFILE}")
