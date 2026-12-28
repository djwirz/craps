import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  // Relative asset paths, so one build works under /craps/ on Pages and at the root locally.
  base: "./",
});
