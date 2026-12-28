import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  // Where Pages serves it: https://djwirz.github.io/craps/. Dev and preview use the same path.
  base: "/craps/",
  // Left as it is, so that the package finds its .wasm file beside itself.
  optimizeDeps: { exclude: ["craps-core"] },
  // The batch worker imports the core, which finds its .wasm by the module's own address.
  worker: { format: "es" },
});
