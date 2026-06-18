import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Html, Bounds } from "@react-three/drei";
import { Brain } from "./Brain";
import { ClipManager } from "./ClipManager";
import { PathwayLayer } from "./PathwayLayer";
import { CameraController } from "./CameraController";
import { useBrainStore } from "../store/useBrainStore";

function Loader() {
  return (
    <Html center>
      <div style={{ color: "#888", fontFamily: "system-ui, sans-serif" }}>
        Loading brain…
      </div>
    </Html>
  );
}

export function Scene() {
  const clearSelection = useBrainStore((s) => s.clearSelection);

  return (
    <Canvas
      camera={{ fov: 45 }}
      gl={{ alpha: true }}
      aria-label="Interactive 3D brain anatomy model. Use the Info Panel on the left to explore brain regions by name and function."
      onPointerMissed={() => clearSelection()}
    >
      {/* Lighting: a soft ambient fill plus one directional "sun" so the
          ivory surface reads as 3D rather than flat. */}
      <ambientLight intensity={0.7} />
      <directionalLight position={[5, 5, 5]} intensity={1.2} />
      <directionalLight position={[-5, -2, -5]} intensity={0.4} />

      {/* Suspense shows the loader until the GLB finishes downloading. */}
      <Suspense fallback={<Loader />}>
        {/* Bounds auto-fits the camera to the brain regardless of model scale/units */}
        <Bounds fit clip>
          <Brain />
        </Bounds>
        <PathwayLayer />
        <CameraController />
        <ClipManager />
      </Suspense>

      <OrbitControls makeDefault />
    </Canvas>
  );
}
