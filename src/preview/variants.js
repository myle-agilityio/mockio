// Names of each screen kind's layout variants (from the prototype).
const names = {
  board: ["Columns", "Swimlanes", "Grouped list"],
  table: ["Grid", "Grid with record panel", "Gallery"],
  detail: ["Main with details panel", "Single column with tabs", "Main with activity rail"],
  inbox: ["List and reading pane", "Full-width list", "Grouped by day"],
  dashboard: ["Tiles then lists", "Two lists", "Chart first"],
  settings: ["Sections on the left", "Single column", "Tabs"],
  auth: ["Centred card", "Split with brand panel", "Plain, left-aligned"],
};
export const variantName = (s) => names[s.kind][s.variant];
