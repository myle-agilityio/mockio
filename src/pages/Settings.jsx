// Settings: GitHub and Claude come in later phases.
import { Github, RotateCcw, Sparkles } from "lucide-react";
import { resetSamples } from "../store.js";
import { Button, toast } from "../components/ui.jsx";

function Section({ icon, title, children }) {
  return (
    <section className="set-sec">
      <h2>
        {icon}
        {title}
      </h2>
      {children}
    </section>
  );
}

export function Settings() {
  return (
    <div className="page narrow">
      <div className="page-head">
        <h1>Settings</h1>
      </div>
      <Section icon={<Github />} title="GitHub">
        <p className="muted">Not connected. Signing in with GitHub and saving prototypes in repos comes in phase 2.</p>
      </Section>
      <Section icon={<Sparkles />} title="Claude">
        <p className="muted">No Claude key yet. Adding your key, and everything Claude does, comes in phase 4.</p>
      </Section>
      <Section icon={<RotateCcw />} title="Sample data">
        <p className="muted">Comments, approvals and spec edits are saved in this browser only. Reset puts Nest and Tazko back as they were.</p>
        <Button
          onClick={() => {
            resetSamples();
            toast("Sample data reset.");
          }}
        >
          Reset sample data
        </Button>
      </Section>
    </div>
  );
}
