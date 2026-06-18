import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite is our dev server + bundler. The React plugin enables JSX and fast refresh
// (instant updates in the browser when you save a component).
export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      // Exclude large binary assets and the MRI image bank from the file watcher.
      // Z-Anatomy.zip causes an EBUSY crash on Windows; the 320-image MRI folder
      // would exceed OS watcher limits. GLB/blend files are already excluded.
      ignored: [
        "**/*.glb",
        "**/*.blend",
        "**/*.zip",
        "**/*.7z",
        "**/scripts/**",
        "**/public/models/Models-of-human-anatomy-master/**",
        // Keep healthy MRI (320 files) out of the watcher to avoid OS limit — served fine
        "**/public/mri/healthy/**",
        // Disease images are fewer (~120 files) — allow them so Vite discovers the folder
        "**/mri_source/**",
        "**/z_anatomy_download/**",
      ],
    },
  },
});
