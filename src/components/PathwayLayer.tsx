import { useRef, useMemo, useEffect } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { ThreeEvent } from "@react-three/fiber";
import { Line, useGLTF, Sphere } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { usePathwayStore } from "../store/usePathwayStore";
import { pathwayMap } from "../data/pathways";
import { useClipStore, ClipMode } from "../store/useClipStore";

const MODEL_URL = "/models/brain.glb";

// Brain.tsx renders the GLB inside <group rotation={[0, Math.PI, 0]}>.
// PathwayLayer reads the same cached GLB scene but the group-rotation is NOT
// part of the scene's own matrixWorld — it lives in the parent group only.
// Applying the same matrix here keeps every node marker and line on the brain.
const BRAIN_ROT = new THREE.Matrix4().makeRotationY(Math.PI);

// Which cut to apply per pathway.
const PATHWAY_CLIPS: Record<string, { mode: ClipMode; offset: number }> = {
  mesolimbic:             { mode: "sagittal", offset: 0.05 },
  mesocortical:           { mode: "sagittal", offset: 0.05 },
  nigrostriatal:          { mode: "sagittal", offset: 0.05 },
  corticospinal:          { mode: "sagittal", offset: 0.05 },
  arcuate_fasciculus:     { mode: "none",     offset: 0    },
  papez_circuit:          { mode: "sagittal", offset: 0.05 },
  ventral_visual_stream:  { mode: "none",     offset: 0    },
  fear_circuit:           { mode: "sagittal", offset: 0.05 },
  default_mode:           { mode: "sagittal", offset: 0.05 },
  auditory_language:      { mode: "none",     offset: 0    },
  corticobulbar:          { mode: "sagittal", offset: 0.05 },
  bg_direct:              { mode: "sagittal", offset: 0.05 },
  bg_indirect:            { mode: "sagittal", offset: 0.05 },
  dentatothalamocortical: { mode: "sagittal", offset: 0.05 },
  dcml:                   { mode: "sagittal", offset: 0.05 },
  spinothalamic:          { mode: "sagittal", offset: 0.05 },
  trigeminothalamic:      { mode: "sagittal", offset: 0.05 },
  primary_visual:         { mode: "none",     offset: 0    },
  pupillary_light_reflex: { mode: "sagittal", offset: 0.05 },
  basal_forebrain_cholinergic: { mode: "sagittal", offset: 0.05 },
  hpa_axis:               { mode: "sagittal", offset: 0.05 },
  serotonergic:           { mode: "sagittal", offset: 0.05 },
  noradrenergic:          { mode: "sagittal", offset: 0.05 },
  salience_network:       { mode: "sagittal", offset: 0.05 },
  central_executive_network: { mode: "none", offset: 0    },
  aras:                   { mode: "sagittal", offset: 0.05 },
};

