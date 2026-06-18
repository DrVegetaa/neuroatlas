import { useState } from "react";
import { useLegalStore } from "../store/useLegalStore";
import { UI } from "../theme";

export function CookieConsent() {
  const [dismissed, setDismissed] = useState(
    () => localStorage.getItem("na_storage_consent_v1") === "accepted"
  );
  const openLegal = useLegalStore((s) => s.openLegal);

  if (dismissed) return null;

  function accept() {
    localStorage.setItem("na_storage_consent_v1", "accepted");
    setDismissed(true);
  }

  return (
    <div
      role="banner"
      aria-label="Storage information"
      style={{
        position: "fixed",
        bottom: 0, left: 0, right: 0,
        zIndex: 80,
        background: "rgba(10,14,20,0.97)",
        borderTop: `1px solid ${UI.panelBorder}`,
        backdropFilter: "blur(12px)",
        padding: "12px 24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
        flexWrap: "wrap",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <p style={{ margin: 0, fontSize: 12, color: UI.textSub, flex: 1, minWidth: 200 }}>
        NeuroAtlas stores only essential preferences in your browser — no personal data is ever shared externally.{" "}
        <button
          onClick={() => openLegal("privacy")}
          style={{
            background: "none", border: "none", padding: 0,
            color: UI.accent, fontSize: 12, cursor: "pointer",
            textDecoration: "underline",
          }}
        >
          Privacy Policy
        </button>
      </p>
      <button
        onClick={accept}
        style={{
          padding: "6px 18px",
          background: UI.accent,
          border: "none", borderRadius: 6,
          color: "rgb(9,11,17)",
          fontSize: 12, fontWeight: 700,
          cursor: "pointer", flexShrink: 0,
          transition: "opacity 0.15s",
        }}
      >
        Got it
      </button>
    </div>
  );
}
