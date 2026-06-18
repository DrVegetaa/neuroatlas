import { useEffect, useRef } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useCameraStore } from "../store/useCameraStore";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

export function CameraController() {
  const controls    = useThree((s) => s.controls) as OrbitControlsImpl | null;
  const camera      = useThree((s) => s.camera);
  const scene       = useThree((s) => s.scene);
  const resetSignal = useCameraStore((s) => s.resetSignal);
  const savedRef    = useRef(false);

  // After Bounds has auto-fitted the brain, compute its actual world-space
  // center and lock in a clean front (+Z) view as the saved "home" position.
  // Bounds moves the camera but does NOT update OrbitControls' target vector,
  // so a plain controls.saveState() would capture an inconsistent
  // position/target pair that puts the camera below the brain on reset.
  useEffect(() => {
    if (!controls || savedRef.current) return;
    const id = setTimeout(() => {
      const box    = new THREE.Box3().setFromObject(scene);
      const center = new THREE.Vector3();
      const size   = new THREE.Vector3();
      box.getCenter(center);
      box.getSize(size);

      const fovRad = ((camera as THREE.PerspectiveCamera).fov * Math.PI) / 180;
      const maxDim = Math.max(size.x, size.y, size.z);
      const dist   = (maxDim / 2) / Math.tan(fovRad / 2) * 1.6;

      camera.position.set(center.x, center.y, center.z + dist);
      camera.up.set(0, 1, 0);
      camera.lookAt(center);
      controls.target.copy(center);
      controls.update();

      controls.saveState();
      savedRef.current = true;
    }, 800);
    return () => clearTimeout(id);
  }, [controls, camera, scene]);

  useEffect(() => {
    if (resetSignal > 0 && controls) {
      controls.reset();
      camera.up.set(0, 1, 0);
      camera.updateProjectionMatrix();
    }
  }, [resetSignal, controls, camera]);

  return null;
}
