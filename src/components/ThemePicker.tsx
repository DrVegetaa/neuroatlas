import { useState } from "react";
import { UI } from "../theme";

export const THEMES = [
  {
    id:         "void",
    label:      "Void",
    background: "#06090e",
    swatch:     "#06090e",
  },
  {
    id:         "deep-space",
    label:      "Deep Space",
    background: "radial-gradient(ellipse at 25% 35%, #0d1f3c 0%, #050b18 65%, #030509 100%)",
    swatch:     "radial-gradient(circle at 35% 35%, #1e4a8a, #050b18)",
  },
  {
    id:         "nebula",
    label:      "Nebula",
    background: "radial-gradient(ellipse at 68% 38%, #210936 0%, #0c051a 60%, #050308 100%)",
    swatch:     "radial-gradient(circle at 65% 35%, #5a1ea0, #0c051a)",
  },
  {
    id:         "bioluminescence",
    label:      "Bioluminescence",
    background: "radial-gradient(ellipse at 42% 52%, #04301c 0%, #071510 65%, #040909 100%)",
    swatch:     "radial-gradient(circle at 42% 52%, #0e7a46, #071510)",
  },
] as const;

export type ThemeId = typeof THEMES[number]["id"];

export function ThemePicker({
  current,
  onChange,
}: {
  current: ThemeId;
  onChange: (id: ThemeId) => void;
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <div
      style={{
        position: "fixed",
        bottom: 44,
        right: 16,
        zIndex: 50,
        display: "flex",
        alignItems: "center",
        gap: 7,
        fontFamily: "system-ui, sans-serif",
      }}
    >
      {THEMES.map((theme) => {
        const isActive  = theme.id === current;
        const isHovered = theme.id === hoveredId;
        return (
          <div key={theme.id} style={{ position: "relative" }}>
            {/* Tooltip */}
            {isHovered && (
              <div style={{
                position: "absolute",
                bottom: "calc(100% + 6px)",
                left: "50%",
                transform: "translateX(-50%)",
                background: UI.panelBg,
                border: `1px solid ${UI.panelBorder}`,
                borderRadius: 4,
                padding: "3px 8px",
                fontSize: 10,
                color: UI.text,
                whiteSpace: "nowrap",
                pointerEvents: "none",
                boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
              }}>
                {theme.label}
              </div>
            )}
            {/* Swatch */}
            <button
              title={theme.label}
              onClick={() => onChange(theme.id)}
              onMouseEnter={() => setHoveredId(theme.id)}
              onMouseLeave={() => setHoveredId(null)}
              style={{
                width:        22,
                height:       22,
                borderRadius: "50%",
                background:   theme.swatch,
                border:       isActive
                  ? "2px solid rgba(255,255,255,0.85)"
                  : "2px solid rgba(255,255,255,0.18)",
                cursor:       "pointer",
                padding:      0,
                outline:      "none",
                boxShadow:    isActive
                  ? "0 0 0 1px rgba(255,255,255,0.25), 0 2px 8px rgba(0,0,0,0.6)"
                  : "0 2px 6px rgba(0,0,0,0.5)",
                transform:    isActive || isHovered ? "scale(1.18)" : "scale(1)",
                transition:   "transform 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease",
              }}
            />
          </div>
        );
      })}
    </div>
  );
}
