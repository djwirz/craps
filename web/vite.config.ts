import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  // Where Pages serves it: https://djwirz.github.io/craps/. Dev and preview use the same path.
  base: "/craps/",
});
