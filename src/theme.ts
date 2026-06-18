export const COLORS = {
  brainTissue: "#F4EFE6", // ivory / off-white — the base brain color
  hoverTint:   "#E8C97A", // soft gold — hover state
  highlight:   "#CE9A3F", // warm amber — selected state
  labelBg:     "#241612", // dark espresso — label pill background
  labelText:   "#FFFFFF", // white — label pill text
} as const;

// UI palette for 2D overlay panels — a calming dark theme of gray/black/sky-blue.
// The 3D brain interaction colors (amber hover/select) stay in COLORS above;
// these tokens are ONLY for the flat HTML panel chrome that floats over the scene.
export const UI = {
  panelBg:       "rgba(9, 11, 17, 0.96)",         // deep navy-black panel background
  panelBorder:   "rgba(82, 140, 196, 0.28)",       // muted sky-blue border
  accent:        "#5FA8D3",                          // sky-blue UI accent (headers, active labels)
  accentHover:   "#7BBFE8",                          // lighter sky-blue on hover
  text:          "#D8E4F0",                          // cool white primary text
  textSub:       "rgba(160, 192, 218, 0.58)",       // muted blue-gray secondary text
  tileIdle:      "rgba(255, 255, 255, 0.06)",       // idle tile/cell background
  tileBorder:    "rgba(100, 148, 195, 0.18)",       // tile border
  good:          "#4DA882",                          // teal-green for correct/positive
  bad:           "#C25048",                          // muted coral-red for wrong/negative
  amber:         "#CE9A3F",                          // keep amber for game interaction feedback (matches brain selection color)
} as const;