// Anatomical intermediate waypoints
// Each entry defines control points inserted between consecutive pathway nodes.
// A waypoint is a lerp between two named mesh centroids at fraction t (0→first, 1→second).
// Index i = waypoint inserted between node[i] and node[i+1]; null = straight segment.
type Via = { a: string; b: string; t: number } | null;
const PATHWAY_VIAS: Record<string, Via[]> = {

  // Motor pathways

  // Corticospinal: motor cortex → internal capsule → cerebral peduncle → pons → medulla pyramids
  corticospinal: [
    { a: "thalamus", b: "putamen", t: 0.4 },  // posterior limb of internal capsule
    null,                                        // midbrain → pons (brainstem, direct)
    null,                                        // pons → medulla (direct)
  ],

  // Corticobulbar: via genu of internal capsule (more anterior than corticospinal)
  corticobulbar: [
    { a: "thalamus", b: "caudate_nucleus", t: 0.5 }, // genu of internal capsule
    null,
    null,
  ],

  // Nigrostriatal: SNc → striatum via the nigrostriatal bundle (through basal forebrain)
  nigrostriatal: [
    { a: "midbrain", b: "hypothalamus", t: 0.35 },  // nigrostriatal bundle (medial forebrain)
    null,                                              // putamen → globus_pallidus (adjacent)
    null,                                              // GPi → thalamus (direct)
  ],

  // BG direct pathway: cortex → striatum → GPi → thalamus
  bg_direct: [
    { a: "thalamus", b: "putamen", t: 0.35 },  // internal capsule (corticostriatal fibres)
    null,                                         // putamen → globus_pallidus (adjacent)
    null,                                         // GPi → thalamus (direct)
  ],

  // BG indirect: striatum → GPe → STN → GPi → thalamus
  bg_indirect: [
    null,                                                 // putamen → GPe (adjacent)
    { a: "globus_pallidus", b: "midbrain", t: 0.45 },    // GPe → STN (subthalamic region)
    { a: "thalamus", b: "putamen", t: 0.35 },             // thalamus → motor cortex via IC
  ],

  // Dentato-thalamo-cortical: dentate → decussation → VL thalamus → motor cortex
  dentatothalamocortical: [
    { a: "cerebellum", b: "midbrain", t: 0.55 },   // superior cerebellar peduncle
    null,                                             // midbrain red nucleus → thalamus
    { a: "thalamus", b: "putamen", t: 0.35 },        // thalamus → motor cortex via IC
  ],

  // Sensory pathways

  // DCML: medulla (gracilis/cuneatus) → medial lemniscus → VPL → S1
  dcml: [
    null,                                          // medulla → pons (ascending ML)
    { a: "pons", b: "thalamus", t: 0.5 },         // medial lemniscus through tegmentum
    { a: "thalamus", b: "putamen", t: 0.4 },       // thalamocortical projection via IC
  ],

  // Spinothalamic: anterolateral column → VPL → S1 + insula
  spinothalamic: [
    null,                                          // medulla → pons (anterolateral)
    { a: "pons", b: "thalamus", t: 0.5 },         // spinal lemniscus through tegmentum
    null,                                           // VPL → postcentral gyrus (direct)
  ],

  // Trigeminothalamic: CN V nuclei (pons & medulla) → VPM → S1 face area
  trigeminothalamic: [
    null,                                               // pons → medulla (spinal trigeminal)
    { a: "medulla_oblongata", b: "thalamus", t: 0.5 }, // trigeminal lemniscus
    null,                                               // VPM → postcentral (direct)
  ],

  // Dopaminergic / psychiatric pathways

  // Mesolimbic: VTA → NAc (ventral striatum) → amygdala → hippocampus
  mesolimbic: [
    { a: "midbrain", b: "hypothalamus", t: 0.35 }, // medial forebrain bundle (ascending DA)
    null,                                            // caudate → putamen (ventral striatum)
    null,                                            // putamen shell → amygdala
    null,                                            // amygdala → hippocampus (direct)
  ],

  // Mesocortical: VTA → subgenual ACC → DLPFC → mPFC → OFC
  mesocortical: [
    { a: "midbrain", b: "hypothalamus", t: 0.4 },  // medial forebrain bundle
    null,                                            // cingulate → DLPFC (direct cortical)
    null,                                            // DLPFC → superior frontal
    null,                                            // superior frontal → IFG
  ],

  // Serotonergic: dorsal raphe (midbrain) → median raphe (pons) → amygdala → cingulate
  serotonergic: [
    null,                                          // midbrain raphe → pons raphe (direct)
    { a: "pons", b: "amygdala", t: 0.45 },        // ascending serotonergic fibres
    null,                                           // amygdala → cingulate (direct)
  ],

  // Noradrenergic: locus coeruleus (pons) → amygdala → hypothalamus → PFC
  noradrenergic: [
    { a: "pons", b: "amygdala", t: 0.45 },         // ascending NA fibres to limbic
    null,                                            // amygdala → hypothalamus (direct)
    { a: "hypothalamus", b: "middle_frontal_gyrus", t: 0.5 }, // medial forebrain → PFC
  ],

  // Limbic / memory pathways

  // Papez circuit: hippocampus → fornix → mammillary bodies → thalamus → cingulate
  papez_circuit: [
    null,                                               // hippocampus → fornix (direct; fornix IS a mesh)
    { a: "fornix", b: "hypothalamus", t: 0.4 },         // fornix column → mammillary bodies
    null,                                               // mammillary bodies → anterior thalamus (MMT)
    null,                                               // anterior thalamus → posterior cingulate
  ],

  // Fear circuit: thalamus → amygdala → hippocampus → hypothalamus → cingulate
  fear_circuit: [
    null,                                               // thalamus → amygdala ("low road")
    null,                                               // amygdala → hippocampus
    { a: "hippocampus", b: "hypothalamus", t: 0.5 },    // hippocampal → hypothalamic output
    null,                                               // hypothalamus → cingulate ACC
  ],

  // HPA axis: amygdala → hypothalamus → (pituitary portal) → hippocampus feedback
  hpa_axis: [
    null,                                               // amygdala → hypothalamus (stria terminalis)
    null,                                               // hypothalamus → pons (portal/pituitary)
    { a: "pons", b: "hippocampus", t: 0.45 },           // cortisol feedback loop back to hippocampus
  ],

  // Basal forebrain cholinergic: nucleus basalis (GP) → fornix → hippocampus → cingulate
  basal_forebrain_cholinergic: [
    null,                                               // GP/nucleus basalis → fornix (direct)
    null,                                               // fornix → hippocampus (direct)
    { a: "hippocampus", b: "cingulate_gyrus", t: 0.5 }, // hippocampal projection to cingulate
  ],

  // Language pathways

  // Arcuate fasciculus: Wernicke (STG) → supramarginal → angular → Broca (IFG)
  // The arcuate arcs through the white matter deep to the Sylvian fissure.
  arcuate_fasciculus: [
    null,                                                        // STG → supramarginal (perisylvian)
    null,                                                        // supramarginal → angular
    { a: "superior_temporal_gyrus", b: "inferior_frontal_gyrus", t: 0.5 }, // arcuate arc
  ],

  // Auditory-language: Heschl → Wernicke → supramarginal → angular → Broca
  auditory_language: [
    null,                                                        // Heschl → STG (adjacent)
    null,                                                        // STG → supramarginal
    null,                                                        // supramarginal → angular
    { a: "superior_temporal_gyrus", b: "inferior_frontal_gyrus", t: 0.5 }, // arcuate arc
  ],

  // Visual pathways

  // Primary visual: LGN (thalamus) → optic radiations → V1 (cuneus + lingual)
  primary_visual: [
    { a: "thalamus", b: "cuneus", t: 0.5 },   // optic radiations (geniculocalcarine tract)
    null,                                        // occipital pole → cuneus (adjacent)
    null,                                        // cuneus → lingual (adjacent)
  ],

  // Ventral visual stream: V1 → V2/V4 → LOC → IT → ATL
  ventral_visual_stream: [
    null,                                                         // cuneus → lingual (adjacent)
    null,                                                         // lingual → lateral occipital
    { a: "lateral_occipital_cortex", b: "inferior_temporal_gyrus", t: 0.5 }, // IT-occipital junction
    null,                                                         // IT → MTG (anterior temporal)
  ],

  // Pupillary light reflex: retina → optic nerve → pretectum → EW → ciliary ganglion
  pupillary_light_reflex: [
    { a: "thalamus", b: "midbrain", t: 0.3 },  // optic tract → pretectal nucleus
    null,                                         // pretectum → EW nucleus (same midbrain)
    null,                                         // EW → ciliary ganglion (CN III to pons)
  ],

  // Cognitive networks

  // Default mode network: precuneus → TPJ (angular) → vmPFC → mPFC/sFG → PCC (cingulate)
  default_mode: [
    null,                                                         // precuneus → angular (posterior hub)
    { a: "angular_gyrus", b: "middle_frontal_gyrus", t: 0.5 },   // posterior → anterior DMN
    null,                                                         // vmPFC → mPFC/sFG
    null,                                                         // mPFC → PCC
  ],

  // Salience network: anterior insula → dACC → VLPFC → amygdala
  salience_network: [
    null,                                                          // insula → cingulate (direct)
    null,                                                          // cingulate → VLPFC
    { a: "middle_frontal_gyrus", b: "amygdala", t: 0.45 },        // frontolimbic descending
  ],

  // Central executive: DLPFC → sFG → inferior parietal → superior parietal
  central_executive_network: [
    null,                                                          // DLPFC → sFG (adjacent)
    { a: "superior_frontal_gyrus", b: "inferior_parietal_lobule", t: 0.5 }, // frontoparietal white matter
    null,                                                          // IPL → SPL (adjacent parietal)
  ],

  // ARAS: pontine reticular → midbrain → intralaminar thalamus → diffuse cortex
  aras: [
    null,  // pons → midbrain (ascending reticular)
    null,  // midbrain → thalamus (intralaminar relay)
    null,  // thalamus → cingulate (diffuse cortical activation)
  ],
};

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

