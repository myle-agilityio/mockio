// Built-in sample prototypes for phase 1, taken from the Mokio prototype's sample data.
// Phase 1 has no "New prototype": these two are the only prototypes.

const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// [name, flow, kind, status, mock-only controls, layout variant]
const screens = (rows) =>
  rows.map(([name, flow, kind, status, mock = 0, variant = 0]) => ({
    id: slug(name),
    name,
    flow,
    kind,
    variant,
    status,
    mock,
  }));

// The house design system (Tazko Indigo) used by both samples.
export const designSystem = {
  id: "tazko-indigo",
  name: "Tazko Indigo",
  accentHue: 275,
  accentChroma: 0.2,
  accentL: 0.5,
  neutralHue: 285,
  neutralChroma: 0.008,
  contrast: 0,
  radius: 8,
  density: "comfortable",
  display: "Hanken Grotesk",
  sans: "Hanken Grotesk",
  mono: "DM Mono",
  pins: {
    light: {
      bg: "#F5F5FA",
      surface: "#FFFFFF",
      sunken: "#EEEEF6",
      line: "#E2E2EE",
      ink: "#1B1B2F",
      muted: "#66667F",
      accent: "#4B4FD8",
      accentInk: "#FFFFFF",
      accentSoft: "#E9E9FC",
      accentLine: "#C9CAF5",
    },
    dark: {
      bg: "#12121C",
      surface: "#1B1B29",
      sunken: "#151522",
      line: "#2D2D42",
      ink: "#E9E9F6",
      muted: "#9A9AB5",
      accent: "#8B8EF5",
      accentInk: "#12122A",
      accentSoft: "#25264A",
      accentLine: "#3C3E7A",
    },
  },
  themes: [],
};

const nest = {
  id: "nest",
  name: "Nest",
  tagline: "Static-site host for in-house software",
  platform: "web",
  designSystem: "tazko-indigo",
  nav: "side",
  navItems: ["Home", "Projects", "Members", "Storage", "Admin"],
  items: [
    "ferry-dev",
    "ferry-uat",
    "ferry-ext",
    "tazko-prototype",
    "readkit-prototype",
    "design-docs",
    "release-notes",
    "status-page",
  ],
  roles: ["Super admin", "Org admin", "Project admin", "Developer", "Viewer"],
  screens: screens([
    ["Sign in", "Access", "auth", "approved"],
    ["Home", "Sites", "dashboard", "approved", 0, 1],
    ["Organisation", "Sites", "table", "approved"],
    ["Project members", "Sites", "table", "approved", 0, 1],
    ["Site overview", "Sites", "detail", "approved"],
    ["Files", "Sites", "table", "approved", 1],
    ["Upload", "Sites", "settings", "approved", 1, 1],
    ["Admin storage", "Admin", "dashboard", "approved", 1, 2],
  ]),
};

const tazko = {
  id: "tazko",
  name: "Tazko",
  tagline: "Kanban work tracker for several companies",
  platform: "web",
  designSystem: "tazko-indigo",
  nav: "side",
  navItems: ["Home", "Boards", "Search", "Members", "Settings"],
  items: [
    "Invoice export fails for March",
    "Draft onboarding checklist",
    "Renew domain for client portal",
    "Board background picker",
    "Label colours in dark mode",
    "Weekly digest email",
    "Archive finished projects",
    "Card cover images",
  ],
  roles: ["Super admin", "Owner", "Member", "Observer"],
  screens: screens([
    ["Sign in", "Access", "auth", "approved"],
    ["Profile", "Access", "settings", "approved", 0, 1],
    ["Home", "Boards", "dashboard", "approved"],
    ["Board", "Boards", "board", "changes", 2],
    ["Card detail", "Boards", "detail", "unreviewed", 3],
    ["Board as list", "Boards", "board", "unreviewed", 0, 2],
    ["Search", "Boards", "table", "approved"],
    ["Notifications", "Boards", "inbox", "approved", 1, 1],
    ["Members", "Company", "table", "approved"],
    ["Labels", "Company", "settings", "approved", 0, 1],
    ["Project settings", "Company", "settings", "changes", 1],
    ["Companies", "Super admin", "table", "approved", 0, 1],
    ["Company detail", "Super admin", "detail", "unreviewed", 2, 1],
    ["Usage", "Super admin", "dashboard", "approved", 0, 2],
  ]),
};

