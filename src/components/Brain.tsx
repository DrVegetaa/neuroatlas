import { useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { ThreeEvent, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { anatomyData } from "../data/structures";
import { useBrainStore } from "../store/useBrainStore";
import { usePathwayStore } from "../store/usePathwayStore";
import { useLesionStore } from "../store/useLesionStore";
import { COLORS } from "../theme";

const MODEL_URL = "/models/brain.glb";

// Visual tuning constants for the selection feedback
const EMISSIVE_SELECTED = 0.55; // strong amber glow on the clicked region
const EMISSIVE_HOVER    = 0.22; // faint glow on whatever the pointer is over
const EMISSIVE_OFF      = 0.0;  // no glow

// When something is selected, every OTHER region dims so the chosen one pops.
const OPACITY_DIMMED = 0.35;
const OPACITY_FULL   = 1.0;

// While a pathway is active the whole brain fades to a near-transparent "X-ray"
// so the pathway lines running through the interior remain visible.
const OPACITY_XRAY   = 0.15;

const LERP_SPEED = 10; // higher = snappier transitions; ~10 feels smooth but responsive

// Reusable colors (created once, never per-frame, to avoid GC churn).
const COLOR_TISSUE    = new THREE.Color(COLORS.brainTissue);
const COLOR_HIGHLIGHT = new THREE.Color(COLORS.highlight);
const COLOR_HOVER     = new THREE.Color(COLORS.hoverTint);

// Stroke-simulator lesion visuals: necrotic core (dark brownish-red) and penumbra (pale amber — tissue at risk)
const COLOR_LESION     = new THREE.Color("#5C1A1A");
const COLOR_PENUMBRA   = new THREE.Color("#8B6914");
const OPACITY_LESION   = 0.9;
const OPACITY_PENUMBRA = 0.55;
const EMISSIVE_LESION   = 0.4; // subtle dark-red glow on the core
const EMISSIVE_PENUMBRA = 0.1; // very faint glow on at-risk tissue

export function Brain() {
  const { scene } = useGLTF(MODEL_URL);

  const setHovered      = useBrainStore((s) => s.setHovered);
  const select          = useBrainStore((s) => s.select);
  const activePathwayId = usePathwayStore((s) => s.activePathwayId);

  // Clone a MeshStandardMaterial for every mesh exactly once on load.
  const matMap = useMemo(() => {
    const map = new Map<string, THREE.MeshStandardMaterial>();
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      const isSelectable = mesh.name in anatomyData;
      const mat = new THREE.MeshStandardMaterial({
        color: COLORS.brainTissue,
        roughness: isSelectable ? 0.6 : 0.75,
        metalness: 0,
        emissive: COLORS.highlight,
        emissiveIntensity: 0,
        transparent: true,
        opacity: 1,
      });
      mesh.material = mat;
      map.set(mesh.name, mat);
      // Fill/filler meshes (not in anatomyData) are click-through so the
      // selectable regions underneath them remain reachable.
      if (!isSelectable) {
        mesh.raycast = () => {};
      }
    });
    return map;
  }, [scene]);

  useFrame((_, delta) => {
    const t = Math.min(delta * LERP_SPEED, 1); // clamp so a long frame can't overshoot
    const { hoveredId: hov, selectedId: sel } = useBrainStore.getState();
    // Read the LIVE pathway state too — when a pathway is active it overrides the
    // normal hover/select feedback so the lines stay visible through the tissue.
    const { activePathwayId } = usePathwayStore.getState();
    // Read the LIVE lesion state — a simulated stroke overrides hover/select on
    // the affected meshes (core + penumbra) but leaves everything else normal.
    const { lesionRegionId, penumbraIds } = useLesionStore.getState();
    const pathwayActive   = activePathwayId !== null;
    const someoneSelected = sel !== null;
    const strokeActive    = lesionRegionId !== null;

    matMap.forEach((mat, name) => {
      const isSelected = name === sel;
      const isHovered  = name === hov;

      // Stroke takes top priority on the meshes it affects
      const isLesionCore = strokeActive && name === lesionRegionId;
      // Penumbra = only anatomically adjacent regions within the same vessel
      // territory, pre-computed by useLesionStore at stroke time. This reflects
      // clinical reality: the penumbra is a thin border zone, not the full territory.
      const isPenumbra   = strokeActive && !isLesionCore && penumbraIds.has(name);

      let targetEmissive: number;
      let targetColor: THREE.Color;
      let targetEmissiveColor: THREE.Color;
      let targetOpacity: number;

      if (isLesionCore) {
        targetEmissive = EMISSIVE_LESION;
        targetColor = COLOR_LESION;
        targetEmissiveColor = COLOR_LESION; // dark-red glow, not amber
        targetOpacity = OPACITY_LESION;
      } else if (isPenumbra) {
        targetEmissive = EMISSIVE_PENUMBRA;
        targetColor = COLOR_PENUMBRA;
        targetEmissiveColor = COLOR_PENUMBRA;
        targetOpacity = OPACITY_PENUMBRA;
      } else {
        // Normal feedback (pathway > selection > hover)
        // While a pathway is active: kill all glow and fade every mesh to X-ray.
        targetEmissive = pathwayActive ? EMISSIVE_OFF
                       : isSelected     ? EMISSIVE_SELECTED
                       : isHovered      ? EMISSIVE_HOVER
                       :                  EMISSIVE_OFF;
        targetColor = isSelected ? COLOR_HIGHLIGHT
                    : isHovered  ? COLOR_HOVER
                    : COLOR_TISSUE;
        targetEmissiveColor = COLOR_HIGHLIGHT; // the original fixed amber glow
        // Opacity priority: pathway X-ray > selection dim > full.
        targetOpacity = pathwayActive
          ? OPACITY_XRAY
          : (someoneSelected && !isSelected) ? OPACITY_DIMMED : OPACITY_FULL;
      }

      mat.emissiveIntensity = THREE.MathUtils.lerp(mat.emissiveIntensity, targetEmissive, t);
      mat.opacity           = THREE.MathUtils.lerp(mat.opacity, targetOpacity, t);
      mat.color.lerp(targetColor, t);
      mat.emissive.lerp(targetEmissiveColor, t);
    });
  });

  // When a pathway is active, disable raycasting on every brain mesh so pointer
  // events pass through to the glowing node markers underneath.
  // Deleting the instance override restores the prototype raycast on deactivation.
  useEffect(() => {
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      if (activePathwayId) {
        mesh.raycast = () => {};
      } else {
        delete (mesh as any).raycast;
      }
    });
    // Ensure cursor resets if pathway activates while hovering.
    if (activePathwayId) {
      setHovered(null);
      document.body.style.cursor = "auto";
    }
  }, [scene, activePathwayId, setHovered]);

  // Z-Anatomy exports with anterior at +Y in Blender → GLTF -Z → occipital faces
  // the camera. Rotate 180° around Y so the frontal lobe faces the viewer.
  return (
    <group rotation={[0, Math.PI, 0]}>
      <primitive
        object={scene}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          const name = (e.object as THREE.Mesh).name;
          if (anatomyData[name]) {
            e.stopPropagation();
            select(name);
          }
        }}
        onContextMenu={(e: ThreeEvent<MouseEvent>) => {
          const name = (e.object as THREE.Mesh).name;
          if (!anatomyData[name]) return;
          e.stopPropagation();
          e.nativeEvent.preventDefault();
          useLesionStore.getState().openContextMenu({
            x: e.nativeEvent.clientX,
            y: e.nativeEvent.clientY,
            regionId: name,
          });
        }}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => {
          const name = (e.object as THREE.Mesh).name;
          if (anatomyData[name]) {
            e.stopPropagation();
            setHovered(name);
            document.body.style.cursor = "pointer";
          } else {
            setHovered(null);
            document.body.style.cursor = "auto";
          }
        }}
        onPointerOut={() => {
          setHovered(null);
          document.body.style.cursor = "auto";
        }}
      />
    </group>
  );
}

useGLTF.preload(MODEL_URL);
