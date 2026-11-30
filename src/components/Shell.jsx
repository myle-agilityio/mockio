// App frame: top bar (with "View as"), sidebar, main area.
import { ChevronDown, LayoutGrid, LogOut, Settings } from "lucide-react";
import { useStore, signIn, signOut } from "../store.js";
import { personFor, roleNames, roles } from "../roles.js";
import { Avatar, Glyph, Link, Menu, MenuItem, cx, go, useRoute } from "./ui.jsx";

export function TopBar() {
  const { session } = useStore();
  const me = session.role && personFor(session.role);
  return (
    <header className="bar">
      <span className="bar-tag">
        <Glyph size={16} />
        <b>Mokio</b>
      </span>
      <span className="bar-space" />
      {me && (
        <Menu
          className="bar-btn"
          label="View as another role"
          align="end"
          button={
            <>
              <span className="bar-muted">View as</span>
              <b>{roleNames[me.role]}</b>
              <ChevronDown size={14} />
            </>
          }
        >
          {(close) =>
            roles.map((r) => (
              <MenuItem key={r} on={r === me.role} icon={<Avatar p={personFor(r)} size="sm" />} hint={personFor(r).name} onClick={() => (close(), signIn(r))}>
                {roleNames[r]}
              </MenuItem>
            ))
          }
        </Menu>
      )}
    </header>
  );
}

function NavLink({ to, on, icon, label }) {
  return (
    <Link to={to} className={cx("nav-link", on && "on")} aria-current={on ? "page" : undefined} title={label}>
      {icon}
      <span className="nav-text">{label}</span>
    </Link>
  );
}

export function Shell({ children }) {
  const { session, prototypes } = useStore();
  const { path, parts } = useRoute();
  const me = personFor(session.role);
  return (
    <div className="app">
      <aside className="side">
        <div className="side-top">
          <Link to="/projects" className="brand" title="Mokio">
            <Glyph size={22} />
            <span>Mokio</span>
          </Link>
        </div>
        <nav className="side-nav" aria-label="Main">
          <NavLink to="/projects" on={path.startsWith("/projects")} icon={<LayoutGrid />} label="Prototypes" />
          <div className="side-label side-recent">Samples</div>
          {prototypes.map((p) => (
            <NavLink key={p.id} to={`/p/${p.id}`} on={parts[0] === "p" && parts[1] === p.id} icon={<i className="sysdot" style={{ background: "var(--accent)" }} />} label={p.name} />
          ))}
        </nav>
        <nav className="side-nav side-end" aria-label="Settings">
          <NavLink to="/settings" on={path.startsWith("/settings")} icon={<Settings />} label="Settings" />
        </nav>
        <div className="side-foot">
          <Avatar p={me} />
          <div className="side-who">
            <b>{me.name}</b>
            <small>{roleNames[me.role]}</small>
          </div>
          <button type="button" className="btn ghost icon-only" aria-label="Sign out" title="Sign out" onClick={() => (signOut(), go("/signin"))}>
            <LogOut />
          </button>
        </div>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}
