import { UI } from "../theme";

interface Props {
  onVerified: (isMinor: boolean) => void;
}

export function AgeGate({ onVerified }: Props) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Age verification"
      style={{
        position: "fixed", inset: 0, zIndex: 160,
        background: "rgba(9,11,17,0.98)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: 20,
      }}
    >
      <div style={{
        maxWidth: 400, width: "100%",
        padding: "32px 32px 28px",
        background: "rgba(255,255,255,0.04)",
        border: `1px solid ${UI.panelBorder}`,
        borderRadius: 12,
        fontFamily: "system-ui, sans-serif",
        textAlign: "center",
      }}>
        {/* Logo */}
        <div style={{
          fontSize: 18, letterSpacing: "0.15em", color: UI.text,
          fontWeight: 600, marginBottom: 24,
        }}>
          Neuro<span style={{ color: UI.accent }}>Atlas</span>
        </div>

        {/* Icon */}
        <div style={{
          width: 52, height: 52, borderRadius: "50%",
          background: UI.accent + "18",
          border: `1px solid ${UI.accent}40`,
          display: "flex", alignItems: "center", justifyContent: "center",
          margin: "0 auto 20px",
          fontSize: 24,
        }}>
          🎓
        </div>

        <h2 style={{
          fontSize: 17, fontWeight: 700, color: UI.text,
          margin: "0 0 10px",
        }}>
          Before you begin
        </h2>

        <p style={{
          fontSize: 13, color: UI.textSub, lineHeight: 1.65,
          margin: "0 0 28px",
        }}>
          NeuroAtlas is an educational tool recommended for users aged 13 and older.
          Users under 13 should use this site with a parent or guardian's supervision.
        </p>

        {/* Primary CTA */}
        <button
          onClick={() => onVerified(false)}
          style={{
            width: "100%", padding: "12px 0",
            marginBottom: 10,
            background: UI.accent, border: "none", borderRadius: 8,
            color: "rgb(9,11,17)",
            fontWeight: 700, fontSize: 14,
            cursor: "pointer", transition: "opacity 0.15s",
          }}
        >
          I am 13 or older — Continue
        </button>

        {/* Under-13 option */}
        <button
          onClick={() => onVerified(true)}
          style={{
            width: "100%", padding: "10px 0",
            background: "none",
            border: `1px solid ${UI.panelBorder}`,
            borderRadius: 8,
            color: UI.textSub,
            fontSize: 12, fontWeight: 500,
            cursor: "pointer", transition: "border-color 0.15s, color 0.15s",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = UI.accent + "80";
            e.currentTarget.style.color = UI.text;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = UI.panelBorder;
            e.currentTarget.style.color = UI.textSub;
          }}
        >
          I am under 13 — Continue with supervision
        </button>

        <p style={{
          fontSize: 10, color: UI.textSub, opacity: 0.6,
          margin: "16px 0 0", lineHeight: 1.5,
        }}>
          This site is for educational use only. It is not a medical device and
          does not provide clinical advice.
        </p>
      </div>
    </div>
  );
}
