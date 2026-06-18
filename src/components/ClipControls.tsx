import { ClipMode, useClipStore } from "../store/useClipStore";
import { UI } from "../theme";

const MODES: { id: ClipMode; label: string; title: string }[] = [
  { id: "none",     label: "Full",      title: "Show whole brain" },
  { id: "axial",    label: "Axial",     title: "Horizontal cut (superior/inferior)" },
  { id: "sagittal", label: "Sagittal",  title: "Left/right cut through midline" },
  { id: "coronal",  label: "Coronal",   title: "Front/back cut" },
];

export function ClipControls() {
  const mode   = useClipStore((s) => s.mode);
  const offset = useClipStore((s) => s.offset);
  const setMode   = useClipStore((s) => s.setMode);
  const setOffset = useClipStore((s) => s.setOffset);

  return (
    <div
      style={{
        position: "absolute",
        bottom: 28,
        left: 24,
        transform: "none",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 10,
        fontFamily: "system-ui, sans-serif",
        userSelect: "none",
      }}
    >
      {/* Mode buttons */}
      <div style={{ display: "flex", gap: 8 }}>
        {MODES.map(({ id, label, title }) => {
          const active = mode === id;
          return (
            <button
              key={id}
              title={title}
              onClick={() => setMode(id)}
              style={{
                padding: "6px 14px",
                borderRadius: 20,
                border: active ? `2px solid ${UI.accent}` : `2px solid ${UI.tileBorder}`,
                background: active ? UI.accent : UI.panelBg,
                color: active ? "#0a0e14" : UI.text,
                fontWeight: active ? 700 : 400,
                fontSize: 13,
                cursor: "pointer",
                backdropFilter: "blur(6px)",
                transition: "all 0.15s",
              }}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Slice slider — only shown when a cut mode is active */}
      {mode !== "none" && (
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 12, color: UI.textSub, width: 32, textAlign: "right" }}>
            {offset < 0 ? offset.toFixed(2) : `+${offset.toFixed(2)}`}
          </span>
          <input
            type="range"
            min={-1}
            max={1}
            step={0.01}
            value={offset}
            onChange={(e) => setOffset(parseFloat(e.target.value))}
            style={{ width: 220, accentColor: UI.accent, cursor: "pointer" }}
          />
        </div>
      )}
    </div>
  );
}
