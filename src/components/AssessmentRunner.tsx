import { useState } from "react";
import { clinicalScaleMap, bandForScore, ScoreBand } from "../data/clinicalScales";
import { useAssessmentStore } from "../store/useAssessmentStore";
import { useBrainStore } from "../store/useBrainStore";
import { UI } from "../theme";

function RightPanel({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div style={{
      position: "absolute", top: 24, right: 24, width: 300,
      maxHeight: "calc(100vh - 48px)", overflowY: "auto",
      background: UI.panelBg, backdropFilter: "blur(14px)",
      borderRight: `3px solid ${UI.panelBorder}`,
      color: UI.text, borderRadius: "8px 0 0 8px",
      padding: "16px 18px 20px", fontFamily: "system-ui, sans-serif",
      boxShadow: "0 4px 28px rgba(0,0,0,0.65)", scrollbarWidth: "none",
    }}>
      <button
        onClick={onClose}
        aria-label="Close"
        style={{ position: "absolute", top: 8, right: 10, background: "none", border: "none", color: UI.textSub, fontSize: 16, lineHeight: 1, cursor: "pointer", padding: "2px 4px" }}
      >×</button>
      {children}
    </div>
  );
}

export function AssessmentRunner() {
  const activeScaleId = useAssessmentStore((s) => s.activeScaleId);
  const closeRunner   = useAssessmentStore((s) => s.closeRunner);
  const addScaleResult = useAssessmentStore((s) => s.addScaleResult);
  const selectedId = useBrainStore((s) => s.selectedId);

  // Local wizard state: current question index and the running point total.
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [savedBand, setSavedBand] = useState<ScoreBand | undefined>(undefined);

  if (!activeScaleId) return null;
  const scale = clinicalScaleMap[activeScaleId];
  if (!scale) return null;

  const close = () => {
    // Reset wizard so reopening starts fresh.
    setStep(0); setScore(0); setFinished(false); setSavedBand(undefined);
    closeRunner();
  };

  const answer = (points: number) => {
    const newScore = score + points;
    const isLast = step === scale.questions.length - 1;
    if (isLast) {
      const band = bandForScore(scale, newScore);
      setScore(newScore);
      setSavedBand(band);
      setFinished(true);
      addScaleResult({
        scaleId: scale.id,
        regionId: selectedId ?? "",
        score: newScore,
        bandLabel: band?.label ?? "—",
        takenAt: Date.now(),
      });
    } else {
      setScore(newScore);
      setStep(step + 1);
    }
  };

  // Results view
  if (finished) {
    return (
      <RightPanel onClose={close}>
        <div style={{ fontSize: 10, letterSpacing: "0.1em", textTransform: "uppercase", color: UI.accent, marginBottom: 4 }}>
          {scale.abbreviation} · Result
        </div>
        <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 12 }}>{scale.name}</div>

        <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginBottom: 10 }}>
          <span style={{ fontSize: 34, fontWeight: 800, color: UI.accent }}>{score}</span>
          <span style={{ fontSize: 13, color: UI.textSub }}>/ {scale.maxScore}</span>
        </div>

        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>{savedBand?.label}</div>
        <p style={{ margin: "0 0 16px", fontSize: 12, lineHeight: 1.6, color: UI.textSub }}>
          {savedBand?.interpretation}
        </p>

        {/* Educational disclaimer — required on every result screen (MDR/FTC) */}
        <div style={{
          padding: "8px 10px", marginBottom: 12,
          background: "rgba(255,200,80,0.08)",
          border: "1px solid rgba(255,200,80,0.2)",
          borderRadius: 6,
          fontSize: 10, lineHeight: 1.55, color: "rgba(255,200,80,0.75)",
        }}>
          ⚠ Educational demonstration only — not a validated clinical instrument.
          Do not use to guide patient care decisions.
        </div>

        <button
          onClick={close}
          style={{ width: "100%", padding: "8px 0", background: UI.accent, border: "none", borderRadius: 6, color: "#0a0e14", fontWeight: 700, fontSize: 12, cursor: "pointer" }}
        >
          Done — result saved
        </button>
      </RightPanel>
    );
  }

  // Question view
  const q = scale.questions[step];
  const progress = ((step) / scale.questions.length) * 100;

  return (
    <RightPanel onClose={close}>
      <div style={{ fontSize: 10, letterSpacing: "0.1em", textTransform: "uppercase", color: UI.accent, marginBottom: 4 }}>
        {scale.abbreviation} · {scale.domain}
      </div>
      <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 10, paddingRight: 18 }}>{scale.name}</div>

      {/* Progress bar */}
      <div style={{ height: 4, background: UI.tileIdle, borderRadius: 2, marginBottom: 14, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${progress}%`, background: UI.accent, transition: "width 0.2s" }} />
      </div>

      <div style={{ fontSize: 11, color: UI.textSub, marginBottom: 6 }}>
        Question {step + 1} of {scale.questions.length}
      </div>
      <p style={{ margin: "0 0 14px", fontSize: 13, lineHeight: 1.5, fontWeight: 500 }}>{q.prompt}</p>

      {q.options.map((opt) => (
        <button
          key={opt.label}
          onClick={() => answer(opt.points)}
          style={{
            display: "block", width: "100%", textAlign: "left",
            background: UI.tileIdle, border: `1px solid ${UI.tileBorder}`,
            borderRadius: 6, padding: "9px 11px", marginBottom: 7, cursor: "pointer",
            fontSize: 12, color: UI.text, transition: "background 0.15s",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(95,168,211,0.18)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = UI.tileIdle)}
        >
          {opt.label}
        </button>
      ))}
    </RightPanel>
  );
}
