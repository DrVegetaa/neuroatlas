import pygltflib, struct, numpy as np

glb = pygltflib.GLTF2().load(r'C:\Users\hussa\neuroatlas\public\models\brain.glb')
bin_data = glb.binary_blob()

def read_accessor(acc_idx):
    acc   = glb.accessors[acc_idx]
    bv    = glb.bufferViews[acc.bufferView]
    start = (bv.byteOffset or 0) + (acc.byteOffset or 0)
    n     = acc.count
    raw   = bin_data[start : start + n * 12]
    return np.frombuffer(raw, dtype=np.float32).reshape(n, 3)

# Find the node for precentral_gyrus, hippocampus, cerebellum
targets = {'precentral_gyrus', 'hippocampus', 'cerebellum', 'thalamus', 'superior_frontal_gyrus'}
node_to_mesh = {n.name: n.mesh for n in glb.nodes if n.name in targets and n.mesh is not None}

print('=== ORIGINAL GLB VERTEX COORDINATES (mesh space) ===')
for name, mesh_idx in node_to_mesh.items():
    mesh = glb.meshes[mesh_idx]
    prim = mesh.primitives[0]
    verts = read_accessor(prim.attributes.POSITION)
    cx, cy, cz = verts.mean(axis=0)
    mx, my, mz = verts.min(axis=0)
    Mx, My, Mz = verts.max(axis=0)
    print(f'{name}: center=({cx:.1f},{cy:.1f},{cz:.1f})  X[{mx:.1f},{Mx:.1f}]  Y[{my:.1f},{My:.1f}]  Z[{mz:.1f},{Mz:.1f}]')
