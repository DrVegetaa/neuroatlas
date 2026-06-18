import { useState } from "react";
import { pathways, pathwayMap, CATEGORY_LABELS, PathwayCategory } from "../data/pathways";
import { usePathwayStore } from "../store/usePathwayStore";
import { anatomyData } from "../data/structures";
import { UI } from "../theme";

const CATEGORY_ORDER: PathwayCategory[] = [
  "motor", "language", "memory", "visual", "limbic", "psychiatric", "cognitive",
];

function groupByCategory() {
  const groups: Partial<Record<PathwayCategory, typeof pathways>> = {};
  for (const p of pathways) {
    if (!groups[p.category]) groups[p.category] = [];
    groups[p.category]!.push(p);
  }
  return groups;
}
const grouped = groupByCategory();

export function PathwayPanel() {
  const { activePathwayId, setActivePathway } = usePathwayStore();
  const [collapsed, setCollapsed] = useState(true);

  const active = activePathwayId ? pathwayMap[activePathwayId] : null;

  return (
    <div style={{
      width: 272,
      display: "flex",
      flexDirection: "column",
      fontFamily: "system-ui, sans-serif",
      userSelect: "none",
    }}>
      {/* Header */}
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
          <div style={{ fontSize: 10, letterSpacing: "0.1em", textTransform: "uppercase", color: UI.accent, marginBottom: 2 }}>
            Neural Pathways
          </div>
          <div style={{ fontSize: 14, fontWeight: 700, color: UI.text }}>
            {active ? active.name : "Select a pathway"}
          </div>
        </div>
        <button
          onClick={() => setCollapsed((v) => !v)}
          style={{ background: "none", border: "none", cursor: "pointer", color: UI.textSub, fontSize: 18, lineHeight: 1, padding: "2px 4px" }}
          aria-label={collapsed ? "Expand" : "Collapse"}
        >
          {collapsed ? "+" : "−"}
        </button>
      </div>

      {/* Active pathway detail */}
      {!collapsed && active && (
        <div style={{
          background: UI.panelBg,
          backdropFilter: "blur(14px)",
          borderRight: `3px solid ${UI.panelBorder}`,
          borderTop: `2px solid ${active.color}`,
          padding: "10px 14px 14px",
          flexShrink: 0,
        }}>
          {/* Category tag */}
          <div style={{
            display: "inline-block",
            background: active.color + "22",
            border: `1px solid ${active.color}44`,
            color: active.color,
            fontSize: 9, fontWeight: 700,
            letterSpacing: "0.1em", textTransform: "uppercase",
            borderRadius: 3, padding: "2px 6px", marginBottom: 8,
          }}>
            {CATEGORY_LABELS[active.category]}
          </div>

          <p style={{ margin: "0 0 12px", fontSize: 11, lineHeight: 1.65, color: UI.textSub }}>
            {active.description}
          </p>

          {/* Signal flow — with sub-region labels */}
          <div style={{ fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase", color: UI.textSub, marginBottom: 6 }}>
            Signal flow
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {active.nodes.map((node, i) => {
              const region = anatomyData[node.id];
              const isLast = i === active.nodes.length - 1;
              return (
                <div key={node.id}>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                    {/* Dot + connector line */}
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
                      <div style={{
                        width: 9, height: 9, borderRadius: "50%",
                        background: active.color,
                        boxShadow: `0 0 6px ${active.color}`,
                        flexShrink: 0,
                        marginTop: 2,
                      }} />
                      {!isLast && (
                        <div style={{
                          width: 1, height: 10,
                          background: `linear-gradient(${active.color}80, ${active.color}20)`,
                          marginTop: 2,
                        }} />
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: UI.text, lineHeight: 1.3 }}>
                        {region ? region.name : node.id}
                      </div>
                      <div style={{ fontSize: 10, color: active.color, opacity: 0.75, lineHeight: 1.4, marginTop: 1 }}>
                        {node.subRegion}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Pathway list */}
      {!collapsed && (
        <div style={{
          background: UI.panelBg,
          backdropFilter: "blur(14px)",
          borderRight: `3px solid ${UI.panelBorder}`,
          borderRadius: "0 0 0 8px",
          boxShadow: "0 4px 28px rgba(0,0,0,0.5)",
        }}>
          {CATEGORY_ORDER.filter((cat) => grouped[cat]).map((cat) => (
            <div key={cat}>
              <div style={{
                padding: "7px 14px 3px",
                fontSize: 9, letterSpacing: "0.1em", textTransform: "uppercase",
                color: UI.accent,
                borderTop: `1px solid ${UI.tileBorder}`,
              }}>
                {CATEGORY_LABELS[cat]}
              </div>
              {grouped[cat]!.map((pathway) => {
                const isActive = activePathwayId === pathway.id;
                return (
                  <button
                    key={pathway.id}
                    onClick={() => setActivePathway(isActive ? null : pathway.id)}
                    style={{
                      display: "flex", alignItems: "center", gap: 9,
                      width: "100%", padding: "7px 14px",
                      background: isActive ? pathway.color + "18" : "transparent",
                      border: "none",
                      borderLeft: isActive ? `3px solid ${pathway.color}` : "3px solid transparent",
                      cursor: "pointer", textAlign: "left",
                      transition: "background 0.15s",
                    }}
                  >
                    <div style={{
                      width: 8, height: 8, borderRadius: "50%",
                      background: pathway.color, flexShrink: 0,
                      boxShadow: isActive ? `0 0 7px ${pathway.color}` : "none",
                      transition: "box-shadow 0.15s",
                    }} />
                    <span style={{
                      fontSize: 12,
                      fontWeight: isActive ? 600 : 400,
                      color: isActive ? UI.text : UI.textSub,
                      transition: "color 0.15s",
                    }}>
                      {pathway.name}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
