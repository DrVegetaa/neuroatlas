import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Html, Bounds, Line, Sphere, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { Disease, RegionPathology, DiseaseStage } from "../data/diseases";
import { regionsForStage } from "../data/diseases";
import { pathwayMap } from "../data/pathways";

const MODEL_URL = "/models/brain.glb";
const LERP_SPEED = 6;

const COLOR_BASE    = new THREE.Color("#B8B0A5");
const EMISSIVE_BASE = new THREE.Color("#000000");

const EFFECT_VISUALS: Record<
  RegionPathology["effect"],
  { color: THREE.Color; emissive: THREE.Color; base: number; amp: number; freq: number }
> = {
  atrophy:       { color: new THREE.Color("#6B5F50"), emissive: new THREE.Color("#3A3028"), base: 0.08, amp: 0.06, freq: 0.8  },
  hyperactivity: { color: new THREE.Color("#CC2200"), emissive: new THREE.Color("#FF3300"), base: 0.35, amp: 0.30, freq: 3.5  },
  hypoactivity:  { color: new THREE.Color("#3A6080"), emissive: new THREE.Color("#1A4060"), base: 0.06, amp: 0.05, freq: 1.2  },
  degeneration:  { color: new THREE.Color("#8B4010"), emissive: new THREE.Color("#C05010"), base: 0.20, amp: 0.15, freq: 1.8  },
};

const STAGE_INTENSITY: Record<DiseaseStage, number> = { 1: 0.5, 2: 0.75, 3: 1.0 };

function Loader() {
  return (
    <Html center>
      <div style={{ color: "#666", fontFamily: "system-ui, sans-serif", fontSize: 12 }}>Loading…</div>
    </Html>
  );
}

// 1. Clip applied to this Canvas's renderer only
function DiseaseClipManager({
  autoClip,
}: {
  autoClip?: { mode: "axial" | "sagittal" | "coronal"; offset: number };
}) {
  const { gl } = useThree();
  const { scene } = useGLTF(MODEL_URL);

  const { center, size } = useMemo(() => {
    scene.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(scene);
    return { center: box.getCenter(new THREE.Vector3()), size: box.getSize(new THREE.Vector3()) };
  }, [scene]);

  useEffect(() => {
    if (!autoClip) { gl.clippingPlanes = []; return; }
    const plane = new THREE.Plane();
    switch (autoClip.mode) {
      case "axial":    plane.normal.set(0, -1, 0); plane.constant = center.y + autoClip.offset * (size.y / 2); break;
      case "sagittal": plane.normal.set(-1, 0, 0); plane.constant = center.x + autoClip.offset * (size.x / 2); break;
      case "coronal":  plane.normal.set(0, 0, -1); plane.constant = center.z + autoClip.offset * (size.z / 2); break;
    }
    gl.clippingPlanes = [plane];
    return () => { gl.clippingPlanes = []; };
  }, [autoClip, gl, center, size]);

  return null;
}

// 2. Pathway lines with full visual treatment
function DiseasePathwayLines({
  relatedPathwayIds,
  centroids,
}: {
  relatedPathwayIds: string[];
  centroids: Map<string, THREE.Vector3>;
}) {
  // Refs for each base tube and pulse line — needed to set depthTest=false
  // after drei creates their internal materials.
  const baseRefs  = useRef<Map<string, THREE.Line>>(new Map());
  const pulseRefs = useRef<Map<string, THREE.Line>>(new Map());

  const pathwayData = useMemo(() => {
    return relatedPathwayIds.flatMap((id) => {
      const pathway = pathwayMap[id];
      if (!pathway) return [];
      const pts: THREE.Vector3[] = [];
      const nodePts: THREE.Vector3[] = [];
      for (const node of pathway.nodes) {
        const c = centroids.get(node.id);
        if (c) { pts.push(c.clone()); nodePts.push(c.clone()); }
      }
      if (pts.length < 2) return [];
      const curve   = new THREE.CatmullRomCurve3(pts, false, "centripetal", 0.5);
      const length  = curve.getLength();
      return [{ id, color: pathway.color, points: curve.getPoints(150), length, nodePts }];
    });
  }, [relatedPathwayIds, centroids]);

  // Force depthTest=false on both line materials so they always render on top
  // of the brain mesh regardless of depth buffer state.
  useEffect(() => {
    baseRefs.current.forEach((ref) => {
      if ((ref as any)?.material) (ref as any).material.depthTest = false;
    });
    pulseRefs.current.forEach((ref) => {
      if ((ref as any)?.material) (ref as any).material.depthTest = false;
    });
  }, [pathwayData]);

  // Advance each pulse's dashOffset every frame — creates travelling signal.
  useFrame((_, delta) => {
    pulseRefs.current.forEach((ref) => {
      if ((ref as any)?.material) {
        (ref as any).material.dashOffset -= delta * 0.45;
      }
    });
  });

  if (pathwayData.length === 0) return null;

  return (
    <group renderOrder={999}>
      {pathwayData.map(({ id, color, points, length, nodePts }) => {
        const dashSize   = length * 0.22;
        const gapSize    = length * 0.78;
        const markerCore = length * 0.022;
        const markerHalo = length * 0.048;

        return (
          <group key={id}>
            {/* Base tube */}
            <Line
              ref={(r: any) => { if (r) baseRefs.current.set(id, r); }}
              points={points}
              color={color}
              lineWidth={4}
              transparent
              opacity={0.45}
            />
            {/* Travelling white pulse */}
            <Line
              ref={(r: any) => { if (r) pulseRefs.current.set(id, r); }}
              points={points}
              color="#ffffff"
              lineWidth={6}
              dashed
              dashSize={dashSize}
              gapSize={gapSize}
            />
            {/* Node spheres at each waypoint */}
            {nodePts.map((pos, i) => (
              <group key={i} position={pos}>
                {/* Outer halo */}
                <Sphere args={[markerHalo, 14, 14]}>
                  <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.8} transparent opacity={0.12} depthWrite={false} />
                </Sphere>
                {/* Solid core */}
                <Sphere args={[markerCore, 10, 10]}>
                  <meshStandardMaterial color="#ffffff" emissive={color} emissiveIntensity={2} />
                </Sphere>
              </group>
            ))}
          </group>
        );
      })}
    </group>
  );
}

