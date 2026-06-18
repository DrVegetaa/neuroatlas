import { useMemo } from "react";
import { Html, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { anatomyData } from "../data/structures";
import { useBrainStore } from "../store/useBrainStore";
import { COLORS } from "../theme";

const MODEL_URL = "/models/brain.glb";

export function StructureLabel() {
  const { scene } = useGLTF(MODEL_URL);
  const selectedId = useBrainStore((s) => s.selectedId);

  // Find the world-space center of the selected mesh so the label sits on it.
  const anchor = useMemo(() => {
    if (!selectedId) return null;
    const mesh = scene.getObjectByName(selectedId) as THREE.Mesh | null;
    if (!mesh) return null;
    const box = new THREE.Box3().setFromObject(mesh);
    const center = new THREE.Vector3();
    box.getCenter(center);
    return center;
  }, [scene, selectedId]);

  if (!selectedId || !anchor) return null;

  const entry = anatomyData[selectedId];
  if (!entry) return null;

  return (
    <Html position={anchor} center distanceFactor={8}>
      <div
        style={{
          background: COLORS.labelBg,
          color: COLORS.labelText,
          padding: "6px 12px",
          borderRadius: "9999px",
          fontFamily: "system-ui, sans-serif",
          fontSize: "14px",
          whiteSpace: "nowrap",
          userSelect: "none",
          pointerEvents: "none", // let clicks pass through to the 3D scene
          boxShadow: "0 2px 8px rgba(0,0,0,0.35)",
        }}
      >
        <span style={{ opacity: 0.7 }}>
          {entry.hierarchy[entry.hierarchy.length - 1]}:
        </span>{" "}
        {entry.name}
      </div>
    </Html>
  );
}
