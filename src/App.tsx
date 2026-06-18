import { useMemo, useState } from "react";
import { Scene } from "./components/Scene";
import { InfoPanel } from "./components/InfoPanel";
import { ClipControls } from "./components/ClipControls";
import { NavigationHint } from "./components/NavigationHint";
import { PathwayPanel } from "./components/PathwayPanel";
import { AssessmentRunner } from "./components/AssessmentRunner";
import { GameRunner } from "./components/GameRunner";
import { StrokeContextMenu } from "./components/StrokeContextMenu";
import { DiseaseDropdown } from "./components/DiseaseDropdown";
import { DiseasePanel } from "./components/DiseasePanel";
import { LoadingScreen } from "./components/LoadingScreen";
import { DisclaimerOverlay } from "./components/DisclaimerOverlay";
import { AgeGate } from "./components/AgeGate";
import { CookieConsent } from "./components/CookieConsent";
import { LegalModal } from "./components/LegalModal";
import { Attribution } from "./components/Attribution";
import { WebGLFallback, supportsWebGL } from "./components/WebGLFallback";
import { WelcomeOverlay } from "./components/WelcomeOverlay";
import { MobileGate } from "./components/MobileGate";
import { TutorialOverlay } from "./components/TutorialOverlay";
import { ShortcutsLegend } from "./components/ShortcutsLegend";
import { MRIViewer } from "./components/MRIViewer";
import { MRIButton } from "./components/MRIButton";
import { ThemePicker, THEMES, ThemeId } from "./components/ThemePicker";
import { usePathwayStore } from "./store/usePathwayStore";
import { useDiseaseStore } from "./store/useDiseaseStore";

export default function App() {
  const webGLOk = useMemo(() => supportsWebGL(), []);

  const [themeId, setThemeId] = useState<ThemeId>(
    () => (localStorage.getItem("na_theme") as ThemeId | null) ?? "void"
  );
  function handleThemeChange(id: ThemeId) {
    localStorage.setItem("na_theme", id);
    setThemeId(id);
  }
  const themeBg = THEMES.find((t) => t.id === themeId)!.background;

  // Show the educational disclaimer once per browser. Agreement is stored in
  // localStorage so returning visitors skip it.
  const [agreed, setAgreed] = useState(
    () => localStorage.getItem("na_disclaimer_v1") === "agreed"
  );

  function handleAgree() {
    localStorage.setItem("na_disclaimer_v1", "agreed");
    setAgreed(true);
  }

  // Age gate, shown before the disclaimer. Stores the result so returning
  // visitors skip it. "minor" is used by GameRunner to suppress the age prompt
  // (COPPA — no personal data collected from users under 13).
  const [ageVerified, setAgeVerified] = useState(
    () => localStorage.getItem("na_age_v1") !== null
  );
  function handleAgeVerified(isMinor: boolean) {
    localStorage.setItem("na_age_v1", isMinor ? "minor" : "verified");
    setAgeVerified(true);
  }

  // One-time branded welcome, shown after the disclaimer. Keyed separately so
  // each gate is independently dismissible/persisted.
  const [welcomed, setWelcomed] = useState(
    () => localStorage.getItem("na_welcome_v1") === "done"
  );
  function handleWelcome() {
    localStorage.setItem("na_welcome_v1", "done");
    setWelcomed(true);
  }

  // One-time first-run tutorial, shown after the welcome screen is dismissed.
  const [tutorialDone, setTutorialDone] = useState(
    () => localStorage.getItem("na_tutorial_v1") === "done"
  );
  function handleTutorialDone() {
    localStorage.setItem("na_tutorial_v1", "done");
    setTutorialDone(true);
  }

  // Mobile gate: warn on small / touch-primary devices, with a localStorage
  // bypass so "Continue Anyway" sticks across visits.
  const [showMobileGate, setShowMobileGate] = useState(() => {
    const bypassed = localStorage.getItem("na_mobile_bypass") === "yes";
    if (bypassed) return false;
    return (
      window.innerWidth < 768 ||
      (navigator.maxTouchPoints > 2 && window.innerWidth < 1100)
    );
  });
  function handleMobileContinue() {
    localStorage.setItem("na_mobile_bypass", "yes");
    setShowMobileGate(false);
  }

  // Visibility flags for the two panels the keyboard shortcuts toggle (P / D).
  const isPanelOpen = usePathwayStore((s) => s.isPanelOpen);
  const isDiseaseBarVisible = useDiseaseStore((s) => s.isDiseaseBarVisible);

  if (!webGLOk) return <WebGLFallback />;

  return (
    <div
      style={{ position: "relative", width: "100vw", height: "100vh", background: themeBg }}
      // Suppress the browser's native right-click menu app-wide so our own
      // stroke menu is the only thing that appears on right-click (including
      // right-clicks that miss a mesh and hit empty canvas).
      onContextMenu={(e) => e.preventDefault()}
    >
      <Scene />
      <LoadingScreen />
      {!ageVerified && <AgeGate onVerified={handleAgeVerified} />}
      {!agreed && <DisclaimerOverlay onAgree={handleAgree} />}
      <InfoPanel />
      <ClipControls />
      {/* Right-side panel column: Pathways on top, Diseases below */}
      <div style={{
        position: "absolute",
        top: 24,
        right: 24,
        display: "flex",
        flexDirection: "column",
        gap: 8,
        width: 272,
        maxHeight: "calc(100vh - 48px)",
        overflowY: "auto",
        scrollbarWidth: "none",
        pointerEvents: "none",
      }}>
        {isPanelOpen        && <div style={{ pointerEvents: "auto" }}><PathwayPanel /></div>}
        {isDiseaseBarVisible && <div style={{ pointerEvents: "auto" }}><DiseaseDropdown /></div>}
      </div>
      <AssessmentRunner />
      <GameRunner />
      <StrokeContextMenu />
      <DiseasePanel />
      <NavigationHint />
      <ThemePicker current={themeId} onChange={handleThemeChange} />
      <Attribution />
      {agreed && <CookieConsent />}
      <LegalModal />
      <ShortcutsLegend />
      <MRIButton />
      <MRIViewer />

      {/* Onboarding gates, lowest → highest priority:
          welcome (140) after disclaimer, tutorial (90) after welcome,
          mobile gate (300) over everything including the disclaimer. */}
      {agreed && !welcomed && <WelcomeOverlay onDone={handleWelcome} />}
      {agreed && welcomed && !tutorialDone && (
        <TutorialOverlay onDone={handleTutorialDone} />
      )}
      {showMobileGate && <MobileGate onContinue={handleMobileContinue} />}
    </div>
  );
}
