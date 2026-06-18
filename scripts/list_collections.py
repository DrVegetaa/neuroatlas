import bpy
bpy.ops.wm.open_mainfile(filepath=r"C:\Users\hussa\neuroatlas\public\models\Models-of-human-anatomy-master\Z-Anatomy-extracted\Z-Anatomy\Startup.blend")
print("=== ALL COLLECTIONS ===")
for c in bpy.data.collections:
    print(c.name)
import sys; sys.exit(0)
