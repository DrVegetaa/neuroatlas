import { useState } from "react";
import { useLegalStore } from "../store/useLegalStore";
import { UI } from "../theme";

interface Props {
  onAgree: () => void;
}

export function DisclaimerOverlay({ onAgree }: Props) {
  const [checked, setChecked] = useState(false);
  const openLegal = useLegalStore((s) => s.openLegal);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Educational disclaimer"
      style={{
        position: "fixed", inset: 0, zIndex: 150,
        background: "rgba(9,11,17,0.97)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: 20,
      }}
    >
      <div style={{
        maxWidth: 480, width: "100%",
        padding: 32,
        background: "rgba(255,255,255,0.04)",
        border: `1px solid ${UI.panelBorder}`,
        borderRadius: 12,
        fontFamily: "system-ui, sans-serif",
      }}>
        {/* Wordmark */}
        <div style={{
          fontSize: 18, letterSpacing: "0.15em",
          color: UI.text, fontWeight: 600, marginBottom: 20,
        }}>
          Neuro<span style={{ color: UI.accent }}>Atlas</span>
        </div>

        <h1 style={{ fontSize: 18, color: UI.text, margin: "0 0 14px", fontWeight: 600 }}>
          Educational Tool — Not for Clinical Use
        </h1>

        <div style={{ color: UI.textSub, fontSize: 13, lineHeight: 1.65 }}>
          <p style={{ margin: "0 0 10px" }}>
            NeuroAtlas is an interactive educational resource designed for students,
            curious learners, and healthcare professionals seeking visual learning aids.
          </p>
          <p style={{ margin: "0 0 10px" }}>
            The content on this site — including clinical scale demonstrations, cognitive
            assessments, disease models, and neuroanatomy descriptions — is{" "}
            <strong style={{ color: UI.text }}>for educational purposes only</strong>.
          </p>

          {/* Legal checklist — benchmarked against Radiopaedia, TeachMeAnatomy, Kenhub */}
          <ul style={{ margin: "0 0 12px", paddingLeft: 16 }}>
            {[
              "NOT to be used or relied on for any diagnostic or treatment purposes",
              "Does NOT create any doctor-patient relationship",
              "NOT for self-diagnosis or self-treatment",
              "NOT a regulated medical device (EU MDR 2017/745 / FDA SaMD)",
              "NOT a substitute for independent professional medical care",
              "Clinical scale outputs are educational demonstrations only",
              "Information accuracy, currency, and completeness are not guaranteed",
              "NeuroAtlas accepts no responsibility for misuse of this content",
            ].map((item) => (
              <li key={item} style={{ marginBottom: 4, fontSize: 12 }}>{item}</li>
            ))}
          </ul>

          <p style={{ margin: "0 0 4px", fontSize: 12 }}>
            Always consult a qualified healthcare professional for medical advice.
            See{" "}
            <button
              onClick={() => openLegal("acknowledgements")}
              style={{ background: "none", border: "none", padding: 0, color: UI.accent, fontSize: 12, cursor: "pointer", textDecoration: "underline" }}
            >
              full acknowledgements
            </button>
            {" "}for details.
          </p>
        </div>

        {/* Accessible checkbox — uses CSS clip so it is visible to screen readers */}
        <label
          style={{
            display: "flex", alignItems: "center", gap: 10,
            margin: "18px 0", cursor: "pointer", userSelect: "none",
          }}
        >
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
            aria-label="I understand this is an educational resource, not for clinical or diagnostic use"
            style={{
              /* CSS clip: visually hidden but accessible to screen readers */
              position: "absolute",
              width: 1, height: 1, margin: -1,
              padding: 0, overflow: "hidden",
              clip: "rect(0,0,0,0)", whiteSpace: "nowrap",
              border: 0,
            }}
          />
          <span
            aria-hidden="true"
            style={{
              width: 14, height: 14, flexShrink: 0,
              borderRadius: 3,
              border: `1px solid ${UI.panelBorder}`,
              background: checked ? UI.accent : "transparent",
              display: "inline-block",
              transition: "background 0.15s",
            }}
          />
          <span style={{ fontSize: 13, color: UI.text }}>
            I understand this is an educational resource, not for clinical or diagnostic use
          </span>
        </label>

        <button
          disabled={!checked}
          onClick={onAgree}
          style={{
            width: "100%", padding: "11px 0",
            border: "none", borderRadius: 8,
            background: checked ? UI.accent : UI.tileIdle,
            color: checked ? "rgb(9,11,17)" : UI.textSub,
            fontWeight: 700, fontSize: 14,
            cursor: checked ? "pointer" : "not-allowed",
            transition: "background 0.2s ease",
          }}
        >
          Begin Exploring
        </button>

        {/* Footer links */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          marginTop: 16, fontSize: 11, color: UI.textSub,
        }}>
          <span>
            3D brain:{" "}
            <a
              href="https://github.com/moueza/Z-Anatomy"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: UI.textSub }}
            >
              Z-Anatomy
            </a>{" "}
            (
            <a
              href="https://creativecommons.org/licenses/by-sa/4.0/"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: UI.textSub }}
            >
              CC BY-SA 4.0
            </a>
            )
          </span>
          <div style={{ display: "flex", gap: 12 }}>
            <button
              onClick={() => openLegal("terms")}
              style={{ background: "none", border: "none", padding: 0, color: UI.accent, fontSize: 11, cursor: "pointer", textDecoration: "underline" }}
            >
              Terms
            </button>
            <button
              onClick={() => openLegal("privacy")}
              style={{ background: "none", border: "none", padding: 0, color: UI.accent, fontSize: 11, cursor: "pointer", textDecoration: "underline" }}
            >
              Privacy
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
