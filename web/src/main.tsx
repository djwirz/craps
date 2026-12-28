import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { loadCore } from "./engine/core";
// The sibling's theme (our choice). Importing a component registers its element.
import "@djwirzz/tokens/crapless.css";
import "@djwirzz/components/button";
import "@djwirzz/components/choice-group";
import "./styles.css";

const root = document.getElementById("root");
if (root) {
  loadCore().then(
    () =>
      createRoot(root).render(
        <StrictMode>
          <App />
        </StrictMode>,
      ),
    () => {
      root.textContent = "The game could not load. Check the connection and reload the page.";
    },
  );
}
