import { useEffect } from "react";
import { useBrainStore } from "../store/useBrainStore";
import { usePathwayStore } from "../store/usePathwayStore";
import { useDiseaseStore } from "../store/useDiseaseStore";
import { useCameraStore } from "../store/useCameraStore";
import { useMRIStore } from "../store/useMRIStore";

export function ShortcutsLegend() {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      switch (e.key) {
        case "Escape":
          useBrainStore.getState().clearSelection();
          usePathwayStore.getState().setActivePathway(null);
          break;
        case "r":
        case "R":
          useCameraStore.getState().triggerReset();
          break;
        case "p":
        case "P":
          usePathwayStore.getState().togglePanel();
          break;
        case "d":
        case "D":
          useDiseaseStore.getState().toggleDiseaseBar();
          break;
        case "m":
        case "M": {
          const s = useMRIStore.getState();
          if (s.isOpen) s.close(); else s.open();
          break;
        }
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return null;
}
