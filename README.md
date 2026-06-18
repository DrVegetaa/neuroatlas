# NeuroAtlas

Interactive 3D brain-anatomy website. v1: a surface model with six selectable
regions — hover to highlight, click to select, see an anchored label and an
info panel.

## Tech stack

- Vite + React + TypeScript
- react-three-fiber (R3F) + @react-three/drei for the 3D scene
- Zustand for hover/selection state
- glTF/GLB model exported from Z-Anatomy

## Getting started

You need **Node.js** installed first (LTS recommended):

```powershell
winget install OpenJS.NodeJS.LTS
```

Close and reopen your terminal, then:

```powershell
cd C:\Users\hussa\neuroatlas
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

## THE ONE RULE

> The mesh name inside the GLB must exactly equal the `id` key in
> `src/data/structures.ts`.

That string is the contract between the 3D model and the code. **If a click
does nothing, suspect a name mismatch first.** On load, the app logs the GLB
mesh names and the data keys to the browser console — compare them there.

## The model

Drop the exported brain model at `public/models/brain.glb`. Its meshes must be
named to match the keys in `src/data/structures.ts`:

- `frontal_lobe`
- `parietal_lobe`
- `temporal_lobe`
- `occipital_lobe`
- `cerebellum`
- `brainstem`

## Project structure

```
public/models/        the brain.glb model goes here
src/
  data/structures.ts  single source of truth: what each region IS (keyed by mesh name)
  store/              Zustand store (hover + selection)
  components/         Brain, Scene, StructureLabel, InfoPanel
  theme.ts            visual design tokens (colors)
```
