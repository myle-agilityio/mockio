// A prototype: header with tabs, then Screens, Review or Spec.
import { GitBranch, Monitor, Moon, Smartphone, Sun, Maximize2 } from "lucide-react";
import { useState } from "react";
import { useStore } from "../store.js";
import { designSystem } from "../data/samples.js";
import { Preview } from "../preview/mocks.js";
import { variantName } from "../preview/variants.js";
import { Empty, Link, Seg, Status, cx, statusLabel } from "../components/ui.jsx";
import { platforms } from "./Prototypes.jsx";
import { Review } from "./Review.jsx";
import { Spec } from "./Spec.jsx";

const tabs = [
  { id: "", label: "Screens" },
  { id: "review", label: "Review" },
  { id: "spec", label: "Spec" },
];

function Header({ p, tab }) {
  const counts = {
    review: p.comments.filter((c) => c.status === "open").length,
    spec: p.spec.entries.filter((e) => e.status === "proposed").length,
  };
  return (
    <header className="phead">
      <div className="phead-top">
        <div className="phead-title">
          <Link to="/projects" className="crumb">
            Prototypes
          </Link>
          <h1>{p.name}</h1>
        </div>
        <div className="phead-meta">
          <span className="meta">
            {platforms[p.platform].icon}
            {platforms[p.platform].label}
          </span>
          <span className="meta">
            <i className="sysdot" style={{ background: "var(--accent)" }} />
            {designSystem.name}
          </span>
          <span className="meta mono" title="Branches come in phase 2">
            <GitBranch />
            main
          </span>
        </div>
      </div>
      <nav className="tabs" aria-label={`${p.name} sections`}>
        {tabs.map((t) => (
          <Link key={t.id} to={`/p/${p.id}${t.id ? `/${t.id}` : ""}`} className={cx("tab", tab === t.id && "on")} aria-current={tab === t.id ? "page" : undefined}>
            {t.label}
            {counts[t.id] > 0 && <span className="tab-count">{counts[t.id]}</span>}
          </Link>
        ))}
      </nav>
    </header>
  );
}

export const themeOptions = [
  { value: "light", label: "Light", icon: <Sun /> },
  { value: "dark", label: "Dark", icon: <Moon /> },
];
export const deviceOptions = [
  { value: "desktop", label: "Desktop", icon: <Monitor /> },
  { value: "phone", label: "Phone", icon: <Smartphone /> },
];

function Screens({ p }) {
  const [by, setBy] = useState("flow");
  const [mode, setMode] = useState("light");
  const [device, setDevice] = useState("desktop");
  const count = (s) => p.screens.filter((x) => x.status === s).length;
  const groups =
    by === "flow"
      ? [...new Set(p.screens.map((s) => s.flow))].map((f) => ({ k: f, list: p.screens.filter((s) => s.flow === f) }))
      : ["changes", "unreviewed", "approved"]
          .map((st) => ({ k: statusLabel(st), list: p.screens.filter((s) => s.status === st) }))
          .filter((g) => g.list.length);
  const open = (s) => p.comments.filter((c) => c.screen === s.id && c.status === "open").length;
  return (
    <div className="page wide">
      <div className="toolbar">
        <p className="summary">
          <b className="num">{p.screens.length}</b> screens: <b className="num">{count("approved")}</b> approved, <b className="num">{count("changes")}</b> with changes asked,{" "}
          <b className="num">{count("unreviewed")}</b> not reviewed.
        </p>
        <span className="toolbar-space" />
        <Seg label="Group by" value={by} onChange={setBy} options={[{ value: "flow", label: "By flow" }, { value: "status", label: "By status" }]} />
        <Seg label="Preview theme" iconOnly value={mode} onChange={setMode} options={themeOptions} />
        <Seg label="Preview device" iconOnly value={device} onChange={setDevice} options={deviceOptions} />
      </div>
      {groups.map(({ k, list }) => (
        <section key={k} className="sgroup">
          <h2>
            {k}
            <span className="num muted">{list.length}</span>
          </h2>
          <ul className={device === "phone" ? "tiles phone" : "tiles"}>
            {list.map((s) => (
              <li key={s.id} className="tile">
                <div className="tile-tools">
                  <Link to={`/p/${p.id}/review/${s.id}`} className="btn sm icon-only" aria-label={`Review ${s.name}`} title="Open to review">
                    <Maximize2 />
                  </Link>
                </div>
                <Link to={`/p/${p.id}/review/${s.id}`} className="tile-link" aria-label={`Review ${s.name}`}>
                  <Preview project={p} screen={s} ds={designSystem} mode={mode} device={device} />
                </Link>
                <div className="tile-row">
                  <b>{s.name}</b>
                  <Status status={s.status} />
                </div>
                <div className="tile-meta">
                  <span>{variantName(s)}</span>
                  {open(s) > 0 && <span className="tile-comments">{open(s)} open</span>}
                  {s.mock > 0 && <span title="Controls on this screen that only pretend">{s.mock} mock-only</span>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function Project({ parts }) {
  const { prototypes } = useStore();
  const p = prototypes.find((x) => x.id === parts[1]);
  const tab = parts[2] ?? "";
  if (!p)
    return (
      <div className="page">
        <Empty title="This prototype does not exist" action={<Link to="/projects" className="btn">Back to prototypes</Link>}>
          Phase 1 has two sample prototypes: Nest and Tazko.
        </Empty>
      </div>
    );
  return (
    <>
      <Header p={p} tab={tab} />
      {tab === "review" ? <Review p={p} screenId={parts[3]} view={parts[4]} /> : tab === "spec" ? <Spec p={p} /> : <Screens p={p} />}
    </>
  );
}
