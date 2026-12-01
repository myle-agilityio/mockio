// Prototype list: the two built-in samples. No "New prototype" until phase 4.
import { Globe, GitBranch, Plus, Search } from "lucide-react";
import { useState } from "react";
import { useStore } from "../store.js";
import { later } from "../roles.js";
import { designSystem } from "../data/samples.js";
import { Preview } from "../preview/mocks.js";
import { Button, Chip, Empty, Link, go } from "../components/ui.jsx";

export const platforms = { web: { label: "Web", icon: <Globe /> } };

export const openCount = (p) => p.comments.filter((c) => c.status === "open").length;

export function Prototypes() {
  const { prototypes } = useStore();
  const [q, setQ] = useState("");
  const list = prototypes.filter((p) => `${p.name} ${p.tagline}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className="page">
      <div className="page-head">
        <h1>Prototypes</h1>
        <Button variant="primary" icon={<Plus />} disabled why={later.create}>
          New prototype
        </Button>
      </div>
      <div className="toolbar">
        <label className="search">
          <Search />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search prototypes" aria-label="Search prototypes" />
        </label>
        <span className="toolbar-note">
          {list.length} of {prototypes.length}
        </span>
      </div>
      {list.length === 0 ? (
        <Empty title={`Nothing matches "${q}"`} action={<Button onClick={() => setQ("")}>Show all prototypes</Button>}>
          Check the spelling, or clear the search.
        </Empty>
      ) : (
        <ul className="plist">
          {list.map((p) => {
            const thumb = p.screens.find((s) => s.kind !== "auth" && s.kind !== "settings") ?? p.screens[0];
            const approved = p.screens.filter((s) => s.status === "approved").length;
            const open = openCount(p);
            return (
              <li key={p.id} className="prow">
                <Link to={`/p/${p.id}`} className="prow-thumb" tabIndex={-1} aria-hidden="true">
                  <Preview project={p} screen={thumb} ds={designSystem} mode="light" />
                </Link>
                <div className="prow-main">
                  <Link to={`/p/${p.id}`} className="prow-name">
                    {p.name}
                  </Link>
                  <span className="prow-tag">{p.tagline}</span>
                  <div className="prow-meta">
                    <span className="meta">
                      {platforms[p.platform].icon}
                      {platforms[p.platform].label}
                    </span>
                    <span className="meta">
                      <i className="sysdot" style={{ background: "var(--accent)" }} />
                      {designSystem.name}
                    </span>
                    <span className="meta mono">
                      <GitBranch />
                      main
                    </span>
                  </div>
                </div>
                <div className="prow-review">
                  <span className="rbar" aria-hidden="true">
                    {p.screens.map((s) => (
                      <i key={s.id} className={s.status} />
                    ))}
                  </span>
                  <span>
                    <b className="num">{approved}</b> of <span className="num">{p.screens.length}</span> screens approved
                  </span>
                </div>
                <div className="prow-open">
                  {open > 0 ? (
                    <Link to={`/p/${p.id}/review`} className="chip-link">
                      <Chip tone="accent">
                        {open} open {open === 1 ? "comment" : "comments"}
                      </Chip>
                    </Link>
                  ) : (
                    <span className="muted">No open comments</span>
                  )}
                </div>
                <span className="prow-when" />
                <Button variant="ghost" onClick={() => go(`/p/${p.id}`)} aria-label={`Open ${p.name}`}>
                  Open
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
