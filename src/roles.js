// Who may do what. Follows the Roles table in the report; enforced inside Mokio only.

// No names in phase 1: a person is their role.
export const people = [
  { id: "owner", name: "Owner", role: "owner", initials: "OW", tone: 0, does: "Owns the libraries, applies options, archives prototypes" },
  { id: "designer", name: "Designer", role: "designer", initials: "DE", tone: 1, does: "Authors prototypes and sends reviews to Claude" },
  { id: "reviewer", name: "Reviewer", role: "reviewer", initials: "RE", tone: 3, does: "Comments on screens and approves them" },
  { id: "developer", name: "Developer", role: "developer", initials: "DV", tone: 2, does: "Reads the prototype as the spec and asks questions" },
];

export const roleNames = {
  owner: "Owner",
  designer: "Designer",
  reviewer: "Reviewer",
  developer: "Developer",
};
export const roles = Object.keys(roleNames);

export const personFor = (role) => people.find((p) => p.role === role);
export const personById = (id) => people.find((p) => p.id === id) ?? { id, name: id, initials: "?", tone: 4 };

const allowed = {
  owner: ["comment", "approve", "spec", "resolve", "send", "create"],
  designer: ["comment", "approve", "spec", "resolve", "send", "create"],
  reviewer: ["comment", "approve", "spec"],
  developer: ["comment"],
};

// Shown when a control is locked for the current role.
export const why = {
  comment: "Anyone signed in can comment.",
  approve: "Developers read the prototype; reviewers, designers and owners approve screens.",
  spec: "Developers read the spec and ask questions through review comments. Reviewers, designers and owners edit it.",
  resolve: "Only designers and owners can resolve a comment.",
  edit: "Only the author, a designer or an owner can change this comment.",
};

// Locked for everyone in phase 1.
export const later = {
  ai: "Claude is not connected yet. It comes in phase 4.",
  create: "Creating new prototypes comes in phase 4, together with Claude.",
};

export const can = (role, action) => !!role && allowed[role].includes(action);
