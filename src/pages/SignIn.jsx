// Sign in: pick one of the 4 roles. The role is used for every prototype.
import { useStore, signIn } from "../store.js";
import { people, roleNames } from "../roles.js";
import { Avatar, Glyph, go } from "../components/ui.jsx";

export function SignIn() {
  useStore();
  const pick = (role) => (signIn(role), go("/projects"));
  return (
    <div className="signin">
      <div className="signin-col">
        <div className="brand big">
          <Glyph size={28} />
          <span>Mokio</span>
        </div>
        <h1>Who are you today?</h1>
        <p className="lede">
          Pick a role to sign in. Each role may do different things; you can switch at any time with "View as" in the top bar.
        </p>
        <ul className="persona-list">
          {people.map((p) => (
            <li key={p.id}>
              <button type="button" className="persona" onClick={() => pick(p.role)}>
                <Avatar p={p} size="lg" />
                <span className="persona-text">
                  <b>{roleNames[p.role]}</b>
                  <small>{p.does}</small>
                </span>
                <span className="persona-role">{p.name}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="fine">Sample data, kept in this browser only.</p>
      </div>
    </div>
  );
}
