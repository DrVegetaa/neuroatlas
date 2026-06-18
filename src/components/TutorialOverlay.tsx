import { useState } from "react";
import { UI } from "../theme";

interface TutorialOverlayProps {
  onDone: () => void;
}

type IconKind = "cursor" | "path" | "bolt" | "disease";
type VisualKind = "region" | "pathway" | "stroke" | "disease";

// Muted accent (UI.accent #5FA8D3 at low opacity) for the big step number.
const ACCENT_MUTED = "rgba(95,168,211,0.15)";

const STEPS: {
  number: string;
  icon: IconKind;
  title: string;
  body: string;
  visual: VisualKind;
}[] = [
  {
    number: "01",
    icon: "cursor",
    title: "Click Any Brain Region",
    body: "The 3D brain is fully interactive. Click any gyrus, nucleus, or structure to open its clinical profile — anatomy, associated disorders, pathways, and bedside assessments.",
    visual: "region",
  },
  {
    number: "02",
    icon: "path",
    title: "Trace Neural Pathways",
    body: "Open the Pathways panel to visualise 26 neural circuits in 3D — from the corticospinal tract to the dopaminergic reward system. The brain fades to X-ray so the circuit shines through.",
    visual: "pathway",
  },
  {
    number: "03",
    icon: "bolt",
    title: "Simulate a Stroke",
    body: "Right-click any brain region to simulate a vessel-territory stroke. See the ischaemic core and penumbra light up anatomically, and auto-launch the NIHSS severity scale.",
    visual: "stroke",
  },
  {
    number: "04",
    icon: "disease",
    title: "Explore Disease Progression",
    body: "Choose from 12 neurological diseases — Alzheimer's, Parkinson's, MS, ALS, and more. Watch affected regions and pathways evolve across three clinical stages.",
    visual: "disease",
  },
];

