// Graduated Density inside a mask: the Masking panel's sub-panel edits that
// mask's filter under the masks' stage, and while it shows, the line on the
// photo is that mask's.

import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { activate, deactivate } from "../src/index";
import { DEFAULT_PARAMS } from "../src/model";
import { GraduatedLine } from "../src/Overlay";
import { GraduatedPanel } from "../src/Panel";
import { MASK_STAGE_ID, STAGE_ID, bagPatch, readParams, stageKeys } from "../src/params";
import { React } from "../src/rt";
import type { Mask, ParamScope } from "../src/safelight";
import { store } from "../src/store";
import { fakeApi, type Rig } from "./support/fake-api";

const RECT = { x: 100, y: 50, w: 600, h: 400 };

function maskOf(id: string, bag: Record<string, unknown> = {}): Mask {
  return { id, name: id, visible: true, invert: false, opacity: 100, adj: {} as Mask["adj"], panels: [], components: [], bag };
}

const maskParams = (rig: Rig, id: string) =>
  readParams(rig.masks().find((m) => m.id === id)?.bag ?? {}, MASK_STAGE_ID);

function setup(maskOn = false) {
  const rig = fakeApi(bagPatch({ ...DEFAULT_PARAMS, on: true, density: 2 }, STAGE_ID));
  rig.setMasks([maskOf("m1", bagPatch({ ...DEFAULT_PARAMS, on: maskOn }, MASK_STAGE_ID))]);
  activate(rig.api);
  act(() => rig.setImageRect(RECT));
  return rig;
}

afterEach(() => {
  cleanup();
  deactivate();
});

const captured = new Set<number>();
Object.assign(Element.prototype, {
  setPointerCapture: (id: number) => void captured.add(id),
  releasePointerCapture: (id: number) => void captured.delete(id),
  hasPointerCapture: (id: number) => captured.has(id),
});

