import { useEffect, useState } from "react";
import { diseases } from "../data/diseases";
import { useDiseaseStore } from "../store/useDiseaseStore";
import { UI } from "../theme";

// Convert a hex colour to an rgba() string at the given alpha, so the active
// pill can use the disease colour at 85% opacity without hard-coding values.
function hexToRgba(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function DiseaseBar() {
  const activeDiseaseId = useDiseaseStore((s) => s.activeDiseaseId);
  const setDisease = useDiseaseStore((s) => s.setDisease);

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  // Drives the slide-up entry animation: start translated down, then settle
  // into place one tick after mount.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div
      style={{
        position: "fixed",
        bottom: 24,
        left: "50%",
        transform: `translateX(-50%) translateY(${mounted ? 0 : 80}px)`,
        opacity: mounted ? 1 : 0,
        transition: "transform 0.5s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.5s ease",
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "10px 14px",
        borderRadius: 40,
        background: UI.panelBg,
        border: `1px solid ${UI.panelBorder}`, // thin sky-blue border
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
        boxShadow: "0 8px 32px rgba(0, 0, 0, 0.5)",
        zIndex: 50,
        fontFamily: "system-ui, sans-serif",
      }}
    >
      {diseases.map((d) => {
        const isActive = d.id === activeDiseaseId;
        const isHovered = d.id === hoveredId;
        return (
          <button
            key={d.id}
            onClick={() => setDisease(isActive ? null : d.id)}
            onMouseEnter={() => setHoveredId(d.id)}
            onMouseLeave={() => setHoveredId(null)}
            title={d.name}
            style={{
              cursor: "pointer",
              border: "none",
              borderLeft: `3px solid ${d.colour}`,
              borderRadius: 20,
              padding: "8px 16px",
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: 0.5,
              color: "#FFFFFF",
              background: isActive
                ? hexToRgba(d.colour, 0.85)
                : UI.tileIdle,
              // Active pill scales up; hover gives a subtle brightness lift.
              transform: isActive ? "scale(1.08)" : "scale(1)",
              filter: isHovered && !isActive ? "brightness(1.4)" : "none",
              transition: "transform 0.2s ease, background 0.2s ease, filter 0.2s ease",
              outline: "none",
            }}
          >
            {d.shortName}
          </button>
        );
      })}

      {/* The × clear button only appears once a disease is active. */}
      {activeDiseaseId && (
        <button
          onClick={() => setDisease(null)}
          title="Close disease view"
          style={{
            cursor: "pointer",
            marginLeft: 4,
            width: 28,
            height: 28,
            borderRadius: "50%",
            border: "1px solid rgba(255, 255, 255, 0.2)",
            background: "rgba(255, 255, 255, 0.06)",
            color: "rgba(255, 255, 255, 0.8)",
            fontSize: 16,
            lineHeight: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "background 0.2s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(255, 255, 255, 0.16)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "rgba(255, 255, 255, 0.06)";
          }}
        >
          ×
        </button>
      )}
    </div>
  );
}
