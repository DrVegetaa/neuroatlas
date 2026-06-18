import bpy, sys
bpy.ops.wm.open_mainfile(filepath=r"C:\Users\hussa\neuroatlas\public\models\Models-of-human-anatomy-master\Z-Anatomy-extracted\Z-Anatomy\Startup.blend")

# Build parent map
pm = {}
for parent in bpy.data.collections:
    for child in parent.children:
        pm[child] = parent

# Also add scene root as parent for its direct children
for child in bpy.context.scene.collection.children:
    pm[child] = bpy.context.scene.collection

# Find a specific known brain object and trace its collection ancestry
target_names = ["Precentral gyrus.l", "Thalamus.l", "Hippocampus.l", "Cuneus.l"]
for tname in target_names:
    obj = bpy.data.objects.get(tname)
    if not obj:
        print(f"NOT FOUND: {tname}"); continue
    print(f"\n{tname} -> direct collections: {[c.name for c in obj.users_collection]}")
    for coll in obj.users_collection:
        cur = coll
        chain = []
        seen = set()
        while cur and cur not in seen:
            seen.add(cur); chain.append(cur.name)
            cur = pm.get(cur)
        print(f"  ancestry chain: {' > '.join(chain)}")
sys.exit(0)
