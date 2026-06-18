Place the exported brain model here as:  brain.glb

Its meshes MUST be named to match the keys in src/data/structures.ts:
  frontal_lobe, parietal_lobe, temporal_lobe, occipital_lobe, cerebellum, brainstem

The app loads this file from /models/brain.glb. Until it exists, the dev server
will run but the scene will show "Loading brain…" and the console will log a
failed fetch for the model.
