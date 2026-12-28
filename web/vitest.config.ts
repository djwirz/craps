import { defineConfig } from "vitest/config";

export default defineConfig({
  assetsInclude: ["**/*.wasm"],
  test: { include: ["src/**/*.test.{ts,tsx}"], setupFiles: ["src/engine/setup.ts"] },
});
