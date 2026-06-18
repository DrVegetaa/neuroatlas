import { UI } from "../theme";

interface MobileGateProps {
  onContinue: () => void;
}

export function MobileGate({ onContinue }: MobileGateProps) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 300,
        background: "rgb(9, 11, 17)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "system-ui, sans-serif",
        padding: 24,
      }}
    >
      {/* Desktop/mobile icon: two overlapping screens */}
      <svg
        width="64"
        height="64"
        viewBox="0 0 24 24"
        fill="none"
        stroke={UI.accent}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ marginBottom: 24 }}
      >
        <rect x="2" y="4" width="15" height="11" rx="1.5" />
        <path d="M2 18h13" />
        <rect x="15" y="9" width="7" height="11" rx="1.5" />
      </svg>

      <div style={{ color: UI.text, fontSize: 20, marginBottom: 12 }}>
        NeuroAtlas — Best on Desktop
      </div>

      <div
        style={{
          color: UI.textSub,
          fontSize: 13,
          maxWidth: 340,
          textAlign: "center",
          lineHeight: 1.6,
          marginBottom: 28,
        }}
      >
        The 3D brain requires a desktop browser with a mouse for the best
        experience. On a phone or small screen, some features may not work as
        intended.
      </div>

      {/* Primary: outlined, sky-blue border (informational — no action needed
          beyond reopening the URL on desktop). */}
      <div
        style={{
          width: "100%",
          maxWidth: 280,
          padding: "12px",
          marginBottom: 16,
          borderRadius: 8,
          border: `1px solid ${UI.accent}`,
          background: "transparent",
          color: UI.text,
          fontSize: 14,
          fontWeight: 700,
          textAlign: "center",
          letterSpacing: "0.04em",
        }}
      >
        Open on Desktop
      </div>

      {/* Secondary: continue anyway */}
      <button
        onClick={onContinue}
        style={{
          background: "none",
          border: "none",
          color: UI.textSub,
          fontSize: 12,
          textDecoration: "underline",
          cursor: "pointer",
        }}
      >
        Continue Anyway
      </button>
    </div>
  );
}