describe("in a mask", () => {
  it("is offered to masks, owning every key of the masks' stage", () => {
    const rig = setup();
    expect(rig.panels[0].mask).toEqual({ component: GraduatedPanel, owns: stageKeys(MASK_STAGE_ID) });
  });

  it("edits the mask's tint through the field, not the photo's", () => {
    const rig = setup(true);
    const view = render(
      <rig.MaskScope maskId="m1">
        <GraduatedPanel />
      </rig.MaskScope>,
    );
    const field = rig.colourFields(view.container)[0];
    act(() => field.onChange({ hue: 90, saturation: 60 }));
    act(() => field.onCommit?.());
    expect(maskParams(rig, "m1")).toMatchObject({ on: true, hue: 90, saturation: 60 });
    expect(readParams(rig.params(), STAGE_ID)).toMatchObject({ hue: 0, saturation: 0 });
    expect(field.pick).toEqual({ paramBag: { [`${STAGE_ID}.on`]: false, [`${MASK_STAGE_ID}.on`]: false } });
  });

  it("edits the mask's filter, not the photo's", () => {
    const rig = setup(true);
    const view = render(
      <rig.MaskScope maskId="m1">
        <GraduatedPanel />
      </rig.MaskScope>,
    );
    const density = rig.sliders(view.container).find((s) => s.label === "Density");
    expect(density?.value).toBe(1);
    act(() => density?.onChange(-1.5));
    act(() => density?.onCommit?.());
    expect(maskParams(rig, "m1")).toMatchObject({ on: true, density: -1.5 });
    expect(readParams(rig.params(), STAGE_ID).density).toBe(2);
    expect(rig.commits).toEqual(["Graduated Density: density"]);
  });

  it("hands the line to the mask while its sub-panel shows, and back to the photo after", () => {
    const rig = setup(true);
    const sub = render(
      <rig.MaskScope maskId="m1">
        <GraduatedPanel />
      </rig.MaskScope>,
    );
    act(() => void fireEvent.click(sub.getByRole("button", { name: "Edit Line" })));
    expect(store().getState()).toMatchObject({ editing: true });
    expect(store().getState().scope?.maskId).toBe("m1");

    render(<GraduatedLine />);
    const line = renderTool(rig);
    const part = line.container.querySelector('[data-gd-part="line"]');
    if (!part) throw new Error("no line");
    fireEvent.pointerDown(part, { clientX: 400, clientY: 250, pointerId: 1, button: 0 });
    fireEvent.pointerMove(part, { clientX: 400, clientY: 290, pointerId: 1, button: 0, buttons: 1 });
    fireEvent.pointerUp(part, { clientX: 400, clientY: 290, pointerId: 1, button: 0 });
    expect(maskParams(rig, "m1").offset).toBeCloseTo(60, 9);
    expect(readParams(rig.params(), STAGE_ID).offset).toBe(50);

    sub.unmount();
    expect(store().getState().scope).toBeNull();
  });

  // Masking holds the canvas tool while a mask is selected or its tool is
  // armed, and that layer sits over the develop-canvas-overlay slot: the
  // mask's line has to be drawn on a canvas tool of its own to take a press.
  it("holds the canvas tool while a mask's line is on the photo, drawing the line there and not in the slot", () => {
    const rig = setup(true);
    const slot = render(<GraduatedLine />);
    const sub = render(
      <rig.MaskScope maskId="m1">
        <GraduatedPanel />
      </rig.MaskScope>,
    );
    expect(rig.canvasTool()).toBeNull();
    act(() => void fireEvent.click(sub.getByRole("button", { name: "Edit Line" })));
    expect(rig.canvasTool()).not.toBeNull();
    expect(rig.canvasTool()?.zoomable).toBe(true);
    expect(slot.container.querySelector("[data-gd-part]")).toBeNull();
    expect(renderTool(rig).container.querySelectorAll("[data-gd-part]")).toHaveLength(3);

    act(() => store().getState().edit(false));
    expect(rig.canvasTool()).toBeNull();
  });

  it("lets the canvas tool go when the mask's sub-panel goes", () => {
    const rig = setup(true);
    render(<GraduatedLine />);
    const sub = render(
      <rig.MaskScope maskId="m1">
        <GraduatedPanel />
      </rig.MaskScope>,
    );
    act(() => void fireEvent.click(sub.getByRole("button", { name: "Edit Line" })));
    expect(rig.canvasTool()).not.toBeNull();
    act(() => sub.unmount());
    expect(rig.canvasTool()).toBeNull();
  });

  it("takes the mask's line off on the canvas tool's Escape", () => {
    const rig = setup(true);
    render(<GraduatedLine />);
    const sub = render(
      <rig.MaskScope maskId="m1">
        <GraduatedPanel />
      </rig.MaskScope>,
    );
    act(() => void fireEvent.click(sub.getByRole("button", { name: "Edit Line" })));
    act(() => rig.canvasTool()?.onEscape?.());
    expect(store().getState().editing).toBe(false);
  });

  it("takes the mask's line off when another tool takes the canvas", () => {
    const rig = setup(true);
    render(<GraduatedLine />);
    const sub = render(
      <rig.MaskScope maskId="m1">
        <GraduatedPanel />
      </rig.MaskScope>,
    );
    act(() => void fireEvent.click(sub.getByRole("button", { name: "Edit Line" })));
    act(() => rig.otherTakesCanvas());
    expect(store().getState().editing).toBe(false);
    expect(sub.getByRole("button").textContent).toBe("Edit Line");
  });

  it("leaves the canvas tool alone for the photo's line, which the slot draws", () => {
    const rig = setup();
    const slot = render(<GraduatedLine />);
    act(() => store().getState().panelShown(true));
    act(() => store().getState().edit(true));
    expect(rig.canvasTool()).toBeNull();
    expect(slot.container.querySelectorAll("[data-gd-part]")).toHaveLength(3);
  });

  it("sits in the mask card without padding of its own, as core's mask sub-panels do", () => {
    const rig = setup();
    const sub = render(
      <rig.MaskScope maskId="m1">
        <GraduatedPanel />
      </rig.MaskScope>,
    );
    expect((sub.container.firstElementChild as HTMLElement).style.padding).toBe("");
  });

  it("puts the mask's line on the photo when the mask's filter is switched on from its card", () => {
    const rig = setup(true);
    let scope: ParamScope | null = null;
    function Capture() {
      scope = rig.api.develop.useParamScope();
      return null;
    }
    render(
      <rig.MaskScope maskId="m1">
        <Capture />
      </rig.MaskScope>,
    );
    act(() => rig.panels[0].switch?.onFlip?.(true, scope!));
    expect(store().getState().editing).toBe(true);
    expect(store().getState().scope?.maskId).toBe("m1");
  });

  it("draws no switch of its own in a mask's sub-panel: core's sits in the card's header", () => {
    const rig = setup();
    const sub = render(
      <rig.MaskScope maskId="m1">
        <GraduatedPanel />
      </rig.MaskScope>,
    );
    expect(sub.queryByRole("switch")).toBeNull();
  });
});

/** Draws the canvas tool this extension holds, as core draws a held tool's overlay. */
function renderTool(rig: Rig) {
  const tool = rig.canvasTool();
  if (!tool) throw new Error("no canvas tool held");
  const Overlay = tool.overlay;
  return render(<Overlay rect={RECT} />);
}
