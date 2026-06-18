import { useEffect } from "react";
import { useLesionStore } from "../store/useLesionStore";
import { useBrainStore } from "../store/useBrainStore";
import { useAssessmentStore } from "../store/useAssessmentStore";
import { vesselForRegion } from "../data/strokeTerritories";
import { anatomyData } from "../data/structures";
import { COLORS, UI } from "../theme";

// The NIHSS scale id, confirmed against clinicalScales.ts.
const NIHSS_SCALE_ID = "nihss_simplified";

export function StrokeContextMenu() {
  const contextMenu = useLesionStore((s) => s.contextMenu);
  const closeContextMenu = useLesionStore((s) => s.closeContextMenu);
  const simulateStroke = useLesionStore((s) => s.simulateStroke);
  const select = useBrainStore((s) => s.select);
  const openScale = useAssessmentStore((s) => s.openScale);

  // Dismiss on Escape, mirroring how the rest of the app treats overlays.
  useEffect(() => {
    if (!contextMenu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeContextMenu();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [contextMenu, closeContextMenu]);

  if (!contextMenu) return null;

  const { x, y, regionId } = contextMenu;
  const region = anatomyData[regionId];
  const regionName = region?.name ?? regionId;

  const onSimulate = () => {
    const vessel = vesselForRegion(regionId);
    if (!vessel) {
      // No vascular mapping for this region (e.g. corpus_callosum edge cases) —
      // just close rather than leaving a half-applied state.
      closeContextMenu();
      return;
    }
    simulateStroke(regionId, vessel.vesselId); // also closes the menu
    select(regionId); // sync the left panel + so the assessment tags this region
    openScale(NIHSS_SCALE_ID); // auto-open the bedside stroke scale on the right
  };

  return (
    // Full-screen invisible backdrop: a click anywhere outside the menu card
    // dismisses it (the "click-outside" behaviour) without blocking the brain.
    <div
      onClick={closeContextMenu}
      onContextMenu={(e) => {
        e.preventDefault();
        closeContextMenu();
      }}
      style={{ position: "fixed", inset: 0, zIndex: 50 }}
    >
      <div
        // stopPropagation so clicks INSIDE the card don't hit the backdrop above.
        onClick={(e) => e.stopPropagation()}
        style={{
          position: "fixed",
          // Nudge slightly off the cursor so the pointer doesn't sit on a button.
          left: x + 2,
          top: y + 2,
          minWidth: 180,
          background: UI.panelBg,
          backdropFilter: "blur(10px)",
          border: `1px solid ${UI.panelBorder}`,
          borderRadius: 8,
          padding: "10px 12px 12px",
          color: UI.text,
          fontFamily: "system-ui, sans-serif",
          boxShadow: "0 6px 24px rgba(0,0,0,0.6)",
          userSelect: "none",
        }}
      >
        <div
          style={{
            fontSize: 12,
            fontWeight: 700,
            marginBottom: 9,
            paddingBottom: 7,
            borderBottom: `1px solid ${UI.tileBorder}`,
          }}
        >
          {regionName}
        </div>

        <button
          onClick={onSimulate}
          style={{
            display: "block",
            width: "100%",
            padding: "7px 10px",
            marginBottom: 6,
            background: COLORS.highlight,
            border: "none",
            borderRadius: 5,
            color: "#1a0e06",
            fontSize: 12,
            fontWeight: 700,
            cursor: "pointer",
            textAlign: "left",
          }}
        >
          Simulate stroke here
        </button>

        <button
          onClick={closeContextMenu}
          style={{
            display: "block",
            width: "100%",
            padding: "6px 10px",
            background: "transparent",
            border: `1px solid ${UI.tileBorder}`,
            borderRadius: 5,
            color: UI.textSub,
            fontSize: 11,
            cursor: "pointer",
            textAlign: "left",
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
