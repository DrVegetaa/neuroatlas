import { scalesForRegion } from "../data/clinicalScales";
import { gamesForRegion } from "../data/cognitiveGames";
import { useAssessmentStore } from "../store/useAssessmentStore";
import { COLORS } from "../theme";

const sectionLabel: React.CSSProperties = {
  fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase",
  color: COLORS.highlight, fontWeight: 600, marginBottom: 6,
};

function ToolButton({
  title,
  subtitle,
  onClick,
}: {
  title: string;
  subtitle: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "block", width: "100%", textAlign: "left",
        background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: 6, padding: "8px 10px", marginBottom: 6, cursor: "pointer",
        transition: "background 0.15s",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(206,154,63,0.14)")}
      onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255,255,255,0.05)")}
    >
      <div style={{ fontSize: 12, fontWeight: 600, color: "#f0e8e0", marginBottom: 2 }}>{title}</div>
      <div style={{ fontSize: 10.5, lineHeight: 1.4, color: "rgba(240,232,224,0.5)" }}>{subtitle}</div>
    </button>
  );
}

export function ClinicalToolsTab({ regionId }: { regionId: string }) {
  // The audience toggle decides which section this tab shows:
  //   clinician → scored bedside scales only
  //   curious   → gamified "Brain challenges" only
  const mode = useAssessmentStore((s) => s.mode);
  const openScale = useAssessmentStore((s) => s.openScale);
  const openGame  = useAssessmentStore((s) => s.openGame);

  // Each helper already filters by mode (and returns nothing for the other mode),
  // but we also branch the rendering so each mode shows just its one section.
  const scales = scalesForRegion(regionId, mode);
  const games  = gamesForRegion(regionId, mode);

  if (mode === "clinician") {
    return (
      <div style={{ fontSize: 12 }}>
        {/* MDR/FTC point-of-use disclaimer */}
        <div style={{
          padding: "7px 9px", marginBottom: 10,
          background: "rgba(255,200,80,0.07)",
          border: "1px solid rgba(255,200,80,0.18)",
          borderRadius: 5,
          fontSize: 10, lineHeight: 1.55, color: "rgba(255,200,80,0.7)",
        }}>
          Educational demonstrations — not validated clinical instruments.
          Do not use for patient care.
        </div>
        <div style={sectionLabel}>Healthcare Educator Assessments</div>
        {scales.length === 0 ? (
          <p style={{ margin: 0, fontSize: 11, color: "rgba(240,232,224,0.45)" }}>
            No region-specific scale yet for this structure.
          </p>
        ) : (
          scales.map((scale) => (
            <ToolButton
              key={scale.id}
              title={`${scale.name} (${scale.abbreviation})`}
              subtitle={`${scale.domain} · ${scale.regionIds.length === 0 ? "global screen" : "region-specific"}`}
              onClick={() => openScale(scale.id)}
            />
          ))
        )}
      </div>
    );
  }

  // Curious learner — gamified challenges.
  return (
    <div style={{ fontSize: 12 }}>
      <div style={sectionLabel}>Brain challenges</div>
      {games.length === 0 ? (
        <p style={{ margin: 0, fontSize: 11, color: "rgba(240,232,224,0.45)" }}>
          No challenge linked to this region yet.
        </p>
      ) : (
        games.map((game) => (
          <ToolButton
            key={game.id}
            title={game.name}
            subtitle={game.tagline}
            onClick={() => openGame(game.id)}
          />
        ))
      )}
    </div>
  );
}
