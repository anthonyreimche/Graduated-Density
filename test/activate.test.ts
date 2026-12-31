// What activate() registers, under the manifest's id, and what deactivate()
// takes down again.

import { describe, expect, it } from "vitest";
import manifest from "../safelight.json";
import pkg from "../package.json";
import { activate, deactivate } from "../src/index";
import { GraduatedLine } from "../src/Overlay";
import { GraduatedPanel } from "../src/Panel";
import { EXT_ID, MASK_STAGE_ID, OVERLAY_ID, PANEL_ID, STAGE_ID, qualified } from "../src/params";
import type { SafelightAPI } from "../src/safelight";
import { fakeApi } from "./support/fake-api";

describe("activate", () => {
  it("registers both stages, the panel and the line, and no cursor of its own: core's turning cursor is the ends'", () => {
    const rig = fakeApi();
    activate(rig.api);
    expect(rig.stages.map((s) => s.id)).toEqual([STAGE_ID, MASK_STAGE_ID]);
    expect(rig.panels).toMatchObject([
      { id: PANEL_ID, title: "Graduated Density", component: GraduatedPanel, defaultDock: { module: "develop" }, ownsBag: [`${STAGE_ID}.`] },
    ]);
    expect(rig.panels[0].switch).toMatchObject({ param: qualified(STAGE_ID, "on"), maskParam: qualified(MASK_STAGE_ID, "on") });
    expect(rig.slots).toEqual([{ id: OVERLAY_ID, slot: "develop-canvas-overlay", component: GraduatedLine }]);
    expect(rig.cursors).toEqual([]);
    deactivate();
    expect(rig.unregistered).toEqual([STAGE_ID, MASK_STAGE_ID]);
  });

  it("places the filter past the photo's edge on a Safelight that says where that is, and builds on one that doesn't", () => {
    const run = (api: SafelightAPI) => {
      activate(api);
      deactivate();
    };
    const older = fakeApi();
    run(older.api);
    const newer = fakeApi();
    run({ ...newer.api, registerLibraryGrouping: () => {} } as SafelightAPI);
    expect(older.stages.some((s) => s.glsl.includes("slPlaceUv"))).toBe(false);
    expect(newer.stages.every((s) => s.glsl.includes("slPlaceUv"))).toBe(true);
    expect(newer.unregistered).toEqual([STAGE_ID, MASK_STAGE_ID]);
  });

  it("names everything under the manifest's id", () => {
    expect(EXT_ID).toBe(manifest.id);
    for (const id of [STAGE_ID, MASK_STAGE_ID, PANEL_ID, OVERLAY_ID]) expect(id.startsWith(`${manifest.id}.`)).toBe(true);
  });

  // The tone anchor opened in 3.2.5, the panel's ownsBag in 3.2.6, framePoint in 3.2.7,
  // usePickDragHeld in 3.2.8, and the Slider and Toggle tooltips in 3.2.9.
  it("keeps the manifest and package versions in step, and needs the core its API calls came in", () => {
    expect(pkg.version).toBe(manifest.version);
    expect(manifest.minAppVersion).toBe("3.2.11");
    expect(pkg.keywords).toContain("safelight-extension");
  });

  it("names no other program in what the user reads", () => {
    const text = JSON.stringify([manifest.name, manifest.description, manifest.keywords]).toLowerCase();
    for (const name of ["darktable", "ansel", "lightroom", "rawtherapee"]) expect(text).not.toContain(name);
  });
});
