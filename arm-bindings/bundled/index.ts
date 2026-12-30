// Mirrors ../generated/index.web.ts for bundlers that cannot compile its
// TypeScript — keep the two in step. It reaches the wasm by asset import,
// this one by URL, resolved at runtime from the emitted dist/index.js and so
// a level deeper than the imports below. `pnpm smoke` guards that depth.

import * as arm_bindings from "../generated/web/arm_bindings";
import initAsync from "../generated/web/wasm-bindgen/index.js";

export * from "../generated/web/arm_bindings";

/**
 * Loads the wasm module and initializes the bindings.
 *
 * Pass `wasm` (bytes or a compiled module) to skip the default lookup. Without
 * it the binary is located next to the emitted bundle; under Node that URL is a
 * `file:` URL, which Node's `fetch` cannot load, so it is read from disk.
 */
export async function initArmBindings(wasm?: BufferSource | WebAssembly.Module) {
  const wasmUrl = new URL(
    "../../generated/web/wasm-bindgen/index_bg.wasm",
    import.meta.url
  );
  let source: BufferSource | WebAssembly.Module | URL = wasm ?? wasmUrl;
  if (!wasm && wasmUrl.protocol === "file:") {
    // Kept out of static analysis so browser bundles never pull in node:fs.
    const fsModule = "node:fs/promises";
    const { readFile } = (await import(/* @vite-ignore */ fsModule)) as {
      readFile: (url: URL) => Promise<Uint8Array>;
    };
    source = await readFile(wasmUrl);
  }
  await initAsync({ module_or_path: source });
  arm_bindings.default.initialize();
}

export default {
  arm_bindings,
};
