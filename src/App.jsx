import { useStore } from "./store.js";
import { Shell, TopBar } from "./components/Shell.jsx";
import { Toasts, useRoute } from "./components/ui.jsx";
import { SignIn } from "./pages/SignIn.jsx";
import { Prototypes } from "./pages/Prototypes.jsx";
import { Project } from "./pages/Project.jsx";
import { Settings } from "./pages/Settings.jsx";

function Page() {
  const { session } = useStore();
  const { parts } = useRoute();
  if (!session.role || parts[0] === "signin") return <SignIn />;
  return (
    <Shell>
      {parts[0] === "p" ? <Project parts={parts} /> : parts[0] === "settings" ? <Settings /> : <Prototypes />}
    </Shell>
  );
}

export function App() {
  return (
    <div className="proto">
      <TopBar />
      <div className="stage">
        <div className="frame">
          <Page />
        </div>
      </div>
      <Toasts />
    </div>
  );
}
