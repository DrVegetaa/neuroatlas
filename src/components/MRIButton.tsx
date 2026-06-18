import { UI } from "../theme";
import { useMRIStore } from "../store/useMRIStore";

export function MRIButton() {
  const isOpen = useMRIStore((s) => s.isOpen);
  const open = useMRIStore((s) => s.open);
  const close = useMRIStore((s) => s.close);

  return (
    <button
      onClick={() => (isOpen ? close() : open())}
      aria-pressed={isOpen}
      aria-label="Toggle brain MRI viewer"
      style={{
        position: "fixed",
        top: 24,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 60,
        background: isOpen ? "rgba(95, 168, 211, 0.12)" : "rgba(9, 11, 17, 0.88)",
        border: `1px solid ${isOpen ? UI.accent : UI.panelBorder}`,
        borderRadius: 20,
        padding: "6px 16px",
        display: "flex",
        alignItems: "center",
        gap: 8,
        cursor: "pointer",
        color: UI.text,
        fontSize: 12,
        fontWeight: 600,
        letterSpacing: "0.04em",
        backdropFilter: "blur(8px)",
        transition: "border-color 0.2s, background 0.2s",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      {/* Scan-style icon: a framed rectangle with two horizontal lines. */}
      <svg
        width="14"
        height="14"
        viewBox="0 0 16 16"
        fill="none"
        stroke={isOpen ? UI.accent : UI.text}
        strokeWidth="1.4"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="12" height="12" rx="2" />
        <line x1="2" y1="6.5" x2="14" y2="6.5" />
        <line x1="2" y1="10" x2="14" y2="10" />
      </svg>
      Brain MRI
    </button>
  );
}
