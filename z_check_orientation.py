"""
Check Z-Anatomy brain orientation by printing bounding boxes of key structures.
In Z-Anatomy Blender space:
  - Frontal lobe should be at NEGATIVE Y (front of body = -Y in Blender)
  - Superior structures (top of brain) should be at POSITIVE Z
  - After GLTF export: GLTF Z = -Blender_Y, GLTF Y = Blender_Z
  - Three.js camera at +Z: frontal (high positive GLTF Z) faces camera ✓
"""
import bpy, sys, io, mathutils
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

BLEND = r"C:\Users\hussa\neuroatlas\z_anatomy_download\extracted\Z-Anatomy\Startup.blend"
bpy.ops.wm.open_mainfile(filepath=BLEND)

CHECK = ['Precentral gyrus.l', 'Midbrain.l', 'Medulla oblongata.l', 'Superior frontal gyrus.l', 'Occipital pole.l']
print("\nOrientation check (Blender world coordinates):")
print(f"  {'Object':45s}  X_range       Y_range       Z_range")
print("  " + "-"*80)
for name in CHECK:
    obj = bpy.data.objects.get(name)
    if not obj: print(f"  {name}: NOT FOUND"); continue
    bb = [obj.matrix_world @ mathutils.Vector(c) for c in obj.bound_box]
    xs = [v.x for v in bb]; ys = [v.y for v in bb]; zs = [v.z for v in bb]
    print(f"  {name:45s}  [{min(xs):5.0f},{max(xs):5.0f}]  [{min(ys):5.0f},{max(ys):5.0f}]  [{min(zs):5.0f},{max(zs):5.0f}]")
print("\nExpected: frontal (precentral) at MIN Y, occipital at MAX Y, superior_frontal at MAX Z")
print("After GLTF: GLTF_Z = -Blender_Y → frontal at MAX GLTF_Z → faces +Z camera ✓")
