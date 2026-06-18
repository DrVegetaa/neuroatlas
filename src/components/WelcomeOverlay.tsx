import { UI } from "../theme";

interface WelcomeOverlayProps {
  onDone: () => void;
}

// Each feature tile is described by data so the three render identically.
const FEATURES = [
  {
    title: "37 Brain Regions",
    body: "Click any structure to explore its anatomy and clinical significance.",
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none"
        stroke={UI.accent} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="16" rx="5" />
        <path d="M6 12c2-2 4 2 6 0s4-2 6 0" />
      </svg>
    ),
  },
  {
    title: "26 Neural Pathways",
    body: "Trace dopamine, memory, vision and language circuits through the 3D model.",
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none"
        stroke={UI.accent} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 7c5 0 5 4 9 4s4-4 9-4" />
        <path d="M3 12c5 0 5 4 9 4s4-4 9-4" />
        <path d="M3 17c5 0 5 0 9 0s4 0 9 0" />
      </svg>
    ),
  },
  {
    title: "Disease & Stroke",
    body: "Visualise 7 neurological diseases and simulate vessel-territory strokes.",
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none"
        stroke={UI.accent} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="4" width="16" height="5" rx="1.5" />
        <rect x="4" y="10" width="16" height="5" rx="1.5" />
        <rect x="4" y="16" width="16" height="4" rx="1.5" />
      </svg>
    ),
  },
];

export function WelcomeOverlay({ onDone }: WelcomeOverlayProps) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 140,
        background: "rgba(9, 11, 17, 0.97)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <div
        style={{
          maxWidth: 520,
          padding: "40px 36px",
          background: "rgba(255, 255, 255, 0.03)",
          border: `1px solid ${UI.panelBorder}`,
          borderRadius: 16,
          boxShadow: "0 16px 60px rgba(0, 0, 0, 0.6)",
        }}
      >
        {/* Wordmark */}
        <div
          style={{
            fontSize: 26,
            letterSpacing: "0.12em",
            color: UI.text,
            textAlign: "center",
          }}
        >
          Neuro<span style={{ color: UI.accent }}>Atlas</span>
        </div>

        {/* Subtitle */}
        <div
          style={{
            color: UI.textSub,
            fontSize: 14,
            textAlign: "center",
            marginTop: 8,
            marginBottom: 32,
          }}
        >
          Explore the human brain in three dimensions
        </div>

        {/* Feature tiles */}
        <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
          {FEATURES.map((f) => (
            <div
              key={f.title}
              style={{
                width: 150,
                background: "rgba(255, 255, 255, 0.04)",
                border: `1px solid ${UI.tileBorder}`,
                borderRadius: 10,
                padding: "16px 14px",
                textAlign: "center",
              }}
            >
              {f.icon}
              <div
                style={{
                  color: UI.text,
                  fontSize: 13,
                  fontWeight: 700,
                  margin: "10px 0 6px",
                }}
              >
                {f.title}
              </div>
              <div style={{ color: UI.textSub, fontSize: 11, lineHeight: 1.55 }}>
                {f.body}
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <button
          onClick={onDone}
          style={{
            width: "100%",
            marginTop: 28,
            padding: 12,
            background: UI.accent,
            border: "none",
            borderRadius: 8,
            color: "rgb(9, 11, 17)",
            fontSize: 14,
            fontWeight: 700,
            cursor: "pointer",
            letterSpacing: "0.04em",
          }}
        >
          Start Exploring
        </button>
      </div>
    </div>
  );
}
