import pygltflib

glb = pygltflib.GLTF2().load(r'C:\Users\hussa\neuroatlas\public\models\brain.glb')

structure_keys = set([
    'precentral_gyrus','postcentral_gyrus','superior_frontal_gyrus','middle_frontal_gyrus',
    'inferior_frontal_gyrus','superior_parietal_lobule','angular_gyrus','precuneus',
    'superior_temporal_gyrus','middle_temporal_gyrus','inferior_temporal_gyrus',
    'fusiform_gyrus','parahippocampal_gyrus','middle_occipital_gyrus','cingulate_gyrus',
    'insula','hippocampus','amygdala','thalamus','hypothalamus','caudate_nucleus',
    'putamen','globus_pallidus','midbrain','pons','brainstem','cerebellum','fornix','red_nucleus'
])

all_node_names = set(n.name for n in glb.nodes if n.name)

print('=== EXACT MATCHES ===')
for k in sorted(structure_keys & all_node_names):
    print(f'  {k}')

print()
print(f'=== ALL GLB NODE NAMES ({len(all_node_names)} total) ===')
for n in sorted(all_node_names):
    print(f'  {n}')
