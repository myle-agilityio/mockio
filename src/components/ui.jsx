// Small UI pieces shared by the screens, rebuilt from the prototype's components.
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

export const cx = (...c) => c.filter(Boolean).join(" ");

// Router: the app uses hash links like #/p/tazko/review/board.

const readHash = () => window.location.hash.replace(/^#/, "") || "/";
const subscribeHash = (l) => (window.addEventListener("hashchange", l), () => window.removeEventListener("hashchange", l));

export function useRoute() {
  const path = useSyncExternalStore(subscribeHash, readHash);
  return { path, parts: path.split("/").filter(Boolean) };
}

export function go(path) {
  if (readHash() !== path) {
    window.location.hash = path;
    window.scrollTo(0, 0);
  }
}

export function Link({ to, children, ...rest }) {
  return (
    <a {...rest} href={`#${to}`}>
      {children}
    </a>
  );
}

// Toasts

let toasts = [];
const toastListeners = new Set();
const setToasts = (t) => ((toasts = t), toastListeners.forEach((l) => l()));

export function toast(text) {
  const id = Math.random();
  setToasts([...toasts.filter((t) => t.text !== text), { id, text }].slice(-3));
  setTimeout(() => setToasts(toasts.filter((t) => t.id !== id)), 4000);
}

export function Toasts() {
  const list = useSyncExternalStore((l) => (toastListeners.add(l), () => toastListeners.delete(l)), () => toasts);
  return (
    <div className="toasts" role="status" aria-live="polite">
      {list.map((t) => (
        <div key={t.id} className="toast">
          <span>{t.text}</span>
        </div>
      ))}
    </div>
  );
}

// A button that, when locked, still says why: on hover (title) and on tap (toast).
export function Button({ variant = "default", size = "md", icon, disabled, why, className, children, onClick, ...rest }) {
  const locked = !!disabled && !!why;
  return (
    <button
      type="button"
      {...rest}
      className={cx("btn", variant, size, children == null && "icon-only", className)}
      disabled={disabled && !locked}
      aria-disabled={locked || undefined}
      title={locked ? why : rest.title}
      onClick={
        locked
          ? (e) => {
              e.preventDefault();
              e.stopPropagation();
              toast(why);
            }
          : onClick
      }
    >
      {icon}
      {children != null && <span>{children}</span>}
    </button>
  );
}

// Segmented control
export function Seg({ label, value, onChange, options, iconOnly, className }) {
  return (
    <div className={cx("seg", className)} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          className={cx(o.value === value && "on")}
          title={iconOnly ? o.label : undefined}
          onClick={() => onChange(o.value)}
        >
          {o.icon}
          <span className={cx(iconOnly && "sr")}>{o.label}</span>
        </button>
      ))}
    </div>
  );
}

// Dropdown menu: children is a function given close().
export function Menu({ button, label, className, align, children }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState(null);
  const btn = useRef(null);
  const box = useRef(null);

  useLayoutEffect(() => {
    if (!open || !btn.current || !box.current) return;
    const r = btn.current.getBoundingClientRect();
    const w = box.current.offsetWidth;
    const h = box.current.offsetHeight;
    let left = align === "end" ? r.right - w : r.left;
    left = Math.max(8, Math.min(left, window.innerWidth - w - 8));
    let top = r.bottom + 6;
    if (top + h > window.innerHeight - 8) top = Math.max(8, r.top - h - 6);
    setPos({ top, left });
  }, [open, align]);

  useEffect(() => {
    if (!open) return setPos(null);
    const down = (e) => !box.current?.contains(e.target) && !btn.current?.contains(e.target) && setOpen(false);
    const key = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  return (
    <>
      <button ref={btn} type="button" className={className} aria-haspopup="true" aria-expanded={open} aria-label={label} title={label} onClick={() => setOpen((o) => !o)}>
        {button}
      </button>
      {open &&
        createPortal(
          <div ref={box} className="menu" style={{ top: pos?.top ?? 0, left: pos?.left ?? 0, visibility: pos ? "visible" : "hidden" }}>
            {children(() => setOpen(false))}
          </div>,
          document.body,
        )}
    </>
  );
}

export function MenuItem({ on, danger, icon, hint, onClick, children }) {
  return (
    <button type="button" className={cx("menu-item", on && "on", danger && "danger")} onClick={onClick}>
      {icon}
      <span className="menu-text">{children}</span>
      {hint && <span className="menu-hint">{hint}</span>}
    </button>
  );
}

export function Avatar({ p, size }) {
  return (
    <span className={cx("avatar", `tone${p.tone}`, size)} title={p.name}>
      {p.initials}
    </span>
  );
}

export function Chip({ tone, title, children }) {
  return (
    <span className={cx("chip", tone)} title={title}>
      {children}
    </span>
  );
}

const statuses = {
  approved: { label: "Approved", tone: "ok" },
  changes: { label: "Changes asked", tone: "warn" },
  unreviewed: { label: "Not reviewed" },
};
export const statusLabel = (s) => statuses[s].label;

export function Status({ status }) {
  return (
    <Chip tone={statuses[status].tone}>
      <i className={cx("dot", status)} />
      {statuses[status].label}
    </Chip>
  );
}

export function Glyph({ size = 20 }) {
  return (
    <svg className="glyph" width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <rect x="2" y="6.5" width="11.5" height="11.5" rx="3" fill="none" stroke="currentColor" strokeWidth="1.6" opacity=".45" />
      <rect x="6.5" y="2" width="11.5" height="11.5" rx="3" fill="var(--accent)" />
    </svg>
  );
}

export function Empty({ title, children, action }) {
  return (
    <div className="empty">
      <h2>{title}</h2>
      <p>{children}</p>
      {action}
    </div>
  );
}

const fmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
export const when = (iso) => (iso ? fmt.format(new Date(iso)) : "");
