import React, { useEffect, useState } from "react";
import { diseaseMap, regionsForStage } from "../data/diseases";
import type { DiseaseStage, PathologyEffect } from "../data/diseases";
import { useDiseaseStore } from "../store/useDiseaseStore";
import { pathwayMap, CATEGORY_LABELS } from "../data/pathways";
import { structures } from "../data/structures";
import { DiseaseBrain } from "./DiseaseBrain";
import { diseaseImaging } from "../data/diseaseImaging";
import { MRI_VIEW_META, WINDOW_PRESETS } from "../store/useMRIStore";
import type { MRIView, MRIModality } from "../store/useMRIStore";
import { UI } from "../theme";

const EFFECT_COLORS: Record<PathologyEffect, string> = {
  atrophy:       "#9A8A72",
  hyperactivity: "#FF4422",
  hypoactivity:  "#5A88B0",
  degeneration:  "#D06A20",
};
const EFFECT_LABELS: Record<PathologyEffect, string> = {
  atrophy: "Atrophy", hyperactivity: "Hyperactivity",
  hypoactivity: "Hypoactivity", degeneration: "Degeneration",
};

function displayName(regionId: string): string {
  const s = structures[regionId];
  if (s) return s.name;
  const w = regionId.replace(/_/g, " ");
  return w.charAt(0).toUpperCase() + w.slice(1);
}

const STAGE_VALUES: DiseaseStage[] = [1, 2, 3];
const VIEW_ORDER: MRIView[] = ["axial", "coronal", "sagittal"];

// Simple slice viewer (works for any image array)
function SliceViewer({
  images,
  modality,
  accent,
}: {
  images: { src: string; caption: string; sequence: string; license: string }[];
  modality: MRIModality;
  accent: string;
}) {
  const [idx, setIdx] = useState(0);

  // When image list changes (disease/modality switch) → reset to slice 0
  useEffect(() => { setIdx(0); }, [images]);

  if (images.length === 0) return null;

  const img = images[Math.min(idx, images.length - 1)];
  const isStack = images.length > 3;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Image */}
      <div style={{
        flex: "0 0 240px",
        background: "#000",
        position: "relative",
        overflow: "hidden",
        flexShrink: 0,
      }}>
        <img
          src={img.src}
          alt={img.caption}
          draggable={false}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            display: "block",
            // CT images are JPEG photos that are already grayscale; MRI colored annotated keep color
            filter: modality === "CT" ? "grayscale(1) contrast(1.4) brightness(1.1)" : "none",
          }}
        />
        {/* DICOM-style overlay */}
        <div style={{
          position: "absolute", top: 7, left: 9,
          fontSize: 9, color: "rgba(200,225,245,0.85)",
          textShadow: "0 1px 3px #000",
          fontFamily: "monospace", letterSpacing: "0.04em",
          pointerEvents: "none", lineHeight: 1.5,
        }}>
          <div>{img.sequence.toUpperCase()}</div>
          <div style={{ color: "rgba(160,195,225,0.5)" }}>{modality}</div>
        </div>
        <div style={{
          position: "absolute", bottom: 7, left: 9,
          fontSize: 8, color: "rgba(140,175,210,0.55)",
          fontFamily: "monospace", pointerEvents: "none",
        }}>
          {String(idx + 1).padStart(2, "0")}/{String(images.length).padStart(2, "0")}
        </div>

        {/* Prev / Next arrows */}
        {images.length > 1 && (
          <>
            <button
              onClick={() => setIdx((i) => Math.max(0, i - 1))}
              disabled={idx === 0}
              style={{ position: "absolute", top: "50%", left: 5, transform: "translateY(-50%)", background: "rgba(0,0,0,0.55)", border: "1px solid rgba(255,255,255,0.12)", color: "rgba(210,230,245,0.85)", width: 26, height: 40, borderRadius: 3, fontSize: 18, cursor: idx === 0 ? "default" : "pointer", opacity: idx === 0 ? 0.2 : 0.8 }}>
              ‹
            </button>
            <button
              onClick={() => setIdx((i) => Math.min(images.length - 1, i + 1))}
              disabled={idx === images.length - 1}
              style={{ position: "absolute", top: "50%", right: 5, transform: "translateY(-50%)", background: "rgba(0,0,0,0.55)", border: "1px solid rgba(255,255,255,0.12)", color: "rgba(210,230,245,0.85)", width: 26, height: 40, borderRadius: 3, fontSize: 18, cursor: idx === images.length - 1 ? "default" : "pointer", opacity: idx === images.length - 1 ? 0.2 : 0.8 }}>
              ›
            </button>
          </>
        )}
      </div>

      {/* Scrubber for stacks; dots for small galleries */}
      {isStack ? (
        <div style={{
          flexShrink: 0, padding: "5px 12px",
          background: "rgba(0,0,0,0.45)",
          borderTop: "1px solid rgba(60,80,110,0.25)",
          display: "flex", alignItems: "center", gap: 8,
        }}>
          <input
            type="range" min={0} max={images.length - 1} value={idx}
            onChange={(e) => setIdx(Number(e.target.value))}
            style={{ flex: 1, accentColor: accent }}
          />
          <span style={{ fontSize: 9, color: "rgba(140,175,210,0.6)", fontFamily: "monospace", minWidth: 36, textAlign: "right" }}>
            {idx + 1} / {images.length}
          </span>
        </div>
      ) : images.length > 1 ? (
        <div style={{ flexShrink: 0, display: "flex", gap: 5, padding: "6px 12px", background: "rgba(0,0,0,0.35)" }}>
          {images.map((_, i) => (
            <div key={i} onClick={() => setIdx(i)}
              style={{ width: 7, height: 7, borderRadius: "50%", cursor: "pointer", background: i === idx ? accent : "rgba(100,140,180,0.3)" }} />
          ))}
        </div>
      ) : null}

      {/* Caption + license */}
      <div style={{
        flexShrink: 0,
        padding: "5px 12px 4px",
        borderTop: "1px solid rgba(60,80,110,0.2)",
        background: "rgba(0,0,0,0.3)",
      }}>
        <div style={{ fontSize: 10, color: UI.textSub, lineHeight: 1.4 }}>{img.caption}</div>
        <div style={{ fontSize: 8, color: "rgba(100,135,170,0.5)", marginTop: 2 }}>{img.license}</div>
      </div>
    </div>
  );
}

