// Review: pin comments to elements of a screen, one shared draft, resolve, orphaned list.
import { Check, ChevronLeft, ChevronRight, CornerDownRight, MessageSquarePlus, MessageSquare, RotateCcw, Send, Trash2, Undo2, Unlink } from "lucide-react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useStore, addComment, editComment, removeComment, reopenComment, resolveComment, setScreenStatus } from "../store.js";
import { can, later, personById, personFor, why } from "../roles.js";
import { designSystem } from "../data/samples.js";
import { Preview } from "../preview/mocks.js";
import { Avatar, Button, Chip, Link, Menu, MenuItem, Seg, Status, cx, go, when } from "../components/ui.jsx";
import { deviceOptions, themeOptions } from "./Project.jsx";

const kinds = [
  { value: "fix", label: "Fix" },
  { value: "change", label: "Change" },
  { value: "question", label: "Question" },
];

// Element ids a screen has, on desktop or phone. A comment whose element is in neither is orphaned.
const elementCache = new Map();
function elementsOf(p, s) {
  const key = `${p.id}/${s.id}/${s.kind}/${s.variant}`;
  if (!elementCache.has(key)) {
    const ids = new Set();
    for (const device of ["desktop", "phone"]) {
      const html = renderToStaticMarkup(<Preview project={p} screen={s} ds={designSystem} mode="light" device={device} />);
      for (const m of html.matchAll(/data-el="([^"]+)"/g)) ids.add(m[1]);
    }
    elementCache.set(key, ids);
  }
  return elementCache.get(key);
}

const stateText = (c) => `${c.state.mode}, ${c.state.device}, as ${c.state.as.toLowerCase()}`;

function Composer({ target, pos, mode, device, as, onCancel, onAdd }) {
  const [text, setText] = useState("");
  const [kind, setKind] = useState("change");
  const submit = (e) => {
    e?.preventDefault();
    if (text.trim()) onAdd(text.trim(), kind);
  };
  return (
    <form
      className="composer"
      style={{
        left: `clamp(0rem, ${pos?.x ?? 0}%, calc(100% - 20rem))`,
        ...((pos?.y ?? 0) > 58 ? { bottom: `calc(${100 - (pos?.y ?? 0)}% + .5rem)` } : { top: `calc(${pos?.y ?? 0}% + 2.25rem)` }),
      }}
      onSubmit={submit}
    >
      <div className="composer-head">
        <b>{target.label}</b>
        <span className="muted">
          {mode}, {device}, as {as.toLowerCase()}
        </span>
      </div>
      <textarea
        autoFocus
        value={text}
        rows={3}
        placeholder="What should change here?"
        aria-label="Comment"
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => (e.key === "Escape" ? onCancel() : e.key === "Enter" && !e.shiftKey && submit(e))}
      />
      <div className="composer-foot">
        <Seg label="Kind of comment" value={kind} onChange={setKind} options={kinds} />
        <span className="toolbar-space" />
        <Button size="sm" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button size="sm" variant="primary" type="submit" disabled={!text.trim()}>
          Add to draft
        </Button>
      </div>
    </form>
  );
}

