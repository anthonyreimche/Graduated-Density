// Graduated Density, a Safelight extension (GPL-3.0-or-later).
//
// darktable's graduated density module: an optical graduated neutral density
// filter, neutral or tinted, across a line on the photo. Registers the two
// stages (stage.ts: the photo's, ahead of the tone mapping, and the masks'),
// the Develop panel (Panel.tsx) and the line on the canvas (Overlay.tsx).

import { photoTarget } from "./edit";
import { GraduatedLine } from "./Overlay";
import { GraduatedPanel, resetGraduated, showLineOnFlip } from "./Panel";
import { EXT_ID, MASK_STAGE_ID, OVERLAY_ID, PANEL_ID, STAGE_ID, qualified, stageKeys } from "./params";
import { initRuntime } from "./rt";
import type { SafelightAPI } from "./safelight";
import { allStages } from "./stage";
import { initStore } from "./store";

export { EXT_ID, PANEL_ID };

let host: SafelightAPI | null = null;

/** Whether stages can read slPlaceUv, which came in Safelight 3.3.1. Nothing
 *  names a shader's variables, so this looks for a call that came with it. */
const tellsPlaces = (api: SafelightAPI): boolean => "registerLibraryGrouping" in api;

export function activate(api: SafelightAPI): void {
  initRuntime(api);
  initStore();
  host = api;
  // Off, both stages are dormant: the live view leaves them out, and every
  // other render runs them as an exact no-op.
  for (const stage of allStages(tellsPlaces(api))) api.registerProcessingStage(stage);
  api.registerPanel({
    id: PANEL_ID,
    title: "Graduated Density",
    component: GraduatedPanel,
    defaultDock: { module: "develop", direction: "right", width: 268 },
    modules: ["develop"],
    onReset: () => resetGraduated(photoTarget),
    ownsBag: [`${STAGE_ID}.`],
    mask: { component: GraduatedPanel, owns: stageKeys(MASK_STAGE_ID) },
    switch: { param: qualified(STAGE_ID, "on"), maskParam: qualified(MASK_STAGE_ID, "on"), onFlip: showLineOnFlip },
  });
  api.registerSlot({ id: OVERLAY_ID, slot: "develop-canvas-overlay", component: GraduatedLine });
}

export function deactivate(): void {
  const api = host;
  if (!api) return;
  host = null;
  // A throw here would skip the host's sweep of this extension's
  // registrations, so a failure is logged instead.
  try {
    for (const id of [STAGE_ID, MASK_STAGE_ID]) api.unregisterProcessingStage(id);
  } catch (err) {
    console.warn("[graduated-density] deactivate failed:", err);
  }
}
