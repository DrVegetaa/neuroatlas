import { useState } from "react";
import { diseases } from "../data/diseases";
import { useDiseaseStore } from "../store/useDiseaseStore";
import { UI } from "../theme";

type Group = { label: string; ids: string[] };

const GROUPS: Group[] = [
  {
    label: "Neurodegenerative",
    ids: ["alzheimers", "huntingtons", "parkinsons", "als", "ms"],
  },
  {
    label: "Psychiatric",
    ids: ["adhd", "schizophrenia", "depression", "ptsd", "ocd"],
  },
  {
    label: "Trauma & Seizure",
    ids: ["tbi", "epilepsy"],
  },
];

const diseaseMap = Object.fromEntries(diseases.map((d) => [d.id, d]));

export function DiseaseDropdown() {
  const activeDiseaseId = useDiseaseStore((s) => s.activeDiseaseId);
  const setDisease      = useDiseaseStore((s) => s.setDisease);
  const [collapsed, setCollapsed] = useState(true);

  const active = activeDiseaseId ? diseaseMap[activeDiseaseId] : null;

  return (
    <div style={{
      width: 272,
      display: "flex",
      flexDirection: "column",
      fontFamily: "system-ui, sans-serif",
      userSelect: "none",
    }}>
      {/* ── Header ── */}
      <div style={{
        background: UI.panelBg,
        backdropFilter: "blur(14px)",
        borderRight: `3px solid ${UI.panelBorder}`,
        borderRadius: "8px 0 0 8px",
        padding: "10px 14px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        boxShadow: "0 4px 28px rgba(0,0,0,0.6)",
        flexShrink: 0,
      }}>
        <div>
          <div style={{
            fontSize: 10, letterSpacing: "0.1em",
            textTransform: "uppercase", color: UI.accent, marginBottom: 2,
          }}>
            Disease Viewer
          </div>
          <div style={{ fontSize: 14, fontWeight: 700, color: UI.text }}>
            {active ? active.name : "Select a disease"}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {active && (
            <button
              onClick={() => setDisease(null)}
              title="Clear selection"
              style={{
                background: "none",
                border: "1px solid rgba(255,255,255,0.15)",
                borderRadius: "50%",
                width: 22, height: 22,
                cursor: "pointer",
                color: UI.textSub,
                fontSize: 14, lineHeight: 1,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}
            >×</button>
          )}
          <button
            onClick={() => setCollapsed((v) => !v)}
            style={{
              background: "none", border: "none",
              cursor: "pointer", color: UI.textSub,
              fontSize: 18, lineHeight: 1, padding: "2px 4px",
            }}
            aria-label={collapsed ? "Expand" : "Collapse"}
          >
            {collapsed ? "+" : "−"}
          </button>
        </div>
      </div>

      {/* ── Active disease tagline ── */}
      {!collapsed && active && (
        <div style={{
          background: UI.panelBg,
          backdropFilter: "blur(14px)",
          borderRight: `3px solid ${UI.panelBorder}`,
          borderTop: `2px solid ${active.colour}`,
          padding: "10px 14px 14px",
          flexShrink: 0,
        }}>
          <div style={{
            display: "inline-block",
            background: active.colour + "22",
            border: `1px solid ${active.colour}44`,
            color: active.colour,
            fontSize: 9, fontWeight: 700,
            letterSpacing: "0.1em", textTransform: "uppercase",
            borderRadius: 3, padding: "2px 6px", marginBottom: 8,
          }}>
            {active.shortName}
          </div>
          <p style={{ margin: 0, fontSize: 11, lineHeight: 1.65, color: UI.textSub }}>
            {active.tagline}
          </p>
        </div>
      )}

      {/* ── Disease list grouped by category ── */}
      {!collapsed && (
        <div style={{
          background: UI.panelBg,
          backdropFilter: "blur(14px)",
          borderRight: `3px solid ${UI.panelBorder}`,
          borderRadius: "0 0 0 8px",
          boxShadow: "0 4px 28px rgba(0,0,0,0.5)",
        }}>
          {GROUPS.map((group) => {
            const items = group.ids.map((id) => diseaseMap[id]).filter(Boolean);
            if (!items.length) return null;
            return (
              <div key={group.label}>
                <div style={{
                  padding: "7px 14px 3px",
                  fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase",
                  color: UI.accent,
                  borderTop: `1px solid ${UI.tileBorder}`,
                }}>
                  {group.label}
                </div>
                {items.map((d) => {
                  const isActive = d.id === activeDiseaseId;
                  return (
                    <button
                      key={d.id}
                      onClick={() => setDisease(isActive ? null : d.id)}
                      style={{
                        display: "block",
                        width: "100%",
                        textAlign: "left",
                        padding: "8px 14px",
                        border: "none",
                        borderLeft: `3px solid ${isActive ? d.colour : "transparent"}`,
                        background: isActive ? d.colour + "18" : "transparent",
                        cursor: "pointer",
                        transition: "background 0.15s",
                      }}
                      onMouseEnter={(e) => {
                        if (!isActive) e.currentTarget.style.background = UI.tileIdle;
                      }}
                      onMouseLeave={(e) => {
                        if (!isActive) e.currentTarget.style.background = "transparent";
                      }}
                    >
                      <div style={{
                        fontSize: 11,
                        fontWeight: isActive ? 700 : 500,
                        color: isActive ? d.colour : UI.text,
                        lineHeight: 1.3,
                      }}>
                        {d.name}
                      </div>
                      <div style={{ fontSize: 10, color: UI.textSub, marginTop: 1 }}>
                        {d.shortName}
                      </div>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
