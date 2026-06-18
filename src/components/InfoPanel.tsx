import { useEffect, useState } from "react";
import { anatomyData, ExpandableItem } from "../data/structures";
import { useBrainStore } from "../store/useBrainStore";
import { usePathwayStore } from "../store/usePathwayStore";
import { useAssessmentStore, ToolsMode } from "../store/useAssessmentStore";
import { useLesionStore } from "../store/useLesionStore";
import { pathwayMap } from "../data/pathways";
import { ClinicalToolsTab } from "./ClinicalToolsTab";
import { StrokeTab } from "./StrokeTab";
import { COLORS, UI } from "../theme";

type Tab = "function" | "clinical" | "tools" | "stroke";

// Expandable bullet item
function BulletItem({ item }: { item: ExpandableItem }) {
  const [open, setOpen] = useState(false);
  return (
    <li style={{ marginBottom: 6, listStyle: "none" }}>
      <button
        onClick={() => setOpen((v) => !v)}
        style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", cursor: "pointer", padding: 0, width: "100%", textAlign: "left" }}
      >
        <span style={{
          flexShrink: 0, width: 14, height: 14, borderRadius: 3,
          border: `1.5px solid ${COLORS.highlight}`,
          background: open ? COLORS.highlight : "transparent",
          display: "flex", alignItems: "center", justifyContent: "center", transition: "background 0.15s",
        }}>
          <svg width="7" height="7" viewBox="0 0 7 7" fill="none">
            {open
              ? <line x1="1" y1="3.5" x2="6" y2="3.5" stroke="#1a0e06" strokeWidth="1.5" strokeLinecap="round" />
              : <>
                  <line x1="3.5" y1="1" x2="3.5" y2="6" stroke={COLORS.highlight} strokeWidth="1.5" strokeLinecap="round" />
                  <line x1="1" y1="3.5" x2="6" y2="3.5" stroke={COLORS.highlight} strokeWidth="1.5" strokeLinecap="round" />
                </>
            }
          </svg>
        </span>
        <span style={{ fontSize: 12, color: UI.text, fontWeight: 500 }}>{item.name}</span>
      </button>
      {open && (
        <p style={{ margin: "5px 0 0 20px", fontSize: 11, lineHeight: 1.6, color: UI.textSub }}>
          {item.description}
        </p>
      )}
    </li>
  );
}

function ItemList({ label, items }: { label: string; items: ExpandableItem[] }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase", color: UI.accent, fontWeight: 600, marginBottom: 6 }}>
        {label}
      </div>
      <ul style={{ margin: 0, padding: 0 }}>
        {items.map((item) => <BulletItem key={item.name} item={item} />)}
      </ul>
    </div>
  );
}

