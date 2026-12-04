import ReactDOM from "react-dom/client";
import "./index.css";
import { App } from "./App";

// No React.StrictMode on purpose: in dev it double-mounts the R3F v9 <Canvas>,
// and the warehouse-layout scene (~9.7k objects) loses its WebGL2 context on
// the second mount — blank canvas, no console error. Production does not
// double-mount, so it is unaffected. See three-d.spec.ts for the guard.
// Optional devtools: <TanStackDevtools plugins={[formDevtoolsPlugin()]} />
ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <App />,
);
