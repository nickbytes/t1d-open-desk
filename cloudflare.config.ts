import { bindings, defineConfig } from "cf/config";
export default defineConfig(({ mode, isPreview }) => {
  if (isPreview || (mode !== undefined && mode !== "read-only")) throw new Error("Read-only deployment only.");
  return {
    worker: {
      name:"t1d-open-desk", entrypoint:"./archive-worker.mjs",
      compatibilityDate:"2026-11-24", workersDev:true, previewUrls:false,
      domains:["solvet1d.org"],
      observability:{enabled:false}, assets:{runWorkerFirst:["/api/*"]},
      env:{ASSETS:bindings.assets(), OPEN_DESK_MODE:bindings.text("read-only")}
    }
  };
});
