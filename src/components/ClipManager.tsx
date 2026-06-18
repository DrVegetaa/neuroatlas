import { useEffect, useMemo, useRef } from "react";
import { useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { useClipStore } from "../store/useClipStore";

const MODEL_URL = "/models/brain.glb";

// Sets renderer-level clipping planes so all 123 meshes clip in one GPU call
// instead of re-rendering each material when the slider moves.
export function ClipManager() {
  const { gl } = useThree();
  const clipMode   = useClipStore((s) => s.mode);
  const clipOffset = useClipStore((s) => s.offset);
  const { scene }  = useGLTF(MODEL_URL);

  // Compute brain bounding box once when the model loads.
  const { center, size } = useMemo(() => {
    scene.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(scene);
    return {
      center: box.getCenter(new THREE.Vector3()),
      size:   box.getSize(new THREE.Vector3()),
    };
  }, [scene]);

  const planeRef = useRef(new THREE.Plane());

  useEffect(() => {
    if (clipMode === "none") {
      gl.clippingPlanes = [];
      return;
    }

    const plane = planeRef.current;
    // Map slider (-1→1) to actual world coordinates along the cut axis.
    switch (clipMode) {
      case "axial":
        plane.normal.set(0, -1, 0);
        plane.constant = center.y + clipOffset * (size.y / 2);
        break;
      case "sagittal":
        plane.normal.set(-1, 0, 0);
        plane.constant = center.x + clipOffset * (size.x / 2);
        break;
      case "coronal":
        plane.normal.set(0, 0, -1);
        plane.constant = center.z + clipOffset * (size.z / 2);
        break;
    }

    gl.clippingPlanes = [plane];
  }, [clipMode, clipOffset, gl, center, size]);

  return null;
}
