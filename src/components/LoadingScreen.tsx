import { useEffect, useState } from "react";
import { useProgress } from "@react-three/drei";
import { UI } from "../theme";

export function LoadingScreen() {
  const { progress, active } = useProgress();

  // `done` lets the fade-out transition play before we unmount. We flip it
  // shortly after loading completes, wait for the 0.4s CSS opacity transition,
  // then return null.
  const [done, setDone] = useState(false);
  const [hidden, setHidden] = useState(false);

  const finished = !active && progress >= 100;

  useEffect(() => {
    if (!finished) return;
    // Trigger the fade...
    const fadeTimer = setTimeout(() => setDone(true), 200);
    // ...then unmount after the fade has played (0.4s transition + buffer).
    const unmountTimer = setTimeout(() => setHidden(true), 800);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(unmountTimer);
    };
  }, [finished]);

  if (hidden) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        background: "rgb(9, 11, 17)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 14,
        opacity: done ? 0 : 1,
        transition: "opacity 0.4s ease",
        pointerEvents: done ? "none" : "auto",
      }}
    >
      {/* Wordmark — "Neuro" in primary text, "Atlas" in the accent colour. */}
      <div
        style={{
          fontSize: 22,
          letterSpacing: "0.15em",
          color: UI.text,
          fontWeight: 600,
        }}
      >
        Neuro<span style={{ color: UI.accent }}>Atlas</span>
      </div>

      <div style={{ fontSize: 12, color: UI.textSub, letterSpacing: "0.04em" }}>
        Interactive 3D Brain Atlas
      </div>

      {/* Progress bar: track + animated fill. */}
      <div
        style={{
          width: 280,
          height: 3,
          background: UI.tileBorder,
          borderRadius: 2,
          overflow: "hidden",
          marginTop: 8,
        }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: "100%",
            background: UI.accent,
            borderRadius: 2,
            transition: "width 0.25s ease",
            animation: done ? "none" : "barPulse 1.8s ease-in-out infinite",
          }}
        />
      </div>

      <div style={{ fontSize: 11, color: UI.textSub }}>
        Loading brain model… {Math.round(progress)}%
      </div>
    </div>
  );
}
