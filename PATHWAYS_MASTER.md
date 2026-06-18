# NeuroAtlas — Pathway Master List

This document is the authoritative inventory of physiological and clinical neural
pathways considered for NeuroAtlas. It drives what gets implemented in
`src/data/pathways.ts`.

## Clinical relevance rubric

- **HIGH** — Frequently tested in clinical practice; directly guides diagnosis or
  treatment (stroke syndromes, Parkinson's disease, aphasia localisation, coma).
- **MEDIUM** — Taught clinically and useful for understanding, but less directly
  actionable at the bedside.
- **LOW** — Mainly basic-science / preclinical; rarely guides bedside decisions.

## v1 inclusion rule

Include every **HIGH** pathway, plus the most essential **MEDIUM** ones.
Target: 18–22 total (the 10 already implemented + 8–12 new).

---

## Master table

| Pathway name | Category | Clinical relevance | Already implemented | Include in v1 |
|---|---|---|---|---|
| **Motor** | | | | |
| Corticospinal tract (pyramidal) | motor | HIGH | YES | YES |
| Corticobulbar tract (cranial nerve motor) | motor | HIGH | no | **YES** |
| Nigrostriatal pathway | motor | HIGH | YES | YES |
| Basal ganglia direct pathway | motor | HIGH | no | **YES** |
| Basal ganglia indirect pathway | motor | HIGH | no | **YES** |
| Dentato-thalamo-cortical (cerebellar output) | motor | MEDIUM | no | **YES** |
| Rubrospinal tract | motor | LOW | no | no |
| Reticulospinal tract (medial + lateral) | motor | MEDIUM | no | no |
| Vestibulospinal tract | motor | MEDIUM | no | no |
| Tectospinal tract | motor | LOW | no | no |
| Dorsal/ventral spinocerebellar tracts | motor/sensory | LOW | no | no |
| **Sensory** | | | | |
| Dorsal column–medial lemniscus (DCML) | sensory | HIGH | no | **YES** |
| Spinothalamic tract | sensory | HIGH | no | **YES** |
| Trigeminothalamic pathway (face) | sensory | MEDIUM | no | **YES** |
| Spinocerebellar (proprioception to cerebellum) | sensory | LOW | no | no |
| **Visual** | | | | |
| Primary visual pathway (retina → LGN → V1) | visual | HIGH | no | **YES** |
| Dorsal visual stream ("where"/spatial) | visual | MEDIUM | no | **YES** |
| Ventral visual stream ("what"/object ID) | visual | MEDIUM | YES | YES |
| Pupillary light reflex arc | visual | HIGH | no | **YES** |
| **Language** | | | | |
| Arcuate fasciculus | language | HIGH | YES | YES |
| Auditory-language pathway | language | HIGH | YES | YES |
| Ventral language stream (IFOF / uncinate) | language | MEDIUM | no | no |
| **Memory** | | | | |
| Papez circuit | memory | HIGH | YES | YES |
| Basal forebrain cholinergic (Alzheimer's) | memory | MEDIUM | no | **YES** |
| Hippocampal–prefrontal consolidation | memory | MEDIUM | no | no |
| **Limbic / emotional** | | | | |
| Fear & threat circuit | limbic | HIGH | YES | YES |
| Reward / mesolimbic | psychiatric | HIGH | YES | YES |
| HPA axis (stress response) | limbic | MEDIUM | no | **YES** |
| **Psychiatric / neuromodulatory** | | | | |
| Mesocortical pathway | psychiatric | HIGH | YES | YES |
| Serotonergic (raphe → forebrain) | psychiatric | MEDIUM | no | **YES** |
| Noradrenergic (locus coeruleus → cortex) | psychiatric | MEDIUM | no | **YES** |
| Tuberoinfundibular (prolactin/antipsychotics) | psychiatric | MEDIUM | no | no |
| **Cognitive networks** | | | | |
| Default mode network | cognitive | MEDIUM | YES | YES |
| Salience network | cognitive | MEDIUM | no | **YES** |
| Central executive (frontoparietal) network | cognitive | MEDIUM | no | **YES** |
| Dorsal attention network | cognitive | LOW | no | no |
| Ventral attention network | cognitive | LOW | no | no |
| **Consciousness / arousal** | | | | |
| Ascending reticular activating system (ARAS) | arousal | HIGH | no | **YES** |

---

## v1 selection summary

**Already implemented (10):** corticospinal, nigrostriatal, mesolimbic,
mesocortical, arcuate_fasciculus, auditory_language, papez_circuit,
ventral_visual_stream, fear_circuit, default_mode.

**New pathways to add (10):**

1. Corticobulbar tract — motor (HIGH)
2. Basal ganglia direct pathway — motor (HIGH)
3. Basal ganglia indirect pathway — motor (HIGH)
4. Dentato-thalamo-cortical loop — motor (MEDIUM, essential cerebellar output)
5. Dorsal column–medial lemniscus — sensory (HIGH)
6. Spinothalamic tract — sensory (HIGH)
7. Trigeminothalamic pathway — sensory (MEDIUM, essential face sensation)
8. Primary visual pathway — visual (HIGH)
9. Pupillary light reflex arc — visual (HIGH)
10. Basal forebrain cholinergic pathway — memory (MEDIUM, Alzheimer's)
11. HPA axis — limbic (MEDIUM)
12. Serotonergic pathway — psychiatric (MEDIUM)
13. Noradrenergic pathway — psychiatric (MEDIUM)
14. Salience network — cognitive (MEDIUM)
15. Central executive network — cognitive (MEDIUM)
16. ARAS — arousal (HIGH)

**Total v1 pathways: 26** (10 existing + 16 new).

> Note: this exceeds the original 18–22 target because the basal-ganglia and
> brainstem-neuromodulatory groups are tightly co-taught — splitting them would
> leave conspicuous gaps for a learner. The two **new categories** required are
> `sensory` and `arousal`.

---

## Mesh-id mapping notes (THE CONTRACT)

Several classic pathways pass through nuclei that do **not** exist as separate
meshes in the current GLB. These are mapped to the nearest available mesh and the
true anatomy is named in the node's `subRegion` so the educational content stays
accurate:

| True structure | Mapped mesh id | Reason |
|---|---|---|
| Substantia nigra (SNc/SNr) | `midbrain` | SN sits in the midbrain |
| VTA | `midbrain` | VTA is a midbrain nucleus |
| Raphe nuclei | `midbrain` / `pons` | Brainstem midline |
| Locus coeruleus | `pons` | Dorsal pons |
| Red nucleus | `midbrain` | Midbrain tegmentum |
| Subthalamic nucleus | `thalamus` | No STN mesh; thalamus is nearest |
| LGN | `thalamus` | LGN is a thalamic nucleus |
| Edinger-Westphal nucleus | `midbrain` | Midbrain |
| Nucleus accumbens | `caudate_nucleus` / `putamen` | Ventral striatum |
| Mammillary bodies | `hypothalamus` | Posterior hypothalamus |
| Nucleus basalis of Meynert | `globus_pallidus` | Basal forebrain, ventral to GP |
| Reticular formation | `midbrain` / `pons` / `medulla_oblongata` | Spans brainstem |
| Pretectum | `midbrain` | Dorsal midbrain |