interface NavState {
  progress: number;
  fromPos:    THREE.Vector3;
  fromTarget: THREE.Vector3;
  toPos:      THREE.Vector3;
  toTarget:   THREE.Vector3;
}

export function PathwayLayer() {
  const activePathwayId = usePathwayStore((s) => s.activePathwayId);
  const activeNodeId    = usePathwayStore((s) => s.activeNodeId);
  const setActiveNode   = usePathwayStore((s) => s.setActiveNode);
  const { scene }       = useGLTF(MODEL_URL);
  const camera          = useThree((s) => s.camera);
  const controls        = useThree((s) => s.controls) as OrbitControlsImpl | null;

  const setClipMode   = useClipStore((s) => s.setMode);
  const setClipOffset = useClipStore((s) => s.setOffset);
  const currentMode   = useClipStore((s) => s.mode);
  const currentOffset = useClipStore((s) => s.offset);

  const modeRef   = useRef<ClipMode>(currentMode);
  const offsetRef = useRef<number>(currentOffset);
  useEffect(() => { modeRef.current   = currentMode;   }, [currentMode]);
  useEffect(() => { offsetRef.current = currentOffset; }, [currentOffset]);

  const savedClip   = useRef<{ mode: ClipMode; offset: number } | null>(null);
  const baseTubeRef = useRef<any>(null);
  const pulseRef    = useRef<any>(null);
  const navRef      = useRef<NavState | null>(null);

  // World-space centroid for every named mesh, with the brain rotation applied.
  // We must apply BRAIN_ROT manually since the parent group rotation is not in scene.matrixWorld.
  const centroids = useMemo(() => {
    const map = new Map<string, THREE.Vector3>();
    scene.updateMatrixWorld(true);
    scene.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      const box = new THREE.Box3().setFromObject(obj);
      const c   = new THREE.Vector3();
      box.getCenter(c);
      c.applyMatrix4(BRAIN_ROT);   // ← align with the displayed brain
      map.set(obj.name, c);
    });
    return map;
  }, [scene]);

  // Helper: resolve a via-point blend to a world-space position
  function resolveVia(via: { a: string; b: string; t: number }): THREE.Vector3 | null {
    const ca = centroids.get(via.a);
    const cb = centroids.get(via.b);
    if (!ca || !cb) return null;
    return ca.clone().lerp(cb, via.t);
  }

  // Curve geometry for the active pathway
  const { nodePts, curvePoints, curveLength, color } = useMemo(() => {
    const empty = { nodePts: [], curvePoints: null, curveLength: 0, color: "#fff" };
    if (!activePathwayId) return empty;
    const pathway = pathwayMap[activePathwayId];
    if (!pathway) return empty;

    const vias = PATHWAY_VIAS[activePathwayId] ?? [];

    // nodePts = centroids of the pathway's actual nodes (for sphere markers)
    const nodePts: THREE.Vector3[] = [];
    // controlPts = expanded list including via points (for the CatmullRom curve)
    const controlPts: THREE.Vector3[] = [];

    for (let i = 0; i < pathway.nodes.length; i++) {
      const c = centroids.get(pathway.nodes[i].id);
      if (!c) continue;

      controlPts.push(c.clone());
      nodePts.push(c.clone());

      // Insert via point AFTER this node (between node[i] and node[i+1])
      const via = vias[i] ?? null;
      if (i < pathway.nodes.length - 1 && via) {
        const vp = resolveVia(via);
        if (vp) controlPts.push(vp);
      }
    }

    if (controlPts.length < 2) return { ...empty, color: pathway.color };

    // CatmullRom through all control points (node centroids + via waypoints).
    // "centripetal" avoids cusps when consecutive points are unevenly spaced.
    const curve = new THREE.CatmullRomCurve3(controlPts, false, "centripetal", 0.5);
    return {
      nodePts,
      curvePoints: curve.getPoints(300),
      curveLength: curve.getLength(),
      color:       pathway.color,
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePathwayId, centroids]);

  // Force pathway lines to render on top of the transparent brain.
  useEffect(() => {
    if (baseTubeRef.current?.material) {
      baseTubeRef.current.material.depthTest = false;
    }
    if (pulseRef.current?.material) {
      pulseRef.current.material.depthTest = false;
    }
  }, [curvePoints]);

  // Clip + camera fly-to when pathway changes
  useEffect(() => {
    if (activePathwayId) {
      const clip = PATHWAY_CLIPS[activePathwayId];
      if (clip && clip.mode !== "none") {
        savedClip.current = { mode: modeRef.current, offset: offsetRef.current };
        setClipMode(clip.mode);
        setClipOffset(clip.offset);
      }

      if (nodePts.length > 0) {
        const box = new THREE.Box3();
        nodePts.forEach((p) => box.expandByPoint(p));
        const center = new THREE.Vector3();
        const size   = new THREE.Vector3();
        box.getCenter(center);
        box.getSize(size);
        const maxDim = Math.max(size.x, size.y, size.z, 0.05);

        const currentTarget = controls?.target
          ? controls.target.clone()
          : new THREE.Vector3();
        const dir  = camera.position.clone().sub(currentTarget).normalize();
        const dist = maxDim * 3.4;

        navRef.current = {
          progress:   0,
          fromPos:    camera.position.clone(),
          fromTarget: currentTarget,
          toPos:      center.clone().add(dir.multiplyScalar(dist)),
          toTarget:   center.clone(),
        };
      }
    } else {
      if (savedClip.current) {
        setClipMode(savedClip.current.mode);
        setClipOffset(savedClip.current.offset);
        savedClip.current = null;
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePathwayId, nodePts]);

  // Per-frame: camera lerp + pulse animation
  useFrame((_, delta) => {
    const nav = navRef.current;
    if (nav && nav.progress < 1) {
      nav.progress = Math.min(1, nav.progress + delta * 1.8);
      const t = easeInOutCubic(nav.progress);
      camera.position.lerpVectors(nav.fromPos, nav.toPos, t);
      if (controls?.target) {
        controls.target.lerpVectors(nav.fromTarget, nav.toTarget, t);
        controls.update?.();
      }
    }

    if (pulseRef.current?.material) {
      const mat = pulseRef.current.material as THREE.ShaderMaterial & { dashOffset: number };
      mat.dashOffset -= delta * curveLength * 0.45;
    }
  });

  if (!curvePoints || curvePoints.length < 2) return null;

  const dashSize   = curveLength * 0.22;
  const gapSize    = curveLength * 0.78;
  const markerCore = curveLength * 0.020;
  const markerHalo = curveLength * 0.045;

  return (
    <group renderOrder={2}>
      {/* Constant base tube */}
      <Line
        ref={baseTubeRef}
        points={curvePoints}
        color={color}
        lineWidth={5}
        transparent
        opacity={0.6}
        renderOrder={999}
      />

      {/* Bright pulse traveling forward */}
      <Line
        ref={pulseRef}
        points={curvePoints}
        color="#ffffff"
        lineWidth={8}
        dashed
        dashSize={dashSize}
        gapSize={gapSize}
        renderOrder={999}
      />

      {/* Glowing node markers — clickable */}
      {nodePts.map((pos, i) => {
        const pathway  = pathwayMap[activePathwayId!];
        const nodeId   = pathway?.nodes[i]?.id ?? "";
        const isActive = nodeId === activeNodeId;
        const scale    = isActive ? 1.35 : 1;
        return (
          <group
            key={i}
            position={pos}
            onClick={(e: ThreeEvent<MouseEvent>) => {
              e.stopPropagation();
              setActiveNode(isActive ? null : nodeId);
              document.body.style.cursor = "auto";
            }}
            onPointerOver={(e: ThreeEvent<PointerEvent>) => {
              e.stopPropagation();
              document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => { document.body.style.cursor = "auto"; }}
          >
            <Sphere args={[markerHalo * scale, 16, 16]}>
              <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={isActive ? 2 : 1.2}
                transparent
                opacity={isActive ? 0.28 : 0.18}
                depthWrite={false}
              />
            </Sphere>
            <Sphere args={[markerCore * 1.5 * scale, 16, 16]}>
              <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={isActive ? 3 : 2}
                transparent
                opacity={isActive ? 0.6 : 0.45}
                depthWrite={false}
              />
            </Sphere>
            <Sphere args={[markerCore * scale, 12, 12]}>
              <meshStandardMaterial
                color="#ffffff"
                emissive={color}
                emissiveIntensity={isActive ? 5 : 3.5}
              />
            </Sphere>
          </group>
        );
      })}
    </group>
  );
}