// 3. Animated disease brain model
function DiseaseModel({
  disease,
  stage,
  hasPathways,
}: {
  disease: Disease;
  stage: DiseaseStage;
  hasPathways: boolean;
}) {
  const { scene: original } = useGLTF(MODEL_URL);
  const scene = useMemo(() => original.clone(true), [original]);

  const matMap = useMemo(() => {
    const map = new Map<string, THREE.MeshStandardMaterial>();
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      const mat = new THREE.MeshStandardMaterial({
        color: COLOR_BASE.clone(),
        roughness: 0.65,
        metalness: 0,
        emissive: EMISSIVE_BASE.clone(),
        emissiveIntensity: 0,
        transparent: true,   // required so we can dim unaffected tissue
        opacity: 1,
      });
      mesh.material = mat;
      map.set(mesh.name, mat);
    });
    return map;
  }, [scene]);

  const centroids = useMemo(() => {
    const map = new Map<string, THREE.Vector3>();
    scene.updateMatrixWorld(true);
    scene.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      const box = new THREE.Box3().setFromObject(obj);
      map.set(obj.name, box.getCenter(new THREE.Vector3()));
    });
    return map;
  }, [scene]);

  const activeMap = useMemo(() => {
    const m = new Map<string, RegionPathology>();
    for (const r of regionsForStage(disease, stage)) m.set(r.regionId, r);
    return m;
  }, [disease, stage]);

  const stageMul = STAGE_INTENSITY[stage];

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const k = Math.min(delta * LERP_SPEED, 1);

    matMap.forEach((mat, name) => {
      const region = activeMap.get(name);

      let targetColor: THREE.Color;
      let targetEmissiveColor: THREE.Color;
      let targetEmissive: number;
      let targetOpacity: number;

      if (region) {
        const v = EFFECT_VISUALS[region.effect];
        targetColor = v.color;
        targetEmissiveColor = v.emissive;
        const pulse = v.amp * Math.sin(t * v.freq) * region.intensity * stageMul;
        targetEmissive = Math.max(0, v.base + pulse);
        targetOpacity  = 1.0; // diseased regions always fully opaque
      } else {
        targetColor = COLOR_BASE;
        targetEmissiveColor = EMISSIVE_BASE;
        targetEmissive = 0;
        // When pathways are displayed, dim unaffected tissue so lines show through.
        targetOpacity = hasPathways ? 0.40 : 1.0;
      }

      mat.color.lerp(targetColor, k);
      mat.emissive.lerp(targetEmissiveColor, k);
      mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, targetEmissive, k);
      mat.opacity           = THREE.MathUtils.lerp(mat.opacity, targetOpacity, k);
    });
  });

  return (
    <>
      <Bounds fit clip margin={1.1}>
        <primitive object={scene} />
      </Bounds>
      <DiseasePathwayLines
        relatedPathwayIds={disease.relatedPathwayIds}
        centroids={centroids}
      />
    </>
  );
}

// Public export
export function DiseaseBrain({
  disease,
  stage,
  autoClip,
}: {
  disease: Disease;
  stage: DiseaseStage;
  autoClip?: { mode: "axial" | "sagittal" | "coronal"; offset: number };
}) {
  const hasPathways = disease.relatedPathwayIds.length > 0;

  return (
    <Canvas camera={{ fov: 45 }} style={{ background: "#080508" }}>
      <ambientLight intensity={0.3} />
      <directionalLight position={[4, 6, 4]} intensity={0.8} />
      <pointLight position={[0, 0, 6]} intensity={0.6} color={disease.colour} />

      <DiseaseClipManager autoClip={autoClip} />

      <Suspense fallback={<Loader />}>
        <DiseaseModel disease={disease} stage={stage} hasPathways={hasPathways} />
      </Suspense>

      <OrbitControls makeDefault enablePan={false} />
    </Canvas>
  );
}

useGLTF.preload(MODEL_URL);