export const sampleManifests = [tazko, nest];

const entry = (id, kind, title, text, source, screens = [], status = "agreed") => ({
  id,
  kind,
  title,
  text,
  source,
  screens,
  status,
});

// Nest's spec is the one the prototype generates from its brief and manifest.
function specFromManifest(p) {
  const flows = [...new Set(p.screens.map((s) => s.flow))];
  return {
    purpose: `${p.name}: ${p.tagline.charAt(0).toLowerCase()}${p.tagline.slice(1)}.`,
    users: p.roles.join(", "),
    entries: [
      ...p.roles.map((r, i) =>
        entry(
          `R-${i + 1}`,
          "role",
          r,
          "What this role may see and do has not been written down yet.",
          "From the brief",
          [],
          "open",
        ),
      ),
      entry(
        "DR-1",
        "design",
        "One primary action per screen",
        "One primary action per screen, in the accent colour. Everything else is a quiet button.",
        "House toolkit",
      ),
      entry(
        "DR-2",
        "design",
        "Data in the mono face",
        "Dates, counts and ids use the mono face with tabular numerals.",
        "House toolkit",
      ),
      ...flows.map((f, i) => {
        const list = p.screens.filter((s) => s.flow === f);
        return entry(
          `F-${i + 1}`,
          "flow",
          f,
          list.map((s) => s.name).join(" → "),
          "From the manifest",
          list.map((s) => s.id),
        );
      }),
    ],
  };
}

const tazkoSpec = {
  purpose:
    "Tazko is a kanban work tracker one group runs for several of its companies. Each company sees only its own boards; the group's super admins see across all of them.",
  users:
    "Owners plan the work, members move cards, observers read. Super admins set up companies and watch usage.",
  entries: [
    entry("T-1", "term", "Company", "A tenant. Every board, card and member belongs to exactly one company.", "From the brief"),
    entry("T-2", "term", "Board", 'A set of columns for one piece of work. Called a "project" in settings; the two words mean the same thing.', "From the brief", ["board", "project-settings"]),
    entry("T-3", "term", "Card", "One piece of work on a board. Has an assignee, a due date and labels.", "From the brief", ["board", "card-detail"]),
    entry("T-4", "term", "Observer", "Someone who reads a company's boards and changes nothing.", "From the brief"),
    entry("R-1", "role", "Super admin", "Creates companies, sees usage across all of them, and can open any company as its owner.", "From the brief", ["companies", "company-detail", "usage"]),
    entry("R-2", "role", "Owner", "Manages one company: members, labels and project settings. The only role that archives a project.", "From the brief", ["members", "labels", "project-settings"]),
    entry("R-3", "role", "Member", "Creates and moves cards on the boards of their company.", "From the brief"),
    entry("R-4", "role", "Observer", "Reads everything in their company. No create, edit, move or archive control is shown to them.", "From the brief"),
    entry("BR-1", "business", "A card lives in one place", "A card is on exactly one board and in exactly one column. Moving it changes its column; it is never copied.", "From the brief", ["board", "card-detail"]),
    entry("BR-2", "business", "Archiving is reversible for 30 days", "Only an owner archives a project. An archived project is read-only and can be restored for 30 days, then it is deleted.", "From the brief", ["project-settings"]),
    entry("BR-3", "business", "Observers change nothing", "An observer cannot create, edit, move or archive. Controls for those actions are hidden, not disabled.", "From the brief"),
    entry("BR-4", "business", "One sign-in, several companies", "A person can belong to several companies and switches between them without signing out.", "From the brief", ["sign-in", "home"]),
    entry("DR-1", "design", "One primary action per screen", "One primary action per screen, in the accent colour. Everything else is a quiet button.", "House toolkit"),
    entry("DR-2", "design", "Roles are chips, data is mono", "A role is shown as a chip. Dates, counts and ids use the mono face with tabular numerals.", "Review round 1, Owner on Members", ["members"]),
    entry("DR-4", "design", "Tiles scroll sideways on a phone", "Under 600px a row of tiles scrolls sideways with the first tile snapped to the left edge. It does not stack.", "Review round 2, Designer on Home", ["home"]),
    entry("F-1", "flow", "Daily work", "Sign in → Home → Board → Card detail", "From the manifest", ["sign-in", "home", "board", "card-detail"]),
    entry("F-2", "flow", "Set up a company", "Companies → Company detail → Members → Labels", "From the manifest", ["companies", "company-detail", "members", "labels"]),
    entry("D-1", "decision", "Home leads with recent boards", "Home shows recent boards as tiles first, then what needs attention. Chosen over two lists and over a chart.", 'Options round "Where should recent boards live on Home?", option A', ["home"]),
    entry("DR-3", "design", "Destructive actions ask for the name", "Archiving or deleting asks you to type the name of the thing before it goes ahead.", "Draft comment by Reviewer on Project settings", ["project-settings"], "proposed"),
    entry("Q-1", "question", "What does activity log?", "Does the activity list on a card log edits to the description, or only comments?", "Draft comment by Developer on Card detail", ["card-detail"], "open"),
    entry("Q-2", "question", "Can an observer be assigned a card?", "BR-3 says observers change nothing, but nothing says whether a card can be assigned to one.", "Claude, while reviewing #14", ["board", "card-detail"], "open"),
  ],
};

