/** Loads the real WebAssembly for the tests, which have no server to fetch it from. */
import wasm from "craps-core/craps_core_bg.wasm?inline";
import { loadCore } from "./core";

await loadCore(Uint8Array.from(atob(wasm.slice(wasm.indexOf(",") + 1)), (c) => c.charCodeAt(0)));
