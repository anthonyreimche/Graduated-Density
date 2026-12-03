// The panel: sliders write live and commit on release, moving one switches
// the filter on, presets keep the line, and the line goes on the photo when
// the filter switches on or the line is turned or moved.

import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { activate, deactivate } from "../src/index";
import { DEFAULT_PARAMS, PRESETS } from "../src/model";
import { GraduatedPanel, HUE_TRACK } from "../src/Panel";
import { MASK_STAGE_ID, STAGE_ID, bagPatch, readParams } from "../src/params";
import { React } from "../src/rt";
import { store } from "../src/store";
import { fakeApi } from "./support/fake-api";

function setup(initial: Record<string, unknown> = {}) {
  const rig = fakeApi(initial);
  activate(rig.api);
  const view = render(<GraduatedPanel />);
  const slider = (label: string) => {
    const s = rig.sliders(view.container).find((x) => x.label === label);
    if (!s) throw new Error(`no slider ${label}`);
    return s;
  };
  return { rig, view, slider, params: () => readParams(rig.params(), STAGE_ID) };
}

afterEach(() => {
  cleanup();
  deactivate();
});

describe("GraduatedPanel", () => {
  it("shows darktable's controls in its order, plus the offset, at the defaults", () => {
    const { rig, view } = setup();
    expect(rig.sliders(view.container).map((s) => [s.label, s.value])).toEqual([
      ["Density", 1],
      ["Hardness", 0],
      ["Rotation", 0],
      ["Offset", 50],
      ["Hue", 0],
      ["Saturation", 0],
    ]);
    expect(view.getByLabelText("Enabled")).not.toBeNull();
  });

  it("offers a Tint colour field above Hue and Saturation, showing the filter's tint", () => {
    const { rig, view } = setup(bagPatch({ ...DEFAULT_PARAMS, on: true, hue: 120, saturation: 40 }, STAGE_ID));
    const [field] = rig.colourFields(view.container);
    expect(field).toMatchObject({ label: "Tint", hue: 120, saturation: 40 });
    expect(field.lightness).toBeUndefined();
    expect(field.title).toBeTruthy();
    expect(field.toRgb?.(120, 100, 50)).toEqual([0, 1, 0]);
    expect(field.fromRgb?.([0, 1, 0])).toMatchObject({ hue: 120, saturation: 100 });
    const swatch = view.container.querySelector("[data-colour-field]");
    const hueSlider = [...view.container.querySelectorAll("[data-slider]")].find((el) => el.textContent?.startsWith("Hue"));
    const order = swatch && hueSlider ? swatch.compareDocumentPosition(hueSlider) : 0;
    expect(order & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(rig.sliders(view.container).map((s) => s.label)).toContain("Hue");
  });

  it("writes a tint drag live, switches the filter on, and commits it once", () => {
    const { rig, view, params } = setup();
    const field = () => rig.colourFields(view.container)[0];
    act(() => field().onChange({ hue: 200, saturation: 30 }));
    act(() => field().onChange({ hue: 210, saturation: 35 }));
    expect(params()).toMatchObject({ on: true, hue: 210, saturation: 35 });
    expect(rig.commits).toEqual([]);
    act(() => field().onCommit?.());
    expect(rig.commits).toEqual(["Graduated Density: tint"]);
  });

  it("shows each slider on its step, however finely the value is stored", () => {
    const { slider, params } = setup(bagPatch({ ...DEFAULT_PARAMS, on: true, rotation: 12.34, offset: 40.06, hue: 36.87804878 }, STAGE_ID));
    expect(slider("Rotation").value).toBe(12.3);
    expect(slider("Offset").value).toBe(40.1);
    expect(slider("Hue").value).toBe(36.9);
    expect(params()).toMatchObject({ rotation: 12.34, offset: 40.06, hue: 36.87804878 });
  });

  it("stores an eyedropper pick on the Hue and Saturation sliders' steps", () => {
    const { rig, view, params } = setup();
    act(() => rig.colourFields(view.container)[0].onChange({ hue: 36.87804878, saturation: 41.23456 }));
    expect(params()).toMatchObject({ hue: 36.9, saturation: 41.2 });
  });

  it("samples the photo with the filter off, so the pick is the colour it receives", () => {
    const { rig, view } = setup();
    expect(rig.colourFields(view.container)[0].pick).toEqual({ paramBag: { [`${STAGE_ID}.on`]: false, [`${MASK_STAGE_ID}.on`]: false } });
  });

  it("explains each control in its own tooltip", () => {
    const { rig, view } = setup();
    for (const s of rig.sliders(view.container)) expect(s.title).toBeTruthy();
    for (const el of view.container.querySelectorAll("[data-slider]")) expect(el.parentElement?.hasAttribute("title")).toBe(false);
    const toggle = view.container.querySelector("label");
    expect(toggle?.getAttribute("title")).toBeTruthy();
    expect(toggle?.parentElement?.hasAttribute("title")).toBe(false);
    expect(view.getByLabelText("Graduated Density presets").getAttribute("title")).toBeTruthy();
  });

  it("writes a drag live, switches the filter on, and commits once on release", () => {
    const { rig, slider, params } = setup();
    act(() => slider("Density").onChange(1.4));
    act(() => slider("Density").onChange(2.2));
    expect(params()).toMatchObject({ on: true, density: 2.2 });
    expect(rig.commits).toEqual([]);
    act(() => slider("Density").onCommit?.());
    expect(rig.commits).toEqual(["Graduated Density: density"]);
  });

  it("puts the line on the photo when the filter switches on, and when the line is turned or moved", () => {
    const { slider } = setup(bagPatch({ ...DEFAULT_PARAMS, on: true }, STAGE_ID));
    act(() => slider("Hardness").onChange(30));
    expect(store().getState().editing).toBe(false);
    act(() => slider("Rotation").onChange(12));
    expect(store().getState().editing).toBe(true);
    act(() => store().getState().edit(false));
    act(() => slider("Offset").onChange(40));
    expect(store().getState().editing).toBe(true);
  });

  it("switches on and off with the toggle, one undo step each", () => {
    const { rig, view, params } = setup();
    act(() => void fireEvent.click(view.getByRole("checkbox")));
    expect(params().on).toBe(true);
    expect(store().getState().editing).toBe(true);
    act(() => void fireEvent.click(view.getByRole("checkbox")));
    expect(params().on).toBe(false);
    expect(rig.commits).toEqual(["Graduated Density: on", "Graduated Density: off"]);
  });

  it("applies a preset's density, hardness and tint, keeps the line, and commits under its name", () => {
    const { rig, view, params } = setup(bagPatch({ ...DEFAULT_PARAMS, on: true, rotation: 20, offset: 35 }, STAGE_ID));
    const orange = PRESETS.find((p) => p.id === "orange-nd2");
    if (!orange) throw new Error("no orange preset");
    act(() => void fireEvent.change(view.getByLabelText("Graduated Density presets"), { target: { value: "orange-nd2" } }));
    expect(params()).toEqual({ ...orange.params, on: true, rotation: 20, offset: 35 });
    expect(rig.commits).toEqual(["Graduated Density: Orange ND2 (soft)"]);
  });

  it("draws the hue track and a saturation track ending at the hue", () => {
    const { slider } = setup(bagPatch({ ...DEFAULT_PARAMS, hue: 120 }, STAGE_ID));
    expect(slider("Hue").trackBackground).toBe(HUE_TRACK);
    expect(slider("Saturation").trackBackground).toContain("hsl(120, 100%, 50%)");
  });

  it("offers Edit Line only while the filter is on, and turns into Done", () => {
    const { view } = setup();
    const button = () => view.getByRole("button");
    expect((button() as HTMLButtonElement).disabled).toBe(true);
    act(() => void fireEvent.click(view.getByRole("checkbox")));
    act(() => store().getState().edit(false));
    expect(button().textContent).toBe("Edit Line");
    act(() => void fireEvent.click(button()));
    expect(store().getState().editing).toBe(true);
    expect(button().textContent).toBe("Done");
    act(() => void fireEvent.click(button()));
    expect(store().getState().editing).toBe(false);
  });

  it("offers Edit Line, not Done, while the filter is off, though the line was up", () => {
    const { view } = setup(bagPatch({ ...DEFAULT_PARAMS, on: true }, STAGE_ID));
    act(() => store().getState().edit(true));
    expect(view.getByRole("button").textContent).toBe("Done");
    act(() => void fireEvent.click(view.getByRole("checkbox")));
    const button = view.getByRole("button") as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    expect(button.textContent).toBe("Edit Line");
    expect(button.title).toBe("Show the filter's line on the photo, to move and turn it");
    expect(button.getAttribute("aria-pressed")).toBe("false");
  });

  it("pads its body as core's dock panels do", () => {
    const { view } = setup();
    expect((view.container.firstElementChild as HTMLElement).style.padding).toBe("12px");
  });

  it("counts itself among the panels showing, and takes the line off with the last", () => {
    const { view } = setup();
    expect(store().getState().panels).toBe(1);
    act(() => store().getState().edit(true));
    view.unmount();
    expect(store().getState()).toMatchObject({ panels: 0, editing: false });
  });

  it("resets the photo's filter to its defaults, off, from the dock header", () => {
    const { rig, params } = setup(bagPatch({ ...DEFAULT_PARAMS, on: true, density: 3, hue: 50, saturation: 40 }, STAGE_ID));
    act(() => rig.panels[0].onReset?.());
    expect(params()).toEqual(DEFAULT_PARAMS);
    expect(rig.commits).toEqual(["Graduated Density: reset"]);
  });
});
