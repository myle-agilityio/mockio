// Phase 1 storage: everything lives in this browser (localStorage).
//
// Each prototype is kept as a set of files, in the same shape its GitHub repo will have
// in phase 2, so swapping localStorage for the GitHub API only changes read/write:
//
//   mokio.json                      manifest: name, platform, navigation, sample items
//   screens.json                    the screens, with their review status
//   spec.json                       purpose, users and spec entries
//   comments/<screen>/<id>.json     one file per comment
import { useSyncExternalStore } from "react";
import { sampleManifests, sampleSpecs, sampleComments } from "./data/samples.js";

const FILES_KEY = (id) => `mokio.v1.files.${id}`;
const SESSION_KEY = "mokio.v1.session";
const PROTOTYPES = sampleManifests.map((m) => m.id);

const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: keep working in memory */
  }
};

function seedFiles(manifest) {
  const { screens, ...rest } = manifest;
  const files = {
    "mokio.json": rest,
    "screens.json": screens,
    "spec.json": sampleSpecs[manifest.id],
  };
  for (const c of sampleComments[manifest.id] ?? []) {
    files[`comments/${c.screen}/${c.id}.json`] = {
      resolvedBy: null,
      resolvedAt: null,
      ...c,
      status: c.resolvedBy ? "resolved" : "open",
    };
  }
  return files;
}

function load() {
  const files = {};
  for (const m of sampleManifests) files[m.id] = read(FILES_KEY(m.id)) ?? seedFiles(m);
  return { files, session: read(SESSION_KEY) ?? { role: null } };
}

let state = load();
const listeners = new Set();
let snapshot = null;

function emit() {
  snapshot = null;
  listeners.forEach((l) => l());
}

// Turn a prototype's files into the object the screens work with.
function toPrototype(id) {
  const f = state.files[id];
  const comments = Object.entries(f)
    .filter(([path]) => path.startsWith("comments/"))
    .map(([path, c]) => ({ ...c, path }))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  return { ...f["mokio.json"], screens: f["screens.json"], spec: f["spec.json"], comments };
}

function getSnapshot() {
  if (!snapshot) {
    snapshot = {
      session: state.session,
      prototypes: PROTOTYPES.map(toPrototype),
    };
  }
  return snapshot;
}

export function useStore() {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    getSnapshot,
  );
}

// Change some files of one prototype, then save that prototype.
function change(id, fn) {
  const files = { ...state.files[id] };
  fn(files);
  state = { ...state, files: { ...state.files, [id]: files } };
  write(FILES_KEY(id), files);
  emit();
}

// Session

export function signIn(role) {
  state = { ...state, session: { role } };
  write(SESSION_KEY, state.session);
  emit();
}
export const signOut = () => signIn(null);

// Screens

export function setScreenStatus(id, screenId, status) {
  change(id, (f) => {
    f["screens.json"] = f["screens.json"].map((s) => (s.id === screenId ? { ...s, status } : s));
  });
}

// Comments

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const now = () => new Date().toISOString();

export function addComment(id, c) {
  const comment = {
    id: newId(),
    createdAt: now(),
    status: "open",
    resolvedBy: null,
    resolvedAt: null,
    ...c,
  };
  change(id, (f) => {
    f[`comments/${comment.screen}/${comment.id}.json`] = comment;
  });
  return comment;
}

function updateComment(id, path, patch) {
  change(id, (f) => {
    f[path] = { ...f[path], ...patch };
  });
}

export const editComment = (id, path, patch) => updateComment(id, path, patch);
export const resolveComment = (id, path, by) =>
  updateComment(id, path, { status: "resolved", resolvedBy: by, resolvedAt: now() });
export const reopenComment = (id, path) =>
  updateComment(id, path, { status: "open", resolvedBy: null, resolvedAt: null });
export function removeComment(id, path) {
  change(id, (f) => {
    delete f[path];
  });
}

// Spec

function changeSpec(id, fn) {
  change(id, (f) => {
    f["spec.json"] = fn(f["spec.json"]);
  });
}

export const saveOverview = (id, purpose, users) =>
  changeSpec(id, (s) => ({ ...s, purpose, users }));

const prefix = { term: "T", role: "R", business: "BR", design: "DR", flow: "F", decision: "D", question: "Q" };

export function addEntry(id, e) {
  changeSpec(id, (s) => {
    const p = prefix[e.kind];
    const n = Math.max(0, ...s.entries.filter((x) => x.id.startsWith(p + "-")).map((x) => +x.id.split("-")[1] || 0)) + 1;
    return { ...s, entries: [...s.entries, { id: `${p}-${n}`, ...e }] };
  });
}
export const updateEntry = (id, entryId, patch) =>
  changeSpec(id, (s) => ({
    ...s,
    entries: s.entries.map((e) => (e.id === entryId ? { ...e, ...patch } : e)),
  }));
export const removeEntry = (id, entryId) =>
  changeSpec(id, (s) => ({ ...s, entries: s.entries.filter((e) => e.id !== entryId) }));

// Put the sample data back as it was.
export function resetSamples() {
  for (const m of sampleManifests) {
    try {
      localStorage.removeItem(FILES_KEY(m.id));
    } catch {
      /* ignore */
    }
  }
  state = { ...load(), session: state.session };
  emit();
}
