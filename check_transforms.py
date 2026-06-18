import pygltflib, numpy as np

glb = pygltflib.GLTF2().load(r'C:\Users\hussa\neuroatlas\public\models\brain.glb')
bin_data = glb.binary_blob()

def read_accessor(acc_idx):
    acc = glb.accessors[acc_idx]
    bv  = glb.bufferViews[acc.bufferView]
    start = (bv.byteOffset or 0) + (acc.byteOffset or 0)
    raw = bin_data[start : start + acc.count * 12]
    return np.frombuffer(raw, dtype=np.float32).reshape(acc.count, 3)

targets = {'precentral_gyrus','hippocampus','cerebellum','thalamus'}
for node in glb.nodes:
    if node.name not in targets: continue
    print(f'Node: {node.name}')
    if node.matrix: print(f'  matrix: {node.matrix}')
    if node.translation: print(f'  translation: {node.translation}')
    if node.rotation: print(f'  rotation: {node.rotation}')
    if node.scale: print(f'  scale: {node.scale}')
    
    if node.mesh is not None:
        prim = glb.meshes[node.mesh].primitives[0]
        verts = read_accessor(prim.attributes.POSITION)
        print(f'  vertex range: X[{verts[:,0].min():.4f},{verts[:,0].max():.4f}] Y[{verts[:,1].min():.4f},{verts[:,1].max():.4f}] Z[{verts[:,2].min():.4f},{verts[:,2].max():.4f}]')
        print(f'  vertex count: {len(verts)}')
    print()