// One comment in the side panel.
function CommentCard({ p, c, n, me, current, selected, orphan, onSelect }) {
  const author = personById(c.author);
  const mayResolve = can(me.role, "resolve");
  const mayEdit = c.author === me.id || mayResolve;
  const screen = p.screens.find((s) => s.id === c.screen);
  const resolved = c.status === "resolved";
  return (
    <li className={cx("cmt", resolved && "sent", selected && "on", c.screen !== current && "away")} onClick={onSelect}>
      {!resolved && <span className="pin static">{n}</span>}
      <div className="cmt-body">
        <div className="cmt-head">
          <b>{c.elLabel}</b>
          {(c.screen !== current || resolved) && (
            <Link to={`/p/${p.id}/review/${c.screen}${resolved ? "/resolved" : ""}`} className="cmt-screen">
              <CornerDownRight />
              {screen?.name}
            </Link>
          )}
          {orphan && (
            <Chip tone="warn" title="The element this comment was pinned to is no longer on the screen">
              <Unlink size={12} />
              Orphaned
            </Chip>
          )}
        </div>
        {resolved ? (
          <p className="cmt-said">{c.text}</p>
        ) : (
          <textarea
            className="cmt-text"
            value={c.text}
            rows={2}
            aria-label={`Comment ${n}`}
            readOnly={!mayEdit}
            title={mayEdit ? undefined : why.edit}
            onChange={(e) => editComment(p.id, c.path, { text: e.target.value })}
          />
        )}
        <div className="cmt-foot">
          <Avatar p={author} size="sm" />
          <span className="muted cmt-state" title={stateText(c)}>
            {author.name} · {when(c.createdAt)}
          </span>
        </div>
        {resolved ? (
          <div className="cmt-foot">
            <Chip tone="ok">
              <Check size={12} />
              Resolved by {personById(c.resolvedBy).name.split(" ")[0]}, {when(c.resolvedAt)}
            </Chip>
            <span className="toolbar-space" />
            <Button size="sm" variant="ghost" icon={<RotateCcw />} disabled={!mayResolve} why={why.resolve} onClick={() => reopenComment(p.id, c.path)}>
              Reopen
            </Button>
          </div>
        ) : (
          <div className="cmt-foot">
            <select value={c.kind} aria-label="Kind" disabled={!mayEdit} title={mayEdit ? undefined : why.edit} onChange={(e) => editComment(p.id, c.path, { kind: e.target.value })}>
              {kinds.map((k) => (
                <option key={k.value} value={k.value}>
                  {k.label}
                </option>
              ))}
            </select>
            <span className="toolbar-space" />
            <Button size="sm" icon={<Check />} disabled={!mayResolve} why={why.resolve} onClick={(e) => (e.stopPropagation(), resolveComment(p.id, c.path, me.id))}>
              Resolve
            </Button>
            <Button size="sm" variant="ghost" icon={<Trash2 />} aria-label="Remove comment" disabled={!mayEdit} why={why.edit} onClick={() => removeComment(p.id, c.path)} />
          </div>
        )}
      </div>
    </li>
  );
}