export const sampleSpecs = { tazko: tazkoSpec, nest: specFromManifest(nest) };

const state = (mode = "light", device = "desktop", as = "Member") => ({ mode, device, as });

// Comments from the prototype. "accepted" ones there are resolved here (phase 1 has no Claude).
// The last Nest comment points at an element Home no longer has, so it shows as orphaned.
export const sampleComments = {
  tazko: [
    { id: "c1", screen: "board", el: "board.col.0.head", elLabel: "Backlog column header", kind: "fix", author: "reviewer", state: state("dark"), createdAt: "2026-11-28T09:12:00Z", text: "The card count is hard to read against the column header in dark mode." },
    { id: "c2", screen: "board", el: "primary", elLabel: "Primary action", kind: "change", author: "designer", state: state(), createdAt: "2026-11-28T10:40:00Z", text: 'Make "Add card" the clear primary action. Right now Filter looks more important.' },
    { id: "c3", screen: "card-detail", el: "detail.fields", elLabel: "Details panel", kind: "change", author: "designer", state: state(), createdAt: "2026-11-28T10:52:00Z", text: "Due date and assignee should come before labels." },
    { id: "c4", screen: "card-detail", el: "detail.activity", elLabel: "Activity", kind: "question", author: "developer", state: state("light", "desktop", "Observer"), createdAt: "2026-11-29T03:05:00Z", text: "Do we log edits to the description here, or only comments?" },
    { id: "c5", screen: "project-settings", el: "settings.danger", elLabel: "Danger zone", kind: "fix", author: "reviewer", state: state("light", "desktop", "Owner"), createdAt: "2026-11-29T07:30:00Z", text: "Archiving needs a confirm step where you type the project name." },
    { id: "c6", screen: "sign-in", el: "auth.submit", elLabel: "Sign-in button", kind: "fix", author: "reviewer", state: state(), createdAt: "2026-11-20T08:00:00Z", text: 'Button label should be "Continue with Google", not "Login".', resolvedBy: "designer", resolvedAt: "2026-11-21T09:00:00Z" },
    { id: "c7", screen: "home", el: "dash.recent", elLabel: "Recent boards", kind: "change", author: "designer", state: state("light", "phone"), createdAt: "2026-11-20T08:30:00Z", text: "On a phone the recent boards should scroll sideways instead of stacking.", resolvedBy: "owner", resolvedAt: "2026-11-21T09:10:00Z" },
    { id: "c8", screen: "members", el: "table.row.2", elLabel: "Member row", kind: "change", author: "owner", state: state("light", "desktop", "Owner"), createdAt: "2026-11-18T08:00:00Z", text: "Show the role as a chip, and put the last-seen date in the mono face.", resolvedBy: "designer", resolvedAt: "2026-11-19T09:00:00Z" },
  ],
  nest: [
    { id: "n1", screen: "files", el: "primary", elLabel: "Primary action", kind: "change", author: "reviewer", state: state("light", "desktop", "Developer"), createdAt: "2026-11-29T02:15:00Z", text: 'Call it "Upload files" so it matches the Upload screen.' },
    { id: "n2", screen: "home", el: "dash.storage", elLabel: "Storage meter", kind: "question", author: "developer", state: state("light", "desktop", "Org admin"), createdAt: "2026-11-27T04:20:00Z", text: "The storage meter was taken off Home. Where does an org admin see how full they are now?" },
  ],
};