function StepIcon({ kind }: { kind: IconKind }) {
  const common = {
    width: 52,
    height: 52,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: UI.accent,
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  switch (kind) {
    case "cursor":
      return (
        <svg {...common}>
          <path d="M5 3l6 16 2.2-6.2L19 10.8 5 3z" />
        </svg>
      );
    case "path":
      return (
        <svg {...common}>
          <path d="M4 16c4 0 4-8 8-8s4 8 8 8" />
          <circle cx="4" cy="16" r="1.6" />
          <circle cx="20" cy="16" r="1.6" />
        </svg>
      );
    case "bolt":
      return (
        <svg {...common}>
          <path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" />
        </svg>
      );
    case "disease":
      return (
        <svg {...common}>
          <circle cx="6" cy="12" r="2" />
          <circle cx="12" cy="12" r="2" />
          <circle cx="18" cy="12" r="2" />
        </svg>
      );
  }
}

// Inline SVG illustrations previewing what each step does. ~480×100 viewBox,
// minimal/sketchy so they read as diagrams, not screenshots.
function StepVisual({ kind }: { kind: VisualKind }) {
  const frame = {
    width: "100%",
    height: 120,
    viewBox: "0 0 480 100",
    preserveAspectRatio: "xMidYMid meet",
  } as const;

  switch (kind) {
    case "region":
      return (
        <svg {...frame}>
          <defs>
            <marker
              id="arr"
              markerWidth="8"
              markerHeight="8"
              refX="6"
              refY="3"
              orient="auto"
            >
              <path d="M0 0 L6 3 L0 6 z" fill={UI.panelBorder} />
            </marker>
          </defs>
          {/* brain outline */}
          <ellipse cx="80" cy="60" rx="55" ry="40" fill="none" stroke={UI.textSub} strokeWidth="1" />
          {/* highlighted region blob */}
          <ellipse cx="70" cy="45" rx="18" ry="14" fill={UI.accent} opacity="0.4" stroke={UI.accent} strokeWidth="1.5" />
          {/* arrow */}
          <line x1="145" y1="45" x2="190" y2="45" stroke={UI.panelBorder} strokeWidth="1.5" markerEnd="url(#arr)" />
          {/* info card mockup */}
          <rect x="195" y="25" width="120" height="60" rx="6" fill="none" stroke={UI.panelBorder} strokeWidth="1" />
          <line x1="210" y1="42" x2="300" y2="42" stroke={UI.textSub} strokeWidth="1" opacity="0.5" />
          <line x1="210" y1="53" x2="285" y2="53" stroke={UI.textSub} strokeWidth="1" opacity="0.3" />
          <line x1="210" y1="64" x2="295" y2="64" stroke={UI.textSub} strokeWidth="1" opacity="0.3" />
        </svg>
      );
    case "pathway":
      return (
        <svg {...frame}>
          <ellipse cx="80" cy="60" rx="55" ry="40" fill="none" stroke={UI.textSub} strokeWidth="1" opacity="0.3" />
          <path d="M 40 80 Q 80 20 140 55" fill="none" stroke={UI.accent} strokeWidth="2" opacity="0.9" />
          <circle cx="40" cy="80" r="5" fill={UI.accent} />
          <circle cx="80" cy="38" r="5" fill={UI.accent} />
          <circle cx="140" cy="55" r="5" fill={UI.accent} />
        </svg>
      );
    case "stroke":
      return (
        <svg {...frame}>
          <ellipse cx="80" cy="60" rx="55" ry="40" fill="none" stroke={UI.textSub} strokeWidth="1" opacity="0.5" />
          {/* penumbra */}
          <ellipse cx="72" cy="50" rx="22" ry="17" fill="rgba(180,100,20,0.25)" stroke="rgba(180,100,20,0.6)" strokeWidth="1" />
          {/* core */}
          <ellipse cx="72" cy="50" rx="12" ry="10" fill="rgba(100,20,20,0.6)" stroke="#7A2020" strokeWidth="1.5" />
          {/* nihss label */}
          <rect x="160" y="35" width="80" height="28" rx="4" fill="none" stroke={UI.panelBorder} strokeWidth="1" />
          <text x="200" y="53" textAnchor="middle" fontSize="10" fill={UI.textSub}>NIHSS Score</text>
        </svg>
      );
    case "disease":
      return (
        <svg {...frame}>
          {/* Stage arrow */}
          <line x1="60" y1="60" x2="380" y2="60" stroke={UI.panelBorder} strokeWidth="1" opacity="0.5" />
          {/* Pill 1 (stage 1) */}
          <rect x="60" y="40" width="90" height="28" rx="14" fill="rgba(80,120,180,0.2)" stroke="rgba(80,120,180,0.5)" strokeWidth="1" />
          <text x="105" y="58" textAnchor="middle" fontSize="10" fill={UI.textSub}>Early</text>
          {/* Pill 2 (stage 2) */}
          <rect x="175" y="35" width="90" height="36" rx="18" fill="rgba(80,120,180,0.35)" stroke={UI.accent} strokeWidth="1.5" />
          <text x="220" y="57" textAnchor="middle" fontSize="11" fill={UI.text} fontWeight="600">Moderate</text>
          {/* Pill 3 (stage 3) */}
          <rect x="290" y="30" width="90" height="44" rx="22" fill="rgba(80,120,180,0.55)" stroke={UI.accent} strokeWidth="2" />
          <text x="335" y="56" textAnchor="middle" fontSize="12" fill={UI.text} fontWeight="700">Severe</text>
        </svg>
      );
  }
}

export function TutorialOverlay({ onDone }: TutorialOverlayProps) {
  const [current, setCurrent] = useState(0);
  const step = STEPS[current];
  const isFirst = current === 0;
  const isLast = current === STEPS.length - 1;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 132,
        background: "rgba(9, 11, 17, 0.97)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      {/* Centered content card */}
      <div
        style={{
          position: "relative",
          maxWidth: 620,
          width: "90%",
          background: "rgba(255,255,255,0.03)",
          border: `1px solid ${UI.panelBorder}`,
          borderRadius: 20,
          padding: "40px 44px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
        }}
      >
        {/* Skip — top right of card */}
        <button
          onClick={onDone}
          style={{
            position: "absolute",
            top: 18,
            right: 20,
            background: "none",
            border: "none",
            color: UI.textSub,
            fontSize: 11,
            cursor: "pointer",
            padding: 4,
          }}
        >
          Skip
        </button>

        {/* Large muted step counter */}
        <div
          style={{
            fontSize: 42,
            fontWeight: 800,
            color: ACCENT_MUTED,
            lineHeight: 1,
            letterSpacing: "0.04em",
          }}
        >
          {step.number} / 04
        </div>

        {/* Icon */}
        <div style={{ marginTop: 14 }}>
          <StepIcon kind={step.icon} />
        </div>

        {/* Title */}
        <div
          style={{
            color: UI.text,
            fontSize: 24,
            fontWeight: 700,
            marginTop: 16,
          }}
        >
          {step.title}
        </div>

        {/* Body */}
        <div
          style={{
            color: UI.textSub,
            fontSize: 14,
            lineHeight: 1.65,
            maxWidth: 480,
            marginTop: 12,
          }}
        >
          {step.body}
        </div>

        {/* Visual preview */}
        <div style={{ width: "100%", marginTop: 24 }}>
          <StepVisual kind={step.visual} />
        </div>

        {/* Progress dots */}
        <div style={{ display: "flex", gap: 10, marginTop: 28 }}>
          {STEPS.map((_, i) => (
            <div
              key={i}
              style={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                background: i <= current ? UI.accent : "transparent",
                border: i <= current ? "none" : `1px solid ${UI.panelBorder}`,
              }}
            />
          ))}
        </div>

        {/* Navigation */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            marginTop: 28,
          }}
        >
          {/* Back (hidden on first step but keeps layout balanced) */}
          {isFirst ? (
            <span style={{ minWidth: 60 }} />
          ) : (
            <button
              onClick={() => setCurrent((c) => c - 1)}
              style={{
                minWidth: 60,
                textAlign: "left",
                background: "none",
                border: "none",
                color: UI.textSub,
                fontSize: 14,
                cursor: "pointer",
                padding: 0,
              }}
            >
              ← Back
            </button>
          )}

          {/* Counter */}
          <span style={{ color: UI.textSub, fontSize: 12 }}>
            {current + 1} / {STEPS.length}
          </span>

          {/* Next / Enter */}
          {isLast ? (
            <button
              onClick={onDone}
              style={{
                background: UI.accent,
                border: "none",
                borderRadius: 8,
                color: "rgb(9, 11, 17)",
                fontSize: 14,
                fontWeight: 700,
                padding: "10px 20px",
                cursor: "pointer",
              }}
            >
              Enter NeuroAtlas →
            </button>
          ) : (
            <button
              onClick={() => setCurrent((c) => c + 1)}
              style={{
                minWidth: 60,
                textAlign: "right",
                background: "none",
                border: "none",
                color: UI.accent,
                fontSize: 14,
                fontWeight: 700,
                cursor: "pointer",
                padding: 0,
              }}
            >
              Next →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
