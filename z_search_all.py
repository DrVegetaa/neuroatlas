"""Search Z-Anatomy for specific structures by keyword."""
import bpy, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

BLEND = r"C:\Users\hussa\neuroatlas\z_anatomy_download\extracted\Z-Anatomy\Startup.blend"
bpy.ops.wm.open_mainfile(filepath=BLEND)

KW = ['red', 'rubr', 'nigra', 'substantia', 'insula', 'fusiform', 'parahippocampal', 'precuneus']

for kw in KW:
    hits = [(o.name, len(o.data.polygons)) for o in bpy.data.objects
            if o.type == 'MESH' and kw.lower() in o.name.lower()]
    print(f"\n-- '{kw}' ({len(hits)} hits) --")
    for name, f in sorted(hits):
        print(f"  [{f:5d}f]  {name}")
