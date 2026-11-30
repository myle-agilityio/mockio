// Spec: purpose, users and entries (glossary, roles, rules, flows, decisions, questions).
import { Check, MoreHorizontal, Plus, Sparkles } from "lucide-react";
import { useState } from "react";
import { useStore, addEntry, removeEntry, saveOverview, updateEntry } from "../store.js";
import { can, later, personFor, why } from "../roles.js";
import { Button, Chip, Link, Menu, MenuItem, cx, toast } from "../components/ui.jsx";

const sections = [
  { kind: "term", title: "Glossary", one: "Term", about: "The words the product uses, so a screen never calls the same thing by two names." },
  { kind: "role", title: "Roles", one: "Role", about: "Who uses it and what each of them may see and do." },
  { kind: "business", title: "Business rules", one: "Business rule", about: "What must always be true, whatever the screen looks like." },
  { kind: "design", title: "Design rules", one: "Design rule", about: "How this product applies the design system and the toolkit." },
  { kind: "flow", title: "Flows", one: "Flow", about: "The paths people take through the screens." },
  { kind: "decision", title: "Decisions", one: "Decision", about: "What was chosen, and what it was chosen over." },
  { kind: "question", title: "Open questions", one: "Question", about: "What nobody has decided yet." },
];

const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

function EntryForm({ p, kind, entry, onDone }) {
  const { session } = useStore();
  const [title, setTitle] = useState(entry?.title ?? "");
  const [text, setText] = useState(entry?.text ?? "");
  const [screens, setScreens] = useState(entry?.screens ?? []);
  const one = sections.find((s) => s.kind === kind).one;
  const submit = (e) => {
    e.preventDefault();
    if (!title.trim() || !text.trim()) return;
    if (entry) updateEntry(p.id, entry.id, { title: title.trim(), text: text.trim(), screens });
    else
      addEntry(p.id, {
        kind,
        title: title.trim(),
        text: text.trim(),
        screens,
        status: kind === "question" ? "open" : "agreed",
        source: `Written by ${personFor(session.role).name.split(" ")[0]}`,
      });
    onDone();
  };
  return (
    <form className="entry-form" onSubmit={submit}>
      <label className="field">
        <span className="field-row">{one}</span>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={kind === "question" ? "What needs deciding?" : "A short name"} autoFocus />
      </label>
      <label className="field">
        <span>{kind === "question" ? "The question in full" : "The rule in one or two sentences"}</span>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} />
      </label>
      <fieldset className="field">
        <legend>Applies to {screens.length ? `${screens.length} ${screens.length === 1 ? "screen" : "screens"}` : "the whole app"}</legend>
        <div className="ideas">
          {p.screens.map((s) => (
            <button
              key={s.id}
              type="button"
              className={cx("idea", screens.includes(s.id) && "on")}
              aria-pressed={screens.includes(s.id)}
              onClick={() => setScreens((l) => (l.includes(s.id) ? l.filter((x) => x !== s.id) : [...l, s.id]))}
            >
              {s.name}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="form-actions">
        <Button type="submit" variant="primary" size="sm" disabled={!title.trim() || !text.trim()}>
          {entry ? "Save" : "Add to the spec"}
        </Button>
        <Button size="sm" variant="ghost" onClick={onDone}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

function Entry({ p, e, may }) {
  const [editing, setEditing] = useState(false);
  const guard = (fn) => () => (may ? fn() : toast(why.spec));
  if (editing)
    return (
      <li className="entry">
        <EntryForm p={p} kind={e.kind} entry={e} onDone={() => setEditing(false)} />
      </li>
    );
  return (
    <li id={e.id} className={cx("entry", e.status)}>
      <code className="entry-id">{e.id}</code>
      <div className="entry-body">
        <div className="entry-head">
          <b>{e.title}</b>
          {e.status === "proposed" && <Chip tone="accent">Proposed</Chip>}
          {e.status === "open" && <Chip tone="warn">{e.kind === "question" ? "Open" : "Not written yet"}</Chip>}
        </div>
        <p>{e.text}</p>
        <div className="entry-meta">
          <span className="entry-src">{e.source}</span>
          {e.screens.length === 0 ? (
            <span>Whole app</span>
          ) : (
            e.screens.slice(0, 5).map((id) => {
              const s = p.screens.find((x) => x.id === id);
              return s ? (
                <Link key={id} to={`/p/${p.id}/review/${id}`} className="entry-screen">
                  {s.name}
                </Link>
              ) : null;
            })
          )}
          {e.screens.length > 5 && <span>and {e.screens.length - 5} more</span>}
        </div>
        {e.status === "proposed" && (
          <div className="entry-act">
            <Button size="sm" variant="primary" icon={<Check />} disabled={!may} why={why.spec} onClick={() => updateEntry(p.id, e.id, { status: "agreed" })}>
              Agree
            </Button>
            <Button size="sm" disabled={!may} why={why.spec} onClick={() => setEditing(true)}>
              Edit first
            </Button>
            <Button size="sm" variant="ghost" disabled={!may} why={why.spec} onClick={() => removeEntry(p.id, e.id)}>
              Dismiss
            </Button>
          </div>
        )}
      </div>
      {may ? (
        <Menu className="btn ghost sm icon-only" label={`Actions for ${e.id}`} align="end" button={<MoreHorizontal />}>
          {(close) => (
            <>
              <MenuItem onClick={() => (close(), setEditing(true))}>Edit</MenuItem>
              <MenuItem danger onClick={() => (close(), removeEntry(p.id, e.id))}>
                Delete
              </MenuItem>
            </>
          )}
        </Menu>
      ) : (
        <Button size="sm" variant="ghost" icon={<MoreHorizontal />} aria-label={`Actions for ${e.id}`} disabled why={why.spec} />
      )}
    </li>
  );
}

export function Spec({ p }) {
  const { session } = useStore();
  const may = can(session.role, "spec");
  const spec = p.spec;
  const [only, setOnly] = useState("");
  const [adding, setAdding] = useState(null);
  const [editingOverview, setEditingOverview] = useState(false);
  const [purpose, setPurpose] = useState(spec.purpose);
  const [users, setUsers] = useState(spec.users);
  const shown = spec.entries.filter((e) => !only || e.screens.length === 0 || e.screens.includes(only));
  const count = (s) => spec.entries.filter((e) => e.status === s).length;
  const startAdd = (kind) => (may ? setAdding(kind) : toast(why.spec));

  return (
    <div className="spec">
      <nav className="spec-nav" aria-label="Sections of the spec">
        <button type="button" className="rl-item" onClick={() => scrollTo("spec-overview")}>
          <span className="nav-text">Overview</span>
        </button>
        {sections.map((s) => (
          <button key={s.kind} type="button" className="rl-item" onClick={() => scrollTo(`spec-${s.kind}`)}>
            <span className="nav-text">{s.title}</span>
            <span className="num muted">{shown.filter((e) => e.kind === s.kind).length}</span>
          </button>
        ))}
      </nav>
      <div className="spec-main">
        <div className="toolbar">
          <p className="summary">
            <b className="num">{count("agreed")}</b> agreed, <b className="num">{count("proposed")}</b> proposed,{" "}
            <b className="num">{spec.entries.filter((e) => e.kind === "question").length}</b> open questions.
          </p>
          <span className="toolbar-space" />
          <select className="spec-only" value={only} onChange={(e) => setOnly(e.target.value)} aria-label="Show what applies to">
            <option value="">Everything</option>
            {p.screens.map((s) => (
              <option key={s.id} value={s.id}>
                What applies to {s.name}
              </option>
            ))}
          </select>
          <Button variant="primary" icon={<Sparkles />} disabled why={later.ai}>
            Ask AI
          </Button>
          {may ? (
            <Menu className="btn" label="Add to the spec" align="end" button={<><Plus /><span>Add</span></>}>
              {(close) =>
                sections.map((s) => (
                  <MenuItem key={s.kind} onClick={() => (close(), setAdding(s.kind), setTimeout(() => scrollTo(`spec-${s.kind}`), 0))}>
                    {s.one}
                  </MenuItem>
                ))
              }
            </Menu>
          ) : (
            <Button icon={<Plus />} disabled why={why.spec}>
              Add
            </Button>
          )}
        </div>

        <section id="spec-overview" className="spec-sec">
          <h2>Overview</h2>
          {editingOverview ? (
            <form
              className="entry-form"
              onSubmit={(e) => {
                e.preventDefault();
                saveOverview(p.id, purpose.trim(), users.trim());
                setEditingOverview(false);
              }}
            >
              <label className="field">
                <span className="field-row">What it is for</span>
                <textarea value={purpose} onChange={(e) => setPurpose(e.target.value)} rows={3} autoFocus />
              </label>
              <label className="field">
                <span>Who uses it</span>
                <textarea value={users} onChange={(e) => setUsers(e.target.value)} rows={2} />
              </label>
              <div className="form-actions">
                <Button type="submit" variant="primary" size="sm">
                  Save
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setEditingOverview(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          ) : (
            <div className="spec-intro">
              <p>{spec.purpose || "Nobody has written what this product is for yet."}</p>
              <p className="muted">{spec.users}</p>
              <Button size="sm" disabled={!may} why={why.spec} onClick={() => (setPurpose(spec.purpose), setUsers(spec.users), setEditingOverview(true))}>
                Edit
              </Button>
            </div>
          )}
        </section>

        {sections.map((s) => {
          const list = shown.filter((e) => e.kind === s.kind);
          return (
            <section key={s.kind} id={`spec-${s.kind}`} className="spec-sec">
              <h2>
                {s.title} <span className="num muted">{list.length}</span>
                <button type="button" className="link" onClick={() => startAdd(s.kind)} aria-disabled={!may || undefined} title={may ? undefined : why.spec}>
                  <Plus />
                  Add
                </button>
              </h2>
              <p className="fine">{s.about}</p>
              {adding === s.kind && (
                <div className="entry">
                  <EntryForm p={p} kind={s.kind} onDone={() => setAdding(null)} />
                </div>
              )}
              {list.length === 0 && adding !== s.kind ? (
                <p className="spec-none">{only ? "Nothing here applies to that screen." : `No ${s.title.toLowerCase()} written down yet.`}</p>
              ) : (
                <ul className="entries">
                  {list.map((e) => (
                    <Entry key={e.id} p={p} e={e} may={may} />
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