// Shared panel shell
function PanelShell({
  accentColor,
  children,
  onClose,
}: {
  accentColor: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div style={{
      position: "absolute", top: 24, left: 24, width: 272,
      maxHeight: "calc(100vh - 48px)", overflowY: "auto",
      background: UI.panelBg, backdropFilter: "blur(14px)",
      borderLeft: `3px solid ${accentColor}`,
      color: UI.text, borderRadius: "0 8px 8px 0",
      padding: "14px 16px 18px 18px",
      fontFamily: "system-ui, sans-serif",
      boxShadow: "0 4px 28px rgba(0,0,0,0.65)",
      userSelect: "none", scrollbarWidth: "none",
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

// Pathway-node panel (shown when a glowing marker is clicked)
function PathwayNodePanel() {
  const activePathwayId = usePathwayStore((s) => s.activePathwayId);
  const activeNodeId    = usePathwayStore((s) => s.activeNodeId);
  const setActiveNode   = usePathwayStore((s) => s.setActiveNode);

  if (!activePathwayId || !activeNodeId) return null;

  const pathway = pathwayMap[activePathwayId];
  const node    = pathway?.nodes.find((n) => n.id === activeNodeId);
  const region  = anatomyData[activeNodeId];
  if (!pathway || !node || !region) return null;

  return (
    <PanelShell accentColor={pathway.color} onClose={() => setActiveNode(null)}>
      {/* Pathway badge */}
      <div style={{
        display: "inline-flex", alignItems: "center", gap: 5,
        background: pathway.color + "20", border: `1px solid ${pathway.color}40`,
        borderRadius: 4, padding: "2px 8px", marginBottom: 8,
      }}>
        <div style={{ width: 6, height: 6, borderRadius: "50%", background: pathway.color }} />
        <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: pathway.color }}>
          {pathway.name}
        </span>
      </div>

      {/* Region name */}
      <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 3, lineHeight: 1.2, paddingRight: 18 }}>
        {region.name}
      </div>

      {/* Sub-region */}
      <div style={{ fontSize: 11, color: pathway.color, opacity: 0.85, marginBottom: 10, fontWeight: 500 }}>
        {node.subRegion}
      </div>

      {/* Role divider */}
      <div style={{ fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase", color: UI.textSub, marginBottom: 6 }}>
        Role in pathway
      </div>
      <p style={{ margin: "0 0 14px", fontSize: 12, lineHeight: 1.7, color: UI.text, fontStyle: "italic" }}>
        {node.role}
      </p>

      {/* Divider */}
      <div style={{ height: 1, background: UI.tileBorder, margin: "0 0 12px" }} />

      {/* General description */}
      <div style={{ fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase", color: UI.textSub, marginBottom: 5 }}>
        About this region
      </div>
      <div style={{ fontSize: 11, fontWeight: 500, color: UI.accent, marginBottom: 6 }}>
        {region.function}
      </div>
      <p style={{ margin: 0, fontSize: 12, lineHeight: 1.6, color: UI.textSub }}>
        {region.description}
      </p>
    </PanelShell>
  );
}

// Audience mode toggle (shown only on the Tools tab)
// A subtle pill toggle that switches the Tools panel between the clinician
// (scored scales) and curious-learner (gamified challenges) audiences. The
// active option gets an amber underline; the inactive one stays ghosted.
function ModeToggle() {
  const mode = useAssessmentStore((s) => s.mode);
  const setMode = useAssessmentStore((s) => s.setMode);

  const options: { value: ToolsMode; label: string }[] = [
    { value: "clinician", label: "Healthcare Educator" },
    { value: "curious", label: "Curious Learner" },
  ];

  return (
    <div style={{
      display: "flex", gap: 4, marginBottom: 12, padding: 3,
      background: UI.tileIdle, borderRadius: 6,
    }}>
      {options.map((opt) => {
        const active = mode === opt.value;
        return (
          <button
            key={opt.value}
            onClick={() => setMode(opt.value)}
            style={{
              flex: 1, padding: "5px 0", background: "transparent", border: "none",
              borderBottom: `2px solid ${active ? UI.accent : "transparent"}`,
              color: active ? UI.text : UI.textSub,
              fontSize: 11, fontWeight: 700, letterSpacing: "0.03em",
              cursor: "pointer", transition: "color 0.15s, border-color 0.15s",
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

// Standard region panel (click on brain mesh)
function RegionPanel() {
  const selectedId     = useBrainStore((s) => s.selectedId);
  const clearSelection = useBrainStore((s) => s.clearSelection);
  const lesionRegionId = useLesionStore((s) => s.lesionRegionId);
  const [tab, setTab]  = useState<Tab>("function");

  // The "stroke" tab only exists while THIS region is the active lesion.
  const isLesioned = !!selectedId && lesionRegionId === selectedId;

  // When a stroke is simulated on the shown region, jump to the stroke tab.
  useEffect(() => {
    if (isLesioned) setTab("stroke");
  }, [isLesioned]);

  // When the lesion is cleared (or the stroke tab no longer applies), fall back
  // to the function tab so we never sit on a tab that has disappeared.
  useEffect(() => {
    if (!isLesioned && tab === "stroke") setTab("function");
  }, [isLesioned, tab]);

  if (!selectedId) return null;
  const entry = anatomyData[selectedId];
  if (!entry) return null;

  const hasClinical = !!entry.clinicalNote ||
    (entry.disorders && entry.disorders.length > 0) ||
    (entry.hormones  && entry.hormones.length  > 0);

  // Build the visible tab list: "function" and "tools" are always available;
  // "clinical" only appears when there's clinical content for this region;
  // "stroke" only appears while this region is the active lesion.
  const tabs: Tab[] = [
    "function",
    ...(hasClinical ? ["clinical" as Tab] : []),
    "tools",
    ...(isLesioned ? ["stroke" as Tab] : []),
  ];

  return (
    <PanelShell accentColor={COLORS.highlight} onClose={clearSelection}>
      <div style={{ fontSize: 10, letterSpacing: "0.1em", textTransform: "uppercase", color: UI.accent, marginBottom: 4, opacity: 0.85 }}>
        {entry.hierarchy[entry.hierarchy.length - 1]}
      </div>
      <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 4, lineHeight: 1.2, paddingRight: 18 }}>
        {entry.name}
      </div>
      <div style={{ fontSize: 11, fontWeight: 500, color: UI.accent, marginBottom: 12 }}>
        {entry.function}
      </div>

      <div style={{ display: "flex", gap: 4, marginBottom: 12 }}>
        {tabs.map((t) => {
          const active = (tab === t) || (tab === "clinical" && !hasClinical && t === "function");
          return (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                flex: 1, padding: "5px 0",
                background: active ? UI.accent : UI.tileIdle,
                border: "none", borderRadius: 4,
                color: active ? "#0a0e14" : UI.textSub,
                fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase",
                cursor: "pointer", transition: "background 0.15s",
              }}
            >
              {t}
            </button>
          );
        })}
      </div>

      {/* Audience toggle: only relevant to (and shown on) the Tools tab. */}
      {tab === "tools" && <ModeToggle />}

      {tab === "stroke" ? (
        <StrokeTab />
      ) : tab === "tools" ? (
        <ClinicalToolsTab regionId={selectedId} />
      ) : (!hasClinical || tab === "function") ? (
        <p style={{ margin: 0, fontSize: 12, lineHeight: 1.65, color: UI.textSub }}>
          {entry.description}
        </p>
      ) : (
        <div style={{ fontSize: 12 }}>
          {entry.clinicalNote && (
            <p style={{ margin: "0 0 12px", lineHeight: 1.65, color: UI.textSub }}>
              {entry.clinicalNote}
            </p>
          )}
          {entry.disorders && entry.disorders.length > 0 && <ItemList label="Disorders" items={entry.disorders} />}
          {entry.hormones  && entry.hormones.length  > 0 && <ItemList label="Hormones"  items={entry.hormones}  />}
        </div>
      )}
    </PanelShell>
  );
}

// About & FAQ — default left panel when nothing is selected
const SHORTCUT_ITEMS = [
  { key: "Esc",  description: "Deselect region" },
  { key: "R",    description: "Reset camera" },
  { key: "P",    description: "Toggle Pathways panel" },
  { key: "D",    description: "Toggle Disease panel" },
  { key: "M",    description: "Toggle MRI viewer" },
  { key: "← →", description: "Previous / next MRI slice" },
];

const FAQ_ITEMS = [
  {
    q: "How do I navigate?",
    a: "Click and drag to rotate the brain. Scroll to zoom in or out. Press R to reset the camera to the front view.",
  },
  {
    q: "How do I select a brain region?",
    a: "Click any glowing structure. The left panel will show its anatomy, function, and clinical notes.",
  },
  {
    q: "How do I explore neural pathways?",
    a: "Press P to open the Pathways panel on the right. Select any pathway to trace its signal flow through the brain.",
  },
  {
    q: "How do I explore diseases?",
    a: "Press D to open the Disease Viewer on the right. Select a condition to see which regions are affected at each stage.",
  },
  {
    q: "What is Healthcare Educator vs Curious Learner mode?",
    a: "Switch in the Tools tab (select any region first). Healthcare Educator mode shows educational clinical scale demonstrations; Curious Learner shows interactive brain games.",
  },
  {
    q: "Can I simulate a stroke?",
    a: "Right-click any brain region to simulate a stroke in its vascular territory. The NIHSS scale launches automatically.",
  },
  {
    q: "Can I load my own MRI or CT scans (DICOM)?",
    a: "Yes. Press M to open the MRI Viewer, then click 'Load DICOM' to import a DICOM file (.dcm) from your device. Use the arrow keys (← →) or the slider to scroll through slices. The viewer supports standard T1/T2 MRI and CT series exported from clinical PACS or research platforms. Files are read locally in your browser — nothing is uploaded to any server.",
  },
  {
    q: "How is NeuroAtlas useful for clinical or healthcare education?",
    a: "Switch any brain region's Tools tab to Healthcare Educator mode to access educational demonstrations of validated clinical scales — including NIHSS (stroke severity), MoCA (cognitive screening), PHQ-9 (depression), GAD-7 (anxiety), and others. These are intended for teaching scale structure and interpretation, not for patient assessment. The stroke simulator lets educators walk through vascular territories and expected deficits interactively.",
  },
  {
    q: "I'm just curious about the brain — where do I start?",
    a: "Click any region on the 3D model to see what it does and how it connects to behaviour, emotion, and disease. Switch to Curious Learner mode (Tools tab) for interactive brain games that test your recall. Press P to trace how signals travel along neural pathways — for example, how a thought becomes a movement, or how fear is processed. Press D to explore how conditions like Alzheimer's, depression, or ADHD progressively affect different brain areas.",
  },
];

function AboutFAQPanel() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  const sectionHeader = (label: string, open: boolean, toggle: () => void) => (
    <button
      onClick={toggle}
      style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        width: "100%", padding: "10px 18px",
        background: "none", border: "none",
        borderBottom: `1px solid ${UI.tileBorder}`,
        cursor: "pointer", userSelect: "none",
      }}
    >
      <span style={{
        fontSize: 10, letterSpacing: "0.1em", textTransform: "uppercase",
        fontWeight: 700, color: UI.accent,
      }}>
        {label}
      </span>
      <span style={{ color: UI.textSub, fontSize: 16, lineHeight: 1 }}>
        {open ? "−" : "+"}
      </span>
    </button>
  );

  return (
    <div style={{
      position: "absolute", top: 24, left: 24, width: 272,
      maxHeight: "calc(100vh - 48px)", overflowY: "auto",
      background: UI.panelBg, backdropFilter: "blur(14px)",
      borderLeft: `3px solid ${UI.panelBorder}`,
      color: UI.text, borderRadius: "0 8px 8px 0",
      fontFamily: "system-ui, sans-serif",
      boxShadow: "0 4px 28px rgba(0,0,0,0.65)",
      userSelect: "none", scrollbarWidth: "none",
    }}>
      {/* Brand header */}
      <div style={{ padding: "14px 18px 12px" }}>
        <div style={{
          fontSize: 10, letterSpacing: "0.12em", textTransform: "uppercase",
          color: UI.accent, marginBottom: 4,
        }}>
          NeuroAtlas
        </div>
        <div style={{ fontSize: 15, fontWeight: 700, color: UI.text, lineHeight: 1.3 }}>
          Interactive 3D Brain Atlas
        </div>
      </div>

      {/* ── About ── */}
      {sectionHeader("About", aboutOpen, () => setAboutOpen((v) => !v))}
      {aboutOpen && (
        <div style={{ padding: "12px 18px 16px" }}>
          <p style={{ margin: "0 0 10px", fontSize: 12, lineHeight: 1.7, color: UI.textSub }}>
            NeuroAtlas was created by{" "}
            <span style={{ color: UI.text, fontWeight: 600 }}>Hussain Al-Moathen</span>{" "}
            for curious learners who want to explore the brain — the body's master control
            system — in a hands-on, immersive way.
          </p>
          <p style={{ margin: "0 0 10px", fontSize: 12, lineHeight: 1.7, color: UI.textSub }}>
            The project is part of an initiative to bring greater awareness of human
            biology to everyone. A central goal is to show how neurological and
            psychiatric diseases affect the brain, and by extension the people
            around us — friends, family, and colleagues who may be living with conditions
            they cannot control, but that we can better understand and help them manage.
          </p>
          <p style={{ margin: "0 0 12px", fontSize: 12, lineHeight: 1.7, color: UI.textSub }}>
            Explore 37 selectable brain structures, 26 neural pathways across 9
            categories, and a disease progression viewer covering 12 neurological
            and psychiatric conditions — all in one interactive 3D interface.
          </p>
          <div style={{
            padding: "8px 12px",
            background: UI.tileIdle,
            borderLeft: `2px solid ${UI.accent}60`,
            borderRadius: "0 4px 4px 0",
          }}>
            <div style={{ fontSize: 10, color: UI.textSub, lineHeight: 1.6 }}>
              Click any brain region to explore it. Press{" "}
              <span style={{ fontFamily: "monospace", color: UI.text }}>P</span> for
              Pathways,{" "}
              <span style={{ fontFamily: "monospace", color: UI.text }}>D</span> for
              Diseases. See Shortcuts below for all keyboard controls.
            </div>
          </div>
        </div>
      )}

      {/* ── FAQ ── */}
      {sectionHeader("FAQ", faqOpen, () => setFaqOpen((v) => !v))}
      {faqOpen && (
        <div style={{ padding: "8px 0 14px" }}>
          {FAQ_ITEMS.map((item, i) => {
            const isOpen = openFaq === i;
            return (
              <div key={i} style={{ borderBottom: `1px solid ${UI.tileBorder}` }}>
                <button
                  onClick={() => setOpenFaq(isOpen ? null : i)}
                  style={{
                    display: "flex", alignItems: "flex-start",
                    justifyContent: "space-between", gap: 8,
                    width: "100%", padding: "9px 18px",
                    background: isOpen ? UI.tileIdle : "none",
                    border: "none", cursor: "pointer", textAlign: "left",
                    transition: "background 0.15s",
                  }}
                >
                  <span style={{
                    fontSize: 11, fontWeight: 600,
                    color: isOpen ? UI.text : UI.textSub,
                    lineHeight: 1.45, flex: 1,
                  }}>
                    {item.q}
                  </span>
                  <span style={{
                    flexShrink: 0, fontSize: 14, lineHeight: 1,
                    color: isOpen ? UI.accent : UI.textSub,
                    marginTop: 1,
                  }}>
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
                {isOpen && (
                  <p style={{
                    margin: 0, padding: "0 18px 10px 18px",
                    fontSize: 11, lineHeight: 1.65, color: UI.textSub,
                  }}>
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ── Shortcuts ── */}
      {sectionHeader("Shortcuts", shortcutsOpen, () => setShortcutsOpen((v) => !v))}
      {shortcutsOpen && (
        <div style={{ padding: "10px 18px 16px", display: "flex", flexDirection: "column", gap: 7 }}>
          {SHORTCUT_ITEMS.map((s) => (
            <div key={s.key} style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{
                fontFamily: "monospace",
                background: "rgba(255, 255, 255, 0.08)",
                border: `1px solid ${UI.tileBorder}`,
                borderRadius: 4,
                padding: "2px 7px",
                fontSize: 11,
                color: UI.text,
                minWidth: 32,
                textAlign: "center",
                flexShrink: 0,
              }}>
                {s.key}
              </span>
              <span style={{ fontSize: 11, color: UI.textSub }}>{s.description}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Root export — pathway node panel takes priority
export function InfoPanel() {
  const activeNodeId = usePathwayStore((s) => s.activeNodeId);
  const selectedId   = useBrainStore((s) => s.selectedId);
  if (activeNodeId) return <PathwayNodePanel />;
  if (selectedId)   return <RegionPanel />;
  return <AboutFAQPanel />;
}
