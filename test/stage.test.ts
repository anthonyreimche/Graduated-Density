// What the stages declare. Unit tests can't run GLSL (the GPU suite does);
// these pin where the filter runs, what keeps a photo untouched at rest, the
// cost per pixel, and the keys the panel writes.

import { describe, expect, it } from "vitest";
import { HELPERS_GLSL } from "../src/glsl";
import { MASK_STAGE_ID, STAGE_ID, resetPatch, stageKeys } from "../src/params";
import { allStages, filterStage, maskStage } from "../src/stage";
import { inlineFetches } from "./support/fetch-budget";

const GLSL = [...allStages(false), ...allStages(true)].map((s) => s.glsl);

describe("the photo's stage", () => {
  const stage = filterStage(false);

  it("runs on scene-linear values at the tone anchor, ahead of the tone block", () => {
    expect(stage).toMatchObject({ id: STAGE_ID, phase: "scene-linear", anchor: "tone", priority: 5 });
    expect(stage.priority).toBeLessThan(10);
  });

  it("declares nothing the tone anchor refuses", () => {
    expect(stage.passes).toBeUndefined();
    expect(stage.space).toBeUndefined();
    expect(stage.mask).toBeUndefined();
    expect(stage.reads).toBeUndefined();
    expect(stage.produces).toBeUndefined();
  });

  it("sleeps while off", () => {
    expect(stage.dormantWhen).toEqual({ on: false });
    expect(stage.glsl.trim().startsWith("if (on) {")).toBe(true);
  });
});

describe("the masks' stage", () => {
  const stage = maskStage(false);

  it("is maskable, in scene-linear, and sleeps on the photo, which never stores its keys", () => {
    expect(stage).toMatchObject({ id: MASK_STAGE_ID, phase: "scene-linear", mask: { maskable: true }, dormantWhen: { on: false } });
    expect(stage.anchor).toBeUndefined();
    expect(stage.uniforms.find((u) => u.key === "on")?.default).toBe(false);
  });

  it("runs the same filter as the photo's", () => {
    expect(stage.glsl).toBe(filterStage(false).glsl);
    expect(stage.helpers).toBe(filterStage(false).helpers);
  });
});

describe("past the photo's edge, where another extension fills the frame", () => {
  it("names the pixel's own place only on a Safelight that has it: an older one can't build the stage", () => {
    for (const stage of allStages(false)) expect(stage.glsl).not.toContain("slPlaceUv");
    for (const stage of allStages(true)) expect(stage.glsl).toContain("slPlaceUv");
  });

  it("measures a mask's filter from the pixel's own place alone", () => {
    expect(maskStage(true).glsl).not.toContain("srcUv");
  });

  it("changes nothing else about the stages", () => {
    const rest = (placed: boolean) => allStages(placed).map(({ glsl: _, ...stage }) => stage);
    expect(rest(true)).toEqual(rest(false));
  });
});

describe("both stages", () => {
  it("declare every key the panel stores, at the defaults the reset writes", () => {
    for (const stage of allStages(false)) {
      const id = stage.id === STAGE_ID ? STAGE_ID : MASK_STAGE_ID;
      const declared = new Map(stage.uniforms.map((u) => [`${stage.id}.${u.key}`, u.default]));
      expect([...declared.keys()].sort()).toEqual(stageKeys(id).sort());
      for (const [k, v] of Object.entries(resetPatch(id))) expect(declared.get(k)).toEqual(v);
    }
  });

  it("read no texture: the filter is a formula of the pixel's place", () => {
    for (const glsl of GLSL) expect(inlineFetches(glsl, HELPERS_GLSL)).toBe(0);
  });

  it("use no ints and no globals, so they share a program and run as 32-bit floats everywhere", () => {
    expect([HELPERS_GLSL, ...GLSL].join("\n")).not.toMatch(/\b(int|ivec[234])\b/);
    // Globals aren't namespaced per stage: the photo's stage and the masks'
    // would declare them twice.
    expect(HELPERS_GLSL.trim()).not.toMatch(/^const\b/m);
  });

  it("name no helper parameter or local after a uniform key, which the host rewrites", () => {
    const keys = allStages(false)[0].uniforms.map((u) => u.key);
    const declared = [...[HELPERS_GLSL, ...GLSL].join("\n").matchAll(/\b(?:float|vec[23]|mat3)\s+(\w+)/g)].map((m) => m[1]);
    for (const name of declared) expect(keys).not.toContain(name);
  });

  it("shows the hue in degrees wherever the stage's values are listed", () => {
    for (const stage of allStages(false)) {
      expect(stage.uniforms.find((u) => u.key === "hue")?.display).toEqual({ unit: "°" });
    }
  });

  it("reads the place from source UV and the photo's own aspect", () => {
    for (const stage of allStages(false)) {
      expect(stage.glsl).toContain("srcUv");
      expect(stage.glsl).toContain("uImageAspect");
    }
  });
});
