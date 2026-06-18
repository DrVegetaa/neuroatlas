import { UI } from "../theme";

// Pure, synchronous check: try to grab a WebGL2 or WebGL context from a throwaway
// canvas. Returns false if neither is available (or if the call throws).
export function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return !!(
      canvas.getContext("webgl2") || canvas.getContext("webgl")
    );
  } catch {
    return false;
  }
}

export function WebGLFallback() {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgb(9,11,17)",
        color: UI.text,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 16,
        padding: 24,
        textAlign: "center",
      }}
    >
      <div
        style={{
          fontSize: 22,
          letterSpacing: "0.15em",
          fontWeight: 600,
        }}
      >
        Neuro<span style={{ color: UI.accent }}>Atlas</span>
      </div>

      {/* Simple SVG brain-ish glyph (two stacked rounded lobes) — no emoji. */}
      <svg
        width="56"
        height="56"
        viewBox="0 0 56 56"
        fill="none"
        stroke={UI.accent}
        strokeWidth="2"
        aria-hidden="true"
      >
        <circle cx="20" cy="28" r="14" />
        <circle cx="36" cy="28" r="14" />
        <line x1="28" y1="14" x2="28" y2="42" />
      </svg>

      <h1 style={{ fontSize: 20, margin: 0, fontWeight: 600 }}>
        3D Graphics Not Available
      </h1>

      <div
        style={{
          fontSize: 13,
          color: UI.textSub,
          lineHeight: 1.65,
          maxWidth: 380,
        }}
      >
        <p style={{ margin: "0 0 8px" }}>
          Your browser doesn't support WebGL, which is required to render the 3D
          brain model.
        </p>
        <p style={{ margin: 0 }}>
          Try opening NeuroAtlas in a modern browser:
        </p>
      </div>

      {/* Labelled boxes, not real links — we don't hardcode download URLs. */}
      <div style={{ display: "flex", gap: 12, marginTop: 4 }}>
        {["Chrome", "Firefox"].map((name) => (
          <div
            key={name}
            style={{
              padding: "8px 18px",
              border: `1px solid ${UI.panelBorder}`,
              background: UI.tileIdle,
              color: UI.text,
              borderRadius: 8,
              fontSize: 13,
            }}
          >
            {name}
          </div>
        ))}
      </div>
    </div>
  );
}
