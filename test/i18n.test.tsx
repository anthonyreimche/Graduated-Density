// Graduated Density in the interface's language (Safelight 3.2.11, #326). Its
// text is keyed by the English: the panel and the line on the photo read it
// through api.i18n, and what it registers (the panel's title) Safelight
// translates under the same key. Every locale file translates every key the
// extension shows. Undo's step names stay in English, because they are saved
// with the edit.

import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import manifest from "../safelight.json";
import { activate, deactivate } from "../src/index";
import { DEFAULT_PARAMS, PRESETS } from "../src/model";
import { GraduatedLine } from "../src/Overlay";
import { GraduatedPanel } from "../src/Panel";
import { STAGE_ID, bagPatch } from "../src/params";
import { React } from "../src/rt";
import { store } from "../src/store";
import { fakeApi } from "./support/fake-api";

const LOCALES = join(dirname(fileURLToPath(import.meta.url)), "..", "locales");
const locale = (code: string): Record<string, string> => JSON.parse(readFileSync(join(LOCALES, `${code}.json`), "utf8"));
const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

const ON = bagPatch({ ...DEFAULT_PARAMS, on: true }, STAGE_ID);

afterEach(() => {
  cleanup();
  deactivate();
});

/** Every key Graduated Density shows: what it registers, and what its panel
 *  (in the dock, with the line on the photo and off, and in a mask) and the
 *  line on the photo ask for. */
function shownKeys(): Set<string> {
  const keys = new Set<string>([manifest.name]);
  const rig = fakeApi(ON);
  activate(rig.api);
  for (const p of rig.panels) keys.add(p.title);
  const panel = render(<GraduatedPanel />);
  act(() => void fireEvent.click(panel.getByRole("button")));
  cleanup();
  render(
    <rig.MaskScope maskId="m1">
      <GraduatedPanel />
    </rig.MaskScope>,
  );
  cleanup();
  act(() => rig.setImageRect({ x: 0, y: 0, w: 600, h: 400 }));
  act(() => store().getState().panelShown(true));
  act(() => store().getState().edit(true));
  render(<GraduatedLine />);
  for (const k of rig.asked) keys.add(k);
  return keys;
}

describe("Graduated Density in other languages", () => {
  it("declares the languages it ships, and needs the Safelight that reads them", () => {
    const files = readdirSync(LOCALES).map((f) => f.replace(/\.json$/, "")).sort();
    expect([...manifest.languages.available].sort()).toEqual(files);
    expect(manifest.minAppVersion).toBe("3.2.11");
  });

  it("translates every key it shows, in every language, with the same placeholders", () => {
    const keys = [...shownKeys()].sort();
    expect(keys).toContain("Drag to turn the filter's line about its other end");
    for (const code of manifest.languages.available) {
      const table = locale(code);
      expect(keys.filter((k) => !(k in table)), `${code} is missing`).toEqual([]);
      expect(Object.keys(table).filter((k) => !keys.includes(k)), `${code} has unused`).toEqual([]);
      for (const k of keys) expect(placeholders(table[k]), `${code} ${k}`).toEqual(placeholders(k));
    }
  });

  it("labels its sliders, tint, presets and button in the language in use", () => {
    const fr = locale("fr");
    const rig = fakeApi(ON, { language: "fr", messages: fr });
    activate(rig.api);
    const view = render(<GraduatedPanel />);
    expect(rig.sliders(view.container).map((s) => s.label)).toEqual(
      ["Density", "Hardness", "Rotation", "Offset", "Hue", "Saturation"].map((k) => fr[k]),
    );
    expect(rig.colourFields(view.container)[0].label).toBe(fr.Tint);
    expect(view.getByRole("option", { name: fr[PRESETS[0].label] })).toBeTruthy();
    expect(view.getByRole("button").textContent).toBe(fr["Edit Line"]);
  });

  it("keeps Undo's step names in English", () => {
    const de = locale("de");
    const rig = fakeApi(ON, { language: "de", messages: de });
    activate(rig.api);
    const view = render(<GraduatedPanel />);
    act(() => void fireEvent.change(view.getByRole("combobox"), { target: { value: PRESETS[3].id } }));
    expect(rig.commits.at(-1)).toBe(`Graduated Density: ${PRESETS[3].label}`);
    act(() => rig.sliders(view.container)[0].onCommit?.());
    expect(rig.commits.at(-1)).toBe("Graduated Density: density");
  });
});