// Reference brain viewer (when no disease images exist for a modality)
function ReferenceBrainViewer({
  modality,
  diseaseId,
}: {
  modality: MRIModality;
  diseaseId: string;
}) {
  const imaging = diseaseImaging[diseaseId];
  const [view, setView]   = useState<MRIView>((imaging?.recommendedView as MRIView | undefined) ?? "axial");
  const [slice, setSlice] = useState(imaging?.recommendedSlice ?? 37);
  const [ww, setWw]       = useState(80);
  const [wl, setWl]       = useState(40);

  const meta   = MRI_VIEW_META[view];
  const src    = `${meta.path}${String(slice).padStart(2, "0")}.jpeg`;
  const presets = WINDOW_PRESETS[modality];

  useEffect(() => {
    const p = WINDOW_PRESETS[modality][0];
    setWw(p.w); setWl(p.l);
  }, [modality]);

  const contrast   = Math.max(0.3, Math.min(4.0, 120 / ww));
  const brightness = Math.max(0.3, Math.min(2.0, 0.5 + wl / 80));
  const filter     = modality === "CT"
    ? `grayscale(1) contrast(${contrast.toFixed(2)}) brightness(${brightness.toFixed(2)})`
    : `contrast(${(contrast * 0.6 + 0.4).toFixed(2)}) brightness(${brightness.toFixed(2)})`;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Notice */}
      <div style={{
        flexShrink: 0, padding: "5px 12px",
        background: "rgba(180,150,0,0.08)",
        borderBottom: "1px solid rgba(180,150,0,0.2)",
        fontSize: 9, color: "rgba(200,175,80,0.8)", letterSpacing: "0.04em",
      }}>
        Reference healthy brain shown · No {modality} images available for this condition
      </div>

      {/* View selector */}
      <div style={{ flexShrink: 0, display: "flex", gap: 4, padding: "6px 12px", background: "rgba(0,0,0,0.4)", borderBottom: "1px solid rgba(60,80,110,0.2)" }}>
        {VIEW_ORDER.map((v) => (
          <button key={v} onClick={() => { setView(v); setSlice(Math.floor(MRI_VIEW_META[v].count / 2)); }}
            style={{
              padding: "2px 8px", fontSize: 9, letterSpacing: "0.05em", textTransform: "uppercase",
              border: `1px solid ${view === v ? "#5FA8D3" : "rgba(80,110,140,0.3)"}`,
              borderRadius: 3, cursor: "pointer",
              background: view === v ? "rgba(30,70,110,0.45)" : "transparent",
              color: view === v ? "#5FA8D3" : "rgba(120,160,200,0.45)",
            }}>
            {MRI_VIEW_META[v].label}
          </button>
        ))}
      </div>

      {/* Image */}
      <div style={{ flex: "0 0 200px", background: "#000", overflow: "hidden", position: "relative", flexShrink: 0 }}>
        <img
          src={src}
          alt={`Reference ${meta.label} slice ${slice + 1}`}
          draggable={false}
          style={{ width: "100%", height: "100%", objectFit: "contain", filter, display: "block" }}
        />
        <button onClick={() => setSlice(Math.max(0, slice - 1))} disabled={slice <= 0}
          style={{ position: "absolute", top: "50%", left: 4, transform: "translateY(-50%)", background: "rgba(0,0,0,0.5)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(210,230,245,0.8)", width: 22, height: 34, borderRadius: 2, fontSize: 16, cursor: "pointer", opacity: slice <= 0 ? 0.2 : 0.7 }}>‹</button>
        <button onClick={() => setSlice(Math.min(meta.count - 1, slice + 1))} disabled={slice >= meta.count - 1}
          style={{ position: "absolute", top: "50%", right: 4, transform: "translateY(-50%)", background: "rgba(0,0,0,0.5)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(210,230,245,0.8)", width: 22, height: 34, borderRadius: 2, fontSize: 16, cursor: "pointer", opacity: slice >= meta.count - 1 ? 0.2 : 0.7 }}>›</button>
      </div>

      {/* Scrubber + W/L presets */}
      <div style={{ flexShrink: 0, padding: "4px 12px", background: "rgba(0,0,0,0.4)", borderTop: "1px solid rgba(60,80,110,0.2)", display: "flex", alignItems: "center", gap: 6 }}>
        <input type="range" min={0} max={meta.count - 1} value={slice}
          onChange={(e) => setSlice(Number(e.target.value))}
          style={{ flex: 1, accentColor: "#5FA8D3" }} />
      </div>
      <div style={{ flexShrink: 0, padding: "3px 12px 5px", background: "rgba(0,0,0,0.3)", borderTop: "1px solid rgba(60,80,110,0.15)", display: "flex", gap: 4 }}>
        {presets.map((p) => {
          const active = p.w === ww && p.l === wl;
          return (
            <button key={p.label} onClick={() => { setWw(p.w); setWl(p.l); }}
              style={{ flex: 1, padding: "2px 0", fontSize: 8, letterSpacing: "0.07em", textTransform: "uppercase", cursor: "pointer", border: `1px solid ${active ? "#5FA8D3" : "rgba(80,110,140,0.3)"}`, borderRadius: 2, background: active ? "rgba(30,70,110,0.4)" : "transparent", color: active ? "#5FA8D3" : "rgba(110,150,190,0.5)" }}>
              {p.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// Disease Imaging Tab (MRI/CT toggle + viewer + findings)
function DiseaseImagingTab({
  diseaseId,
  diseaseColour,
}: {
  diseaseId: string;
  diseaseColour: string;
}) {
  const imaging   = diseaseImaging[diseaseId];
  const hasCT     = (imaging?.ct?.images?.length ?? 0) > 0;
  const [modality, setModality] = useState<MRIModality>("MRI");
  const modeData  = modality === "MRI" ? imaging?.mri : imaging?.ct;
  const images    = modeData?.images ?? [];
  const hasImages = images.length > 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", fontFamily: "system-ui, sans-serif" }}>
      {/* Modality tabs — CT tab only shown when actual CT images exist */}
      {hasCT ? (
        <div style={{ flexShrink: 0, display: "flex", background: "rgba(0,0,0,0.55)", borderBottom: "1px solid rgba(60,80,110,0.3)" }}>
          {(["MRI", "CT"] as MRIModality[]).map((m) => (
            <button key={m} onClick={() => setModality(m)}
              style={{
                flex: 1, padding: "8px 0", fontSize: 11, fontWeight: 700,
                letterSpacing: "0.08em", border: "none", cursor: "pointer",
                background: modality === m ? (m === "MRI" ? "rgba(30,70,120,0.55)" : "rgba(90,30,30,0.55)") : "transparent",
                color: modality === m ? (m === "MRI" ? "#5FA8D3" : "#C25048") : "rgba(140,170,200,0.4)",
                borderBottom: modality === m ? `2px solid ${m === "MRI" ? "#5FA8D3" : "#C25048"}` : "2px solid transparent",
                marginBottom: -1,
              }}>
              {m}
            </button>
          ))}
        </div>
      ) : (
        <div style={{ flexShrink: 0, padding: "6px 12px", background: "rgba(0,0,0,0.55)", borderBottom: "1px solid rgba(60,80,110,0.3)", display: "flex", alignItems: "center" }}>
          <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", color: "#5FA8D3" }}>MRI</span>
        </div>
      )}

      {/* Viewer — takes remaining space */}
      <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
        {hasImages ? (
          <SliceViewer images={images} modality={modality} accent={diseaseColour} />
        ) : (
          <ReferenceBrainViewer modality={modality} diseaseId={diseaseId} />
        )}
      </div>

      {/* Key findings always shown at the bottom */}
      {modeData && (
        <div style={{
          flexShrink: 0,
          maxHeight: "38%",
          overflowY: "auto",
          padding: "9px 12px 12px",
          borderTop: "1px solid rgba(60,80,110,0.3)",
          background: "rgba(0,0,0,0.15)",
        }}>
          <div style={{ fontSize: 9, color: "#5FA8D3", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 5 }}>
            Key {modality} Findings
          </div>
          <div style={{
            fontSize: 11, fontWeight: 600, color: UI.text, marginBottom: 7, lineHeight: 1.3,
            padding: "5px 8px",
            background: `${diseaseColour}18`,
            borderLeft: `2px solid ${diseaseColour}`,
            borderRadius: "0 4px 4px 0",
          }}>
            {modeData.headline}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
            {modeData.findings.map((f, i) => (
              <div key={i} style={{ display: "flex", gap: 7, alignItems: "flex-start" }}>
                <span style={{ color: diseaseColour, flexShrink: 0, fontSize: 10, marginTop: 1 }}>·</span>
                <span style={{ fontSize: 10, color: UI.textSub, lineHeight: 1.45 }}>{f}</span>
              </div>
            ))}
          </div>
          {imaging?.imagingNote && (
            <div style={{ marginTop: 8, fontSize: 9, color: "rgba(180,160,80,0.8)", background: "rgba(180,150,0,0.07)", borderRadius: 4, padding: "5px 8px", lineHeight: 1.5, borderLeft: "2px solid rgba(180,150,0,0.3)" }}>
              {imaging.imagingNote}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Main DiseasePanel
export function DiseasePanel() {
  const activeDiseaseId = useDiseaseStore((s) => s.activeDiseaseId);
  const stage           = useDiseaseStore((s) => s.stage);
  const setStage        = useDiseaseStore((s) => s.setStage);
  const setDisease      = useDiseaseStore((s) => s.setDisease);

  const [shown, setShown]         = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "imaging">("overview");

  useEffect(() => {
    if (activeDiseaseId) {
      const id = requestAnimationFrame(() => setShown(true));
      setActiveTab("overview");
      return () => cancelAnimationFrame(id);
    }
    setShown(false);
  }, [activeDiseaseId]);

  if (!activeDiseaseId) return null;
  const disease = diseaseMap[activeDiseaseId];
  if (!disease) return null;

  const active   = regionsForStage(disease, stage);
  const byEffect = new Map<PathologyEffect, string[]>();
  for (const r of active) {
    const arr = byEffect.get(r.effect) ?? [];
    arr.push(r.regionId);
    byEffect.set(r.effect, arr);
  }

  return (
    <div style={{
      position: "fixed", right: 0, top: 0,
      width: "42vw", height: "100vh",
      background: UI.panelBg,
      backdropFilter: "blur(12px)",
      WebkitBackdropFilter: "blur(12px)",
      borderLeft: `2px solid ${disease.colour}`,
      boxShadow: "-12px 0 40px rgba(0,0,0,0.55)",
      transform: shown ? "translateX(0)" : "translateX(100%)",
      transition: "transform 0.35s cubic-bezier(0.22,1,0.36,1)",
      zIndex: 40,
      display: "flex", flexDirection: "column",
      fontFamily: "system-ui, sans-serif",
      color: UI.text, overflow: "hidden",
    }}>
      {/* ── Header + tabs ─────────────────────────────────────────── */}
      <div style={{ flexShrink: 0, padding: "12px 16px 0", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, paddingBottom: 10 }}>
          <span style={{ width: 12, height: 12, borderRadius: "50%", background: disease.colour, boxShadow: `0 0 10px ${disease.colour}`, flexShrink: 0 }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#FFF", lineHeight: 1.2 }}>{disease.name}</div>
            <div style={{ fontSize: 11, fontStyle: "italic", color: disease.colour, marginTop: 2 }}>{disease.tagline}</div>
          </div>
          <button onClick={() => setDisease(null)} title="Close"
            style={{ cursor: "pointer", width: 28, height: 28, borderRadius: "50%", border: "1px solid rgba(255,255,255,0.18)", background: "rgba(255,255,255,0.05)", color: "rgba(255,255,255,0.85)", fontSize: 16, lineHeight: 1, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            ×
          </button>
        </div>
        <div style={{ display: "flex" }}>
          {(["overview", "imaging"] as const).map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              style={{
                flex: 1, padding: "6px 0", fontSize: 11, fontWeight: 600,
                cursor: "pointer", border: "none", background: "none",
                color: activeTab === tab ? disease.colour : UI.textSub,
                borderBottom: activeTab === tab ? `2px solid ${disease.colour}` : "2px solid transparent",
                marginBottom: -1, transition: "color 0.15s ease",
              }}>
              {tab === "imaging" ? "MRI / CT" : "Overview"}
            </button>
          ))}
        </div>
      </div>

      {/* ── OVERVIEW ──────────────────────────────────────────────── */}
      {activeTab === "overview" && (
        <>
          <div style={{ flex: "0 0 46%", position: "relative", borderBottom: `1px solid ${disease.colour}44`, boxShadow: "inset 0 0 40px rgba(0,0,0,0.6)" }}>
            <DiseaseBrain disease={disease} stage={stage} autoClip={disease.autoClip} />
          </div>
          <div style={{ flex: 1, overflowY: "auto", padding: "14px 16px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
            {/* Stage slider */}
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 11, opacity: 0.6, width: 38, flexShrink: 0 }}>Stage</span>
                <input type="range" min={1} max={3} step={1} value={stage}
                  onChange={(e) => setStage(Number(e.target.value) as DiseaseStage)}
                  style={{ flex: 1, accentColor: disease.colour, cursor: "pointer" }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4, paddingLeft: 48 }}>
                {STAGE_VALUES.map((s) => (
                  <span key={s} style={{ fontSize: 11, fontWeight: stage === s ? 700 : 400, color: stage === s ? disease.colour : UI.textSub, transition: "color 0.2s ease" }}>
                    {disease.stageLabels[s - 1]}
                  </span>
                ))}
              </div>
            </div>
            <Divider />
            <button onClick={() => setActiveTab("imaging")}
              style={{
                padding: "8px 14px", fontSize: 11, fontWeight: 600,
                cursor: "pointer", border: `1px solid ${disease.colour}55`,
                borderRadius: 6, background: `${disease.colour}14`,
                color: disease.colour, letterSpacing: "0.03em",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              }}>
              View MRI / CT Imaging →
            </button>
            <Divider />
            {disease.relatedPathwayIds.length > 0 && (
              <div>
                <SectionLabel>Affected pathways</SectionLabel>
                <div style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 6 }}>
                  {disease.relatedPathwayIds.map((pid) => {
                    const p = pathwayMap[pid];
                    if (!p) return null;
                    return (
                      <div key={pid} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ width: 8, height: 8, borderRadius: "50%", background: p.color, flexShrink: 0, boxShadow: `0 0 6px ${p.color}` }} />
                        <span style={{ fontSize: 12, color: UI.text, flex: 1 }}>{p.name}</span>
                        <span style={{ fontSize: 10, color: UI.textSub }}>{CATEGORY_LABELS[p.category]}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            <Divider />
            <div>
              <SectionLabel>Affected regions · Stage {stage}</SectionLabel>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 6 }}>
                {[...byEffect.entries()].map(([effect, regionIds]) => (
                  <div key={effect}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                      <span style={{ width: 7, height: 7, borderRadius: "50%", background: EFFECT_COLORS[effect], flexShrink: 0 }} />
                      <span style={{ fontSize: 10, opacity: 0.6 }}>{EFFECT_LABELS[effect]}</span>
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginLeft: 13 }}>
                      {regionIds.map((id) => (
                        <span key={id} style={{ fontSize: 10, padding: "2px 8px", borderRadius: 10, background: UI.tileIdle, color: UI.text, whiteSpace: "nowrap" }}>
                          {displayName(id)}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <Divider />
            <div style={{ fontSize: 11, lineHeight: 1.6, color: UI.textSub, background: UI.tileIdle, borderRadius: 8, padding: "10px 12px" }}>
              {disease.description}
            </div>
          </div>
        </>
      )}

      {/* ── IMAGING TAB ───────────────────────────────────────────── */}
      {activeTab === "imaging" && (
        <div style={{ flex: 1, overflow: "hidden" }}>
          <DiseaseImagingTab diseaseId={activeDiseaseId} diseaseColour={disease.colour} />
        </div>
      )}
    </div>
  );
}

function Divider() {
  return <div style={{ height: 1, background: "rgba(255,255,255,0.07)", flexShrink: 0 }} />;
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", opacity: 0.45 }}>
      {children}
    </div>
  );
}
