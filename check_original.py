import bpy, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete()

bpy.ops.import_scene.gltf(filepath=r'C:\Users\hussa\neuroatlas\public\models\brain.glb')

import mathutils
targets = ['precentral_gyrus','hippocampus','cerebellum','thalamus','superior_frontal_gyrus','brainstem']
print('=== ORIGINAL brain.glb ===')
for obj in bpy.data.objects:
    if obj.type != 'MESH': continue
    if obj.name not in targets: continue
    verts = [obj.matrix_world @ v.co for v in obj.data.vertices]
    xs=[v.x for v in verts]; ys=[v.y for v in verts]; zs=[v.z for v in verts]
    cx=sum(xs)/len(xs); cy=sum(ys)/len(ys); cz=sum(zs)/len(zs)
    print(f'{obj.name}: center=({cx:.1f},{cy:.1f},{cz:.1f}) X[{min(xs):.1f},{max(xs):.1f}] Y[{min(ys):.1f},{max(ys):.1f}] Z[{min(zs):.1f},{max(zs):.1f}]')
