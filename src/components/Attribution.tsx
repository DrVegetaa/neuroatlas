import { useState } from "react";
import { useLegalStore } from "../store/useLegalStore";
import { UI } from "../theme";

export function Attribution() {
  const [open, setOpen] = useState(false);
  const openLegal = useLegalStore((s) => s.openLegal);

  return (
    <>
      {open && (
        <div
          style={{
            position: "fixed",
            bottom: 36,
            right: 16,
            zIndex: 50,
            background: UI.panelBg,
            border: `1px solid ${UI.panelBorder}`,
            borderRadius: 8,
            padding: "14px 16px",
            maxWidth: 300,
            fontSize: 11,
            lineHeight: 1.6,
            color: UI.textSub,
          }}
        >
          <button
            onClick={() => setOpen(false)}
            aria-label="Close credits"
            style={{
              position: "absolute",
              top: 8,
              right: 10,
              background: "none",
              border: "none",
              color: UI.textSub,
              cursor: "pointer",
              fontSize: 14,
              lineHeight: 1,
              padding: 0,
            }}
          >
            ×
          </button>

          <div style={{ color: UI.text, fontWeight: 600, marginBottom: 2 }}>
            3D Brain Model
          </div>
          <div style={{ marginBottom: 10 }}>
            <a
              href="https://github.com/moueza/Z-Anatomy"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: UI.accent, textDecoration: "none" }}
            >
              Z-Anatomy — Open Anatomy
            </a>{" "}
            (
            <a
              href="https://creativecommons.org/licenses/by-sa/4.0/"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: UI.accent, textDecoration: "none" }}
            >
              CC BY-SA 4.0
            </a>
            )
          </div>

          <div style={{ color: UI.text, fontWeight: 600, marginBottom: 2 }}>
            Built by Hussain Al-Moathen
          </div>
          <div style={{ marginBottom: 10 }}>Medical student &amp; developer</div>

          <div>
            Stack: React Three Fiber · Three.js · Vite
            <br />
            Brain source:{" "}
            <a
              href="https://github.com/moueza/Z-Anatomy"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: UI.accent, textDecoration: "none" }}
            >
              Z-Anatomy atlas
            </a>{" "}
            (
            <a
              href="https://creativecommons.org/licenses/by-sa/4.0/"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: UI.accent, textDecoration: "none" }}
            >
              CC BY-SA 4.0
            </a>
            )
            <br />
            This site is for educational use only.
          </div>
          <div style={{ marginTop: 10, paddingTop: 8, borderTop: `1px solid ${UI.tileBorder}`, display: "flex", gap: 12 }}>
            <button
              onClick={() => { setOpen(false); openLegal("terms"); }}
              style={{ background: "none", border: "none", padding: 0, color: UI.accent, fontSize: 11, cursor: "pointer", textDecoration: "underline" }}
            >
              Terms of Use
            </button>
            <button
              onClick={() => { setOpen(false); openLegal("privacy"); }}
              style={{ background: "none", border: "none", padding: 0, color: UI.accent, fontSize: 11, cursor: "pointer", textDecoration: "underline" }}
            >
              Privacy Policy
            </button>
            <button
              onClick={() => { setOpen(false); openLegal("accessibility"); }}
              style={{ background: "none", border: "none", padding: 0, color: UI.accent, fontSize: 11, cursor: "pointer", textDecoration: "underline" }}
            >
              Accessibility
            </button>
          </div>
        </div>
      )}

      <div
        onClick={() => setOpen((v) => !v)}
        style={{
          position: "fixed",
          bottom: 16,
          right: 16,
          zIndex: 50,
          fontSize: 10,
          letterSpacing: "0.06em",
          color: UI.textSub,
          cursor: "pointer",
          textDecoration: "underline dotted",
        }}
      >
        Credits
      </div>
    </>
  );
}