export function Review({ p, screenId, view }) {
  const { session } = useStore();
  const me = personFor(session.role);
  const showResolved = view === "resolved";
  const screen = p.screens.find((s) => s.id === screenId) ?? p.screens.find((s) => p.comments.some((c) => c.screen === s.id && c.status === "open")) ?? p.screens[0];
  const open = p.comments.filter((c) => c.status === "open");
  const resolved = p.comments.filter((c) => c.status === "resolved");
  const numbers = new Map(open.map((c, i) => [c.id, i + 1]));
  const here = open.filter((c) => c.screen === screen.id);
  const isOrphan = (c) => !elementsOf(p, p.screens.find((s) => s.id === c.screen) ?? screen).has(c.el);
  const orphans = here.filter(isOrphan);

  const [mode, setMode] = useState("light");
  const [device, setDevice] = useState("desktop");
  const [as, setAs] = useState(p.roles[Math.min(1, p.roles.length - 1)]);
  const [commenting, setCommenting] = useState(true);
  const [target, setTarget] = useState(null);
  const [selected, setSelected] = useState(null);
  const [scale, setScale] = useState(0);
  const [pos, setPos] = useState({});
  const box = useRef(null);

  const mayComment = can(me.role, "comment");
  const mayApprove = can(me.role, "approve");
  const base = `/p/${p.id}/review`;
  const goScreen = (id, resolvedView = showResolved) => go(`${base}/${id}${resolvedView ? "/resolved" : ""}`);
  const index = p.screens.indexOf(screen);
  const step = (d) => goScreen(p.screens[(index + d + p.screens.length) % p.screens.length].id);

  // Where each pinned element sits in the preview, in % of its size.
  const els = [...new Set([...here.map((c) => c.el), ...(target ? [target.el] : [])])].join("|");
  useLayoutEffect(() => {
    const wrap = box.current?.querySelector(".pv-wrap");
    if (!wrap || !scale) return;
    const r = wrap.getBoundingClientRect();
    const next = {};
    for (const el of els.split("|").filter(Boolean)) {
      const node = wrap.querySelector(`[data-el="${el}"]`);
      if (!node) continue;
      const b = node.getBoundingClientRect();
      next[el] = { x: ((b.left - r.left) / r.width) * 100, y: ((b.top - r.top) / r.height) * 100 };
    }
    setPos(next);
  }, [els, scale, screen.id, device, mode]);

  useEffect(() => setTarget(null), [screen.id]);

  const add = (text, kind) => {
    const c = addComment(p.id, {
      screen: screen.id,
      el: target.el,
      elLabel: target.label,
      text,
      kind,
      author: me.id,
      state: { mode, device, as },
    });
    setSelected(c.id);
    setTarget(null);
    if (showResolved) goScreen(screen.id, false);
  };

  const hidden = here.filter((c) => !pos[c.el] && !isOrphan(c));
  const targetPos = target && pos[target.el];

  return (
    <div className="review">
      <nav className="review-list" aria-label="Screens">
        {[...new Set(p.screens.map((s) => s.flow))].map((flow) => (
          <div key={flow}>
            <div className="side-label">{flow}</div>
            {p.screens
              .filter((s) => s.flow === flow)
              .map((s) => {
                const n = open.filter((c) => c.screen === s.id).length;
                return (
                  <Link key={s.id} to={`${base}/${s.id}${showResolved ? "/resolved" : ""}`} className={cx("rl-item", s.id === screen.id && "on")} aria-current={s.id === screen.id ? "page" : undefined}>
                    <i className={cx("dot", s.status)} />
                    <span className="nav-text">{s.name}</span>
                    {n > 0 && <span className="tab-count">{n}</span>}
                  </Link>
                );
              })}
          </div>
        ))}
      </nav>

      <section className="review-main">
        <div className="review-bar">
          <select className="review-pick" value={screen.id} onChange={(e) => goScreen(e.target.value)} aria-label="Screen">
            {p.screens.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <h2>{screen.name}</h2>
          <Status status={screen.status} />
          <span className="toolbar-space" />
          <Seg label="Preview theme" iconOnly value={mode} onChange={setMode} options={themeOptions} />
          <Seg label="Preview device" iconOnly value={device} onChange={setDevice} options={deviceOptions} />
          <Menu className="btn sm" label="Role the prototype is viewed as" button={<span>As {as.toLowerCase()}</span>}>
            {(close) =>
              p.roles.map((r) => (
                <MenuItem key={r} on={r === as} onClick={() => (close(), setAs(r))}>
                  {r}
                </MenuItem>
              ))
            }
          </Menu>
          <Button size="sm" variant={commenting ? "primary" : "default"} icon={<MessageSquarePlus />} aria-pressed={commenting} onClick={() => setCommenting((v) => !v)}>
            Comment
          </Button>
        </div>

        <div className="canvas">
          <div ref={box} className={cx("canvas-box", device)}>
            <Preview
              project={p}
              screen={screen}
              ds={designSystem}
              mode={mode}
              device={device}
              picking={commenting && mayComment}
              onScale={setScale}
              onPick={(el, label) => (setTarget({ el, label }), setSelected(null))}
            >
              {here.map((c) => {
                const at = pos[c.el];
                if (!at) return null;
                const k = here.filter((x) => x.el === c.el).indexOf(c);
                return (
                  <button
                    key={c.id}
                    type="button"
                    className={cx("pin", selected === c.id && "on")}
                    style={{ left: `clamp(1rem, calc(${at.x}% + ${k * 1.5}rem), calc(100% - 1rem))`, top: `max(1rem, ${at.y}%)` }}
                    title={`${c.elLabel}: ${c.text}`}
                    onClick={(e) => (e.stopPropagation(), setSelected(c.id), showResolved && goScreen(screen.id, false))}
                  >
                    {numbers.get(c.id)}
                  </button>
                );
              })}
              {targetPos && <span className="pin ghost" style={{ left: `clamp(1rem, ${targetPos.x}%, calc(100% - 1rem))`, top: `max(1rem, ${targetPos.y}%)` }} />}
            </Preview>
            {target && <Composer key={target.el} target={target} pos={targetPos} mode={mode} device={device} as={as} onCancel={() => setTarget(null)} onAdd={add} />}
          </div>
        </div>

        {hidden.length > 0 && (
          <p className="notice">
            {hidden.length} {hidden.length === 1 ? "comment is" : "comments are"} on an element this device does not show. Switch device to see {hidden.length === 1 ? "it" : "them"}.
          </p>
        )}

        {orphans.length > 0 && (
          <section className="orphans" aria-label="Orphaned comments">
            <h3>
              <Unlink size={16} />
              Orphaned <span className="num muted">{orphans.length}</span>
            </h3>
            <p className="fine">The element these comments were pinned to is no longer on this screen. They still count as open until a designer or owner resolves them.</p>
            <ul>
              {orphans.map((c) => (
                <li key={c.id} className={cx(selected === c.id && "on")} onClick={() => setSelected(c.id)}>
                  <span className="pin static">{numbers.get(c.id)}</span>
                  <div>
                    <b>{c.elLabel}</b>
                    <p>{c.text}</p>
                    <small className="muted">
                      {personById(c.author).name.split(" ")[0]}, {when(c.createdAt)}
                    </small>
                  </div>
                  <Button size="sm" icon={<Check />} disabled={!can(me.role, "resolve")} why={why.resolve} onClick={() => resolveComment(p.id, c.path, me.id)}>
                    Resolve
                  </Button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="review-foot">
          <Button size="sm" variant="ghost" icon={<ChevronLeft />} onClick={() => step(-1)} aria-label="Previous screen" title="Previous screen" />
          <span className="num muted">
            {index + 1} / {p.screens.length}
          </span>
          <Button size="sm" variant="ghost" icon={<ChevronRight />} onClick={() => step(1)} aria-label="Next screen" title="Next screen" />
          <Button size="sm" icon={<MessageSquare />} disabled={!mayComment} why={why.comment} onClick={() => setTarget({ el: "screen", label: "Whole screen" })}>
            Comment on the whole screen
          </Button>
          <span className="toolbar-space" />
          {screen.mock > 0 && <span className="muted">{screen.mock} controls here only pretend</span>}
          {screen.status === "approved" ? (
            <Button size="sm" icon={<Undo2 />} disabled={!mayApprove} why={why.approve} onClick={() => setScreenStatus(p.id, screen.id, "unreviewed")}>
              Withdraw approval
            </Button>
          ) : (
            <Button size="sm" icon={<Check />} disabled={!mayApprove} why={why.approve} onClick={() => setScreenStatus(p.id, screen.id, "approved")}>
              Approve screen
            </Button>
          )}
        </div>
      </section>

      <aside className="review-side" aria-label="Comments">
        <Seg
          className="fill"
          label="Open or resolved"
          value={showResolved ? "resolved" : "draft"}
          onChange={(v) => goScreen(screen.id, v === "resolved")}
          options={[
            { value: "draft", label: `Draft ${open.length}` },
            { value: "resolved", label: `Resolved ${resolved.length}` },
          ]}
        />
        {showResolved ? (
          resolved.length === 0 ? (
            <div className="side-empty">
              <h3>Nothing resolved yet</h3>
              <p>When a designer or owner resolves a comment, it moves here with who resolved it and when.</p>
            </div>
          ) : (
            <ol className="cmts">
              {[...resolved].reverse().map((c) => (
                <CommentCard key={c.id} p={p} c={c} me={me} current={screen.id} selected={selected === c.id} onSelect={() => setSelected(c.id)} />
              ))}
            </ol>
          )
        ) : (
          <>
            {open.length === 0 ? (
              <div className="side-empty">
                <h3>The draft is empty</h3>
                <p>Click any element in the preview to pin a comment to it. Everyone's comments collect here, across every screen.</p>
              </div>
            ) : (
              <ol className="cmts">
                {open.map((c) => (
                  <CommentCard key={c.id} p={p} c={c} n={numbers.get(c.id)} me={me} current={screen.id} selected={selected === c.id} orphan={isOrphan(c)} onSelect={() => setSelected(c.id)} />
                ))}
              </ol>
            )}
            <div className="send">
              <Button variant="primary" icon={<Send />} className="fill" disabled why={later.ai}>
                Send {open.length || ""} {open.length === 1 ? "comment" : "comments"} to Claude
              </Button>
              <p className="fine">
                {here.length} on this screen, {open.length - here.length} on others. Sending a round to Claude comes in phase 4.
              </p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
