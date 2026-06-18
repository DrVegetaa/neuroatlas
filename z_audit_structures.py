"""Audit ALL brain structures in Z-Anatomy — list every cerebellar, brainstem,
cortical and subcortical object with face counts so nothing gets missed."""
import bpy, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

BLEND = r"C:\Users\hussa\neuroatlas\z_anatomy_download\extracted\Z-Anatomy\Startup.blend"
bpy.ops.wm.open_mainfile(filepath=BLEND)
for o in bpy.data.objects:
    o.hide_set(False); o.hide_viewport = False

GROUPS = {
    'CEREBELLUM': ['cerebell', 'vermis', 'lingula', 'nodule', 'pyramis', 'tuber', 'uvula',
                   'floccul', 'biventral', 'semilunar', 'gracile', 'simple lob',
                   'quadrangular', 'tonsil', 'declive', 'culmen', 'central lob'],
    'BRAINSTEM':  ['midbrain', 'pons', 'medulla', 'mesencephalon', 'tegmentum',
                   'tectum', 'collicul', 'substantia nigra', 'red nucleus', 'rubrospinal',
                   'pyramid of med', 'olivary', 'cranial nerve nucle', 'locus'],
    'CORTEX':     ['gyrus', 'gyri', 'sulcus', 'lobe.l', 'lobe.r', 'lobule', 'cortex',
                   'precentral', 'postcentral', 'cingulate', 'insula', 'precuneus',
                   'cuneus', 'temporal pole', 'occipital pole', 'frontal pole',
                   'orbital gyri', 'straight gyrus', 'transverse', 'opercul',
                   'triangular', 'angular', 'supramarginal', 'fusiform',
                   'parahippocampal', 'entorhinal', 'uncus'],
    'SUBCORTICAL':['hippocampus', 'amygdala', 'thalamus', 'hypothalamus', 'caudate',
                   'putamen', 'globus pallidus', 'lentiform', 'fornix', 'corpus callosum',
                   'claustrum', 'subthalamic', 'substantia innominata', 'basal forebrain',
                   'mammillary', 'septal', 'nucleus accumbens', 'olfactory bulb'],
    'WHITE_MATTER':['white matter', 'corona radiata', 'internal capsule', 'external capsule',
                    'arcuate fasciculus', 'uncinate', 'cingulum', 'fornix crus',
                    'optic radiation', 'corticospinal'],
}

for group, keywords in GROUPS.items():
    hits = []
    for o in bpy.data.objects:
        if o.type != 'MESH': continue
        low = o.name.lower()
        if any(kw in low for kw in keywords):
            hits.append((o.name, len(o.data.polygons)))
    hits.sort(key=lambda x: x[0])
    print(f'\n{"="*70}')
    print(f'{group}  ({len(hits)} objects)')
    print('='*70)
    for name, faces in hits:
        flag = '  <<<EMPTY' if faces == 0 else ''
        print(f'  [{faces:6d}f]  {name}{flag}')
