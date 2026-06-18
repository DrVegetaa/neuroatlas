"""
List all mesh objects in Z-Anatomy Startup.blend that relate to brain/nervous system.
"""
import bpy, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

BLEND = r"C:\Users\hussa\neuroatlas\z_anatomy_download\extracted\Z-Anatomy\Startup.blend"

print("\n[LIST] Loading blend file...")
bpy.ops.wm.open_mainfile(filepath=BLEND)
print(f"[LIST] Total objects: {len(bpy.data.objects)}")

# Collect all mesh object names
all_names = sorted(o.name for o in bpy.data.objects if o.type == 'MESH')
print(f"[LIST] Mesh objects: {len(all_names)}\n")

# Brain-related keywords
BRAIN_KW = [
    'brain', 'cerebr', 'frontal', 'parietal', 'temporal', 'occipital',
    'gyrus', 'gyri', 'sulcus', 'cortex', 'lobe',
    'precentral', 'postcentral', 'cingulate', 'insula',
    'precuneus', 'cuneus', 'angular', 'supramarginal', 'fusiform', 'parahippocampal',
    'hippocampus', 'hippocampal', 'amygdala', 'thalamus', 'hypothalamus',
    'caudate', 'putamen', 'globus', 'pallidus', 'striatum', 'basal ganglia',
    'brainstem', 'brain stem', 'midbrain', 'mesencephalon',
    'pons', 'medulla', 'cerebellum', 'cerebellar',
    'corpus callosum', 'fornix', 'ventricle',
    'white matter', 'grey matter', 'gray matter',
]

print("=" * 70)
print("ALL MESH OBJECTS IN Z-ANATOMY:")
print("=" * 70)
for name in all_names:
    low = name.lower()
    is_brain = any(kw in low for kw in BRAIN_KW)
    tag = " <<< BRAIN" if is_brain else ""
    print(f"  {name}{tag}")

print("\n" + "=" * 70)
brain_names = [n for n in all_names if any(kw in n.lower() for kw in BRAIN_KW)]
print(f"BRAIN-RELATED ({len(brain_names)} objects):")
print("=" * 70)
for name in brain_names:
    obj = bpy.data.objects[name]
    poly_count = len(obj.data.polygons)
    print(f"  [{poly_count:6d}f]  {name}")
