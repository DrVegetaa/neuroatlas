import { useEffect, useRef, useState } from "react";
import {
  useMRIStore,
  MRI_VIEW_META,
  WINDOW_PRESETS,
  type MRIView,
} from "../store/useMRIStore";

const VIEW_ORDER: MRIView[] = ["axial", "coronal", "sagittal", "3d"];

function dicomFilter(w: number, l: number): string {
  const contrast   = Math.max(0.3, Math.min(4.0, 120 / w));
  const brightness = Math.max(0.3, Math.min(2.0, 0.5 + l / 80));
  return `contrast(${(contrast * 0.6 + 0.4).toFixed(2)}) brightness(${brightness.toFixed(2)})`;
}

export function MRIViewer() {
  const isOpen      = useMRIStore((s) => s.isOpen);
  const view        = useMRIStore((s) => s.view);
  const slice       = useMRIStore((s) => s.slice);
  const windowWidth = useMRIStore((s) => s.windowWidth);
  const windowLevel = useMRIStore((s) => s.windowLevel);
  const close       = useMRIStore((s) => s.close);
  const setView     = useMRIStore((s) => s.setView);
  const setSlice    = useMRIStore((s) => s.setSlice);
  const setWindow   = useMRIStore((s) => s.setWindow);

  const meta = MRI_VIEW_META[view];
  const src  = `${meta.path}${String(slice).padStart(2, "0")}.jpeg`;

  const [loaded, setLoaded]   = useState(false);
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<{ startX: number; startY: number; w: number; l: number } | null>(null);

  useEffect(() => { setLoaded(false); }, [src]);

  // Keyboard nav while viewer is open
  useEffect(() => {
    if (!isOpen) return;
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      const s = useMRIStore.getState();
      switch (e.key) {
        case "ArrowLeft":  e.preventDefault(); s.setSlice(s.slice - 1); break;
        case "ArrowRight": e.preventDefault(); s.setSlice(s.slice + 1); break;
        case "ArrowUp": {
          e.preventDefault();
          const i = VIEW_ORDER.indexOf(s.view);
          if (i > 0) s.setView(VIEW_ORDER[i - 1]);
          break;
        }
        case "ArrowDown": {
          e.preventDefault();
          const i = VIEW_ORDER.indexOf(s.view);
          if (i < VIEW_ORDER.length - 1) s.setView(VIEW_ORDER[i + 1]);
          break;
        }
        case "Escape": s.close(); break;
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  // Click+drag on image = interactive window/level (standard DICOM behaviour)
  function onImageMouseDown(e: React.MouseEvent) {
    if (e.button !== 0) return;
    dragRef.current = { startX: e.clientX, startY: e.clientY, w: windowWidth, l: windowLevel };
    setDragging(true);
  }

  useEffect(() => {
    if (!dragging) return;
    function onMove(e: MouseEvent) {
      if (!dragRef.current) return;
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      const newW = Math.max(20, Math.min(400, dragRef.current.w + dx * 2));
      const newL = Math.max(5,  Math.min(100, dragRef.current.l - dy * 0.3));
      setWindow(Math.round(newW), Math.round(newL));
    }
    function onUp() { setDragging(false); }
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [dragging, setWindow]);

  if (!isOpen) return null;

  const atFirst  = slice <= 0;
  const atLast   = slice >= meta.count - 1;
  const filter   = dicomFilter(windowWidth, windowLevel);
  const presets  = WINDOW_PRESETS["MRI"];
  const seriesLabel = `T1 Brain MRI · ${meta.label}`;

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        right: 0,
        width: 500,
        height: "100vh",
        zIndex: 45,
        background: "#080a0f",
        borderLeft: "1px solid rgba(60,80,110,0.5)",
        display: "flex",
        flexDirection: "column",
        fontFamily: "'Courier New', monospace",
        boxShadow: "-8px 0 32px rgba(0,0,0,0.7)",
        userSelect: dragging ? "none" : "auto",
      }}
    >
      {/* ── Header ─────────────────────────────────────────────────── */}
      <div
        style={{
          flexShrink: 0,
          padding: "10px 14px",
          background: "rgba(0,0,0,0.6)",
          borderBottom: "1px solid rgba(60,80,110,0.4)",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 9, color: "#5FA8D3", letterSpacing: "0.14em", textTransform: "uppercase" }}>
            NeuroAtlas · MRI Reference
          </div>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#C8D8E8", marginTop: 1 }}>
            Brain Imaging Atlas
          </div>
        </div>

        <div style={{ fontSize: 10, color: "rgba(100,150,200,0.6)", letterSpacing: "0.08em", fontWeight: 600 }}>
          T1 MRI
        </div>

        <button
          onClick={close}
          aria-label="Close viewer"
          style={{
            background: "none",
            border: "none",
            color: "rgba(160,185,210,0.6)",
            fontSize: 22,
            lineHeight: 1,
            cursor: "pointer",
            padding: "0 2px",
          }}
        >
          ×
        </button>
      </div>

      {/* ── View tabs ──────────────────────────────────────────────── */}
      <div
        style={{
          display: "flex",
          background: "rgba(0,0,0,0.4)",
          borderBottom: "1px solid rgba(60,80,110,0.3)",
          flexShrink: 0,
        }}
      >
        {VIEW_ORDER.map((v) => {
          const active = v === view;
          return (
            <button
              key={v}
              onClick={() => setView(v)}
              style={{
                flex: 1,
                padding: "7px 0",
                fontSize: 10,
                fontWeight: 600,
                fontFamily: "inherit",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                cursor: "pointer",
                border: "none",
                background: "none",
                color: active ? "#5FA8D3" : "rgba(140,170,200,0.45)",
                borderBottom: active ? "2px solid #5FA8D3" : "2px solid transparent",
                marginBottom: -1,
              }}
            >
              {MRI_VIEW_META[v].label}
            </button>
          );
        })}
      </div>

      {/* ── Image area ─────────────────────────────────────────────── */}
      <div
        style={{
          flex: 1,
          position: "relative",
          overflow: "hidden",
          background: "#000",
          cursor: dragging ? "ew-resize" : "crosshair",
        }}
        onMouseDown={onImageMouseDown}
      >
        <img
          key={src}
          ref={(el) => { if (el && el.complete && el.naturalWidth > 0) setLoaded(true); }}
          src={src}
          alt={`${meta.label} MRI slice ${slice + 1} of ${meta.count}`}
          loading="lazy"
          draggable={false}
          onLoad={() => setLoaded(true)}
          onError={() => setLoaded(true)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            filter,
            opacity: loaded ? 1 : 0,
            transition: "opacity 0.1s ease",
            pointerEvents: "none",
          }}
        />

        {/* Loading */}
        {!loaded && (
          <div style={{
            position: "absolute", inset: 0, display: "flex",
            alignItems: "center", justifyContent: "center",
            color: "rgba(100,140,180,0.5)", fontSize: 11, letterSpacing: "0.08em",
            pointerEvents: "none",
          }}>
            LOADING…
          </div>
        )}

        {/* ── DICOM corner overlays ─────────────────────────────── */}
        {/* Top-left: series info */}
        <div style={{
          position: "absolute", top: 8, left: 10,
          fontSize: 10, lineHeight: 1.5, color: "rgba(180,210,230,0.8)",
          textShadow: "0 1px 3px rgba(0,0,0,0.9)", pointerEvents: "none",
          letterSpacing: "0.04em",
        }}>
          <div>{seriesLabel.toUpperCase()}</div>
          <div style={{ color: "rgba(150,185,215,0.55)" }}>EDUCATIONAL USE ONLY</div>
        </div>

        {/* Top-right: window/level */}
        <div style={{
          position: "absolute", top: 8, right: 10, textAlign: "right",
          fontSize: 10, lineHeight: 1.5, color: "rgba(180,210,230,0.8)",
          textShadow: "0 1px 3px rgba(0,0,0,0.9)", pointerEvents: "none",
          letterSpacing: "0.04em",
        }}>
          <div>W: {windowWidth} &nbsp; L: {windowLevel}</div>
          <div style={{ color: "rgba(150,185,215,0.55)" }}>
            {dragging ? "ADJUSTING…" : "DRAG TO WINDOW"}
          </div>
        </div>

        {/* Bottom-left: slice position */}
        <div style={{
          position: "absolute", bottom: 8, left: 10,
          fontSize: 10, lineHeight: 1.5, color: "rgba(180,210,230,0.8)",
          textShadow: "0 1px 3px rgba(0,0,0,0.9)", pointerEvents: "none",
          letterSpacing: "0.04em",
        }}>
          <div>SL: {String(slice + 1).padStart(2, "0")} / {meta.count}</div>
        </div>

        {/* Bottom-right: source */}
        <div style={{
          position: "absolute", bottom: 8, right: 10, textAlign: "right",
          fontSize: 9, color: "rgba(120,155,185,0.6)",
          textShadow: "0 1px 3px rgba(0,0,0,0.9)", pointerEvents: "none",
          letterSpacing: "0.04em",
        }}>
          M. DEBOWSKI 2018 · CC BY-NC-SA
        </div>

        {/* Prev/Next arrows */}
        <button
          onClick={() => setSlice(slice - 1)}
          disabled={atFirst}
          aria-label="Previous slice"
          style={{
            position: "absolute", top: "50%", left: 6, transform: "translateY(-50%)",
            background: "rgba(0,0,0,0.55)", border: "1px solid rgba(255,255,255,0.12)",
            color: "rgba(200,220,240,0.8)", width: 28, height: 44, borderRadius: 3,
            fontSize: 20, cursor: atFirst ? "default" : "pointer", opacity: atFirst ? 0.2 : 0.8,
            fontFamily: "inherit",
          }}
        >
          ‹
        </button>
        <button
          onClick={() => setSlice(slice + 1)}
          disabled={atLast}
          aria-label="Next slice"
          style={{
            position: "absolute", top: "50%", right: 6, transform: "translateY(-50%)",
            background: "rgba(0,0,0,0.55)", border: "1px solid rgba(255,255,255,0.12)",
            color: "rgba(200,220,240,0.8)", width: 28, height: 44, borderRadius: 3,
            fontSize: 20, cursor: atLast ? "default" : "pointer", opacity: atLast ? 0.2 : 0.8,
            fontFamily: "inherit",
          }}
        >
          ›
        </button>
      </div>

      {/* ── Slice scrubber ─────────────────────────────────────────── */}
      <div
        style={{
          flexShrink: 0,
          padding: "8px 14px",
          background: "rgba(0,0,0,0.5)",
          borderTop: "1px solid rgba(60,80,110,0.3)",
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <span style={{ fontSize: 10, color: "rgba(140,170,200,0.6)", minWidth: 64, letterSpacing: "0.04em" }}>
          SLICE {String(slice + 1).padStart(2, "0")}/{meta.count}
        </span>
        <input
          type="range"
          min={0}
          max={meta.count - 1}
          value={slice}
          onChange={(e) => setSlice(Number(e.target.value))}
          style={{ flex: 1, accentColor: "#5FA8D3", cursor: "pointer" }}
        />
        <span style={{ fontSize: 10, color: "#5FA8D3", minWidth: 40, textAlign: "right", letterSpacing: "0.06em" }}>
          {meta.label.toUpperCase()}
        </span>
      </div>

      {/* ── Window / Level controls ─────────────────────────────────── */}
      <div
        style={{
          flexShrink: 0,
          padding: "8px 14px 10px",
          background: "rgba(0,0,0,0.4)",
          borderTop: "1px solid rgba(60,80,110,0.25)",
        }}
      >
        {/* W/L sliders */}
        <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 9, color: "rgba(120,160,200,0.6)", letterSpacing: "0.1em", width: 14 }}>W</span>
            <input
              type="range" min={20} max={400} step={5} value={windowWidth}
              onChange={(e) => setWindow(Number(e.target.value), windowLevel)}
              style={{ flex: 1, accentColor: "#5FA8D3" }}
            />
            <span style={{ fontSize: 10, color: "rgba(160,200,230,0.8)", width: 28, textAlign: "right" }}>
              {windowWidth}
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 9, color: "rgba(120,160,200,0.6)", letterSpacing: "0.1em", width: 14 }}>L</span>
            <input
              type="range" min={5} max={100} step={1} value={windowLevel}
              onChange={(e) => setWindow(windowWidth, Number(e.target.value))}
              style={{ flex: 1, accentColor: "#5FA8D3" }}
            />
            <span style={{ fontSize: 10, color: "rgba(160,200,230,0.8)", width: 28, textAlign: "right" }}>
              {windowLevel}
            </span>
          </div>
        </div>

        {/* Presets */}
        <div style={{ display: "flex", gap: 4, marginTop: 7 }}>
          {presets.map((p) => {
            const active = p.w === windowWidth && p.l === windowLevel;
            return (
              <button
                key={p.label}
                onClick={() => setWindow(p.w, p.l)}
                style={{
                  flex: 1,
                  padding: "3px 0",
                  fontSize: 9,
                  fontFamily: "inherit",
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  cursor: "pointer",
                  border: `1px solid ${active ? "#5FA8D3" : "rgba(80,110,140,0.35)"}`,
                  borderRadius: 3,
                  background: active ? "rgba(30,70,110,0.5)" : "rgba(0,0,0,0.3)",
                  color: active ? "#5FA8D3" : "rgba(120,160,200,0.55)",
                }}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Attribution ────────────────────────────────────────────── */}
      <div
        style={{
          flexShrink: 0,
          padding: "6px 14px",
          borderTop: "1px solid rgba(60,80,110,0.2)",
          fontSize: 9,
          color: "rgba(100,135,170,0.55)",
          letterSpacing: "0.04em",
          lineHeight: 1.5,
        }}
      >
        Healthy adult brain · M. Debowski 2018 · Radiopaedia.org · CC BY-NC-SA 4.0
        <br />
        Drag image to adjust windowing · ← → keys for slices
      </div>
    </div>
  );
}
