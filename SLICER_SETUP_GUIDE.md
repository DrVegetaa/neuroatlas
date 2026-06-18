# 3D Slicer Brain Model Setup Guide

## What this produces
A high-quality MRI-derived brain model from FreeSurfer's fsaverage subject  
(the standard average brain from 150+ real MRI scans), exported directly  
from 3D Slicer with correct orientation, no holes, and proper mesh names.

---

## Step 1 — Install 3D Slicer

The installer is already downloaded at:
```
C:\Users\hussa\Downloads\Slicer-5.10-win64.exe
```

1. Double-click to run the installer
2. Accept defaults — installs to `C:\ProgramData\slicer.org\Slicer 5.10.0\`
3. Launch Slicer from the Start Menu

---

## Step 2 — Install the SlicerOpenAnatomy Extension

Inside 3D Slicer:

1. Click **View → Extension Manager** (or the puzzle-piece icon in toolbar)
2. In the search box, type: `OpenAnatomy`
3. Click **Install** next to "SlicerOpenAnatomy"
4. When prompted, click **Restart** to reload Slicer with the extension

---

## Step 3 — Run the Export Script

1. In 3D Slicer, click **View → Python Interactor** (opens a Python console at the bottom)
2. In the console, paste this single line and press Enter:

```python
exec(open(r'C:\Users\hussa\neuroatlas\slicer_brain_export.py').read())
```

This will:
- Load the FreeSurfer fsaverage T1 MRI + parcellation (from MNE data already downloaded)
- Create 25+ named brain regions
- Export as GLTF to `C:\Users\hussa\neuroatlas\slicer_output\`

**This takes 2-5 minutes** — watch the Python console for progress.

---

## Step 4 — Post-Process in Blender

Once the GLTF appears in `slicer_output/`, run in PowerShell:

```powershell
cd C:\Users\hussa\neuroatlas
& "C:\Program Files\Blender Foundation\Blender 5.1\blender.exe" --background --python blender_from_slicer.py
```

This applies the MRI material and smooth shading, then saves `brain_slicer.glb`.

---

## Step 5 — Deploy

```powershell
cd C:\Users\hussa\neuroatlas
Copy-Item "public\models\brain_slicer.glb" "public\models\brain.glb" -Force
npm run build
```

Open http://localhost:5173 — the new brain should appear.

---

## What's different about this brain

| Feature | Old model | This Slicer model |
|---|---|---|
| Source | SPL atlas (2015) | FreeSurfer fsaverage 2024 |
| Polygon count | ~47k total | ~500k-1M (Slicer decimated) |
| Sulcal detail | Minimal | Full cortical surface topology |
| Orientation | Correct | Correct (OpenAnatomy handles it) |
| Holes | None | None (volumetric → surface) |
| Appearance | Flat gray | MRI T1 warm gray + smooth shading |

---

## Troubleshooting

**"OpenAnatomyExport not found"** → Extension not installed/loaded. Restart Slicer.

**"Could not load T1"** → MNE data path wrong. Check:  
`C:\Users\hussa\mne_data\MNE-fsaverage-data\fsaverage\mri\T1.mgz` exists.

**Segments not merging correctly** → Segment names may differ in your Slicer version.  
Check the Python console for printed segment names and adjust `MERGE_MAP` in  
`slicer_brain_export.py` if needed.

**GLTF not found in slicer_output/** → Check the Python console for errors.  
The fallback VTK export saves to the path directly.
