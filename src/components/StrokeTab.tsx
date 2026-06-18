import { useLesionStore } from "../store/useLesionStore";
import { useAssessmentStore } from "../store/useAssessmentStore";
import { strokeTerritoryMap } from "../data/strokeTerritories";
import { anatomyData } from "../data/structures";
import { COLORS } from "../theme";

const NIHSS_SCALE_ID = "nihss_simplified";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        fontSize: 10,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        color: "rgba(255,255,255,0.3)",
        marginBottom: 5,
      }}
    >
      {children}
    </div>
  );
}

export function StrokeTab() {
  const lesionRegionId = useLesionStore((s) => s.lesionRegionId);
  const vesselId = useLesionStore((s) => s.vesselId);
  const clearStroke = useLesionStore((s) => s.clearStroke);
  const openScale = useAssessmentStore((s) => s.openScale);

  if (!lesionRegionId || !vesselId) return null;
  const vessel = strokeTerritoryMap[vesselId];
  if (!vessel) return null;

  const region = anatomyData[lesionRegionId];
  const regionName = region?.name ?? lesionRegionId;
  // Show the first (most representative) rupture site for this vessel.
  const rupture = vessel.ruptureSites[0];

  return (
    <div style={{ fontSize: 12 }}>
      {/* Vessel name + abbreviation, large and amber */}
      <div style={{ fontSize: 19, fontWeight: 800, color: COLORS.highlight, lineHeight: 1.15 }}>
        {vessel.vesselName}
      </div>
      <div style={{ fontSize: 12, fontWeight: 700, color: COLORS.highlight, opacity: 0.75, marginBottom: 12 }}>
        {vessel.vesselAbbreviation}
      </div>

      {/* Affected region */}
      <SectionLabel>Affected region</SectionLabel>
      <p style={{ margin: "0 0 12px", fontSize: 13, fontWeight: 600, color: "#f0e8e0" }}>
        {regionName}
      </p>

      {/* Most relevant rupture / occlusion site */}
      {rupture && (
        <>
          <SectionLabel>Common rupture / occlusion site</SectionLabel>
          <p style={{ margin: "0 0 4px", fontSize: 12, fontWeight: 600, color: "rgba(240,210,140,0.9)" }}>
            {rupture.location}
          </p>
          <p style={{ margin: "0 0 12px", fontSize: 11, lineHeight: 1.6, color: "rgba(240,232,224,0.6)" }}>
            {rupture.mechanism}
          </p>
        </>
      )}

      {/* Expected clinical syndromes */}
      <SectionLabel>Expected clinical syndrome</SectionLabel>
      <ul style={{ margin: "0 0 16px", paddingLeft: 16 }}>
        {vessel.clinicalSyndromes.map((s) => (
          <li
            key={s}
            style={{ fontSize: 12, lineHeight: 1.5, marginBottom: 5, color: "rgba(240,232,224,0.78)" }}
          >
            {s}
          </li>
        ))}
      </ul>

      {/* Actions */}
      <button
        onClick={() => openScale(NIHSS_SCALE_ID)}
        style={{
          width: "100%",
          padding: "9px 0",
          marginBottom: 8,
          background: COLORS.highlight,
          border: "none",
          borderRadius: 6,
          color: "#1a0e06",
          fontWeight: 700,
          fontSize: 12,
          cursor: "pointer",
        }}
      >
        Run NIHSS assessment
      </button>

      <button
        onClick={clearStroke}
        style={{
          width: "100%",
          padding: "8px 0",
          background: "transparent",
          border: "1px solid rgba(255,255,255,0.2)",
          borderRadius: 6,
          color: "rgba(255,255,255,0.6)",
          fontWeight: 600,
          fontSize: 12,
          cursor: "pointer",
        }}
      >
        Clear stroke
      </button>
    </div>
  );
}
