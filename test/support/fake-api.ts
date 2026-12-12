// A stand-in Safelight API for unit tests, over real React and zustand. It has
// only what this extension uses: reading any other member throws, naming it,
// so a test shows what to add here when the extension starts using more.
//
// The develop store is a real zustand store holding the photo's param bag,
// with setDynParams and commitEdit, so the panel and the overlay re-render
// when it changes. Core's Slider is a stub that keeps the props it was last
// drawn with, so a test can drive a drag and its release. The canvas mapping
// is a plain rectangle (no crop or rotation): source UV (u, v) sits at
// (x + u·w, y + v·h).

import * as React from "react";
import { create } from "zustand";
import type {
  ButtonProps,
  CanvasTool,
  ColourFieldProps,
  CursorContribution,
  DevelopOverlayState,
  HandleDotProps,
  HandleLineProps,
  HandleShapeProps,
  Mask,
  PanelContribution,
  ParamScope,
  ProcessingStageContribution,
  SafelightAPI,
  SelectProps,
  SliderProps,
  TrackGradients,
  SlotContribution,
  StackProps,
  ToggleProps,
} from "../../src/safelight";
import { EXT_ID } from "../../src/params";

/** Core's track gradients (src/ui/track-gradients.ts), as the host draws them. */
const byte = (v: number) => Math.round(Math.min(Math.max(v, 0), 1) * 255);
const cssRgb = (c: readonly number[]) => `rgb(${c.map(byte).join(", ")})`;
const hslToRgb = (hue: number, saturation: number, lightness: number): [number, number, number] => {
  const s = saturation / 100;
  const l = lightness / 100;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + hue / 30) % 12;
    return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [f(0), f(8), f(4)];
};
const sample = (colour: (t: number) => number[], stops: number) =>
  `linear-gradient(to right, ${Array.from({ length: stops }, (_, i) => cssRgb(colour(i / (stops - 1)))).join(", ")})`;
export const gradients: Pick<TrackGradients, "hue" | "saturation"> = {
  hue: ({ saturation = 100, lightness = 50, from = 0, to = 360, stops = 13 } = {}) =>
    sample((t) => hslToRgb(from + (to - from) * t, saturation, lightness), stops),
  saturation: (hue, { lightness = 50, neutral, stops = 11 } = {}) => {
    if (!neutral) return sample((t) => hslToRgb(hue, t * 100, lightness), stops);
    const full = hslToRgb(hue, 100, lightness);
    return sample((t) => [0, 1, 2].map((k) => neutral[k] + (full[k] - neutral[k]) * t), stops);
  },
};

export interface FakeDevelop {
  photoId: string | null;
  paramBag: Record<string, unknown>;
  params: { masks: Mask[] };
  setDynParams(patch: Record<string, unknown>): void;
  setParam(key: "masks", value: Mask[]): void;
  commitEdit(label: string, options?: { detail?: string }): Promise<void>;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Rig {
  api: SafelightAPI;
  panels: PanelContribution[];
  stages: ProcessingStageContribution[];
  slots: SlotContribution[];
  cursors: CursorContribution[];
  unregistered: string[];
  /** The photo's param bag, without defaults. */
  params(): Readonly<Record<string, unknown>>;
  /** Undo steps, in order. */
  commits: string[];
  /** The detail each commit gave, in order; undefined for none. */
  details: (string | undefined)[];
  sliders(root: ParentNode): SliderProps[];
  /** The props each ColourField in `root` was last drawn with. */
  colourFields(root: ParentNode): ColourFieldProps[];
  /** Replaces the bag from outside, as an undo or a preset would. */
  replace(bag: Record<string, unknown>): void;
  /** The photo's masks, and a way to replace them from outside. */
  masks(): readonly Mask[];
  setMasks(masks: Mask[]): void;
  /** The photo's own scope, as core hands it to a switch's onFlip. */
  photoScope: ParamScope;
  /** Binds its children's useParamScope to mask `maskId`, as the Masking
   *  panel's sub-panels are bound. */
  MaskScope(props: { maskId: string; children?: React.ReactNode }): React.ReactElement;
  /** Presses Escape as core's key hook does: the newest taker of
   *  api.ui.onEscape gets it. Whether anyone took it. */
  escape(): boolean;
  /** Lays out the canvas with the image at `rect` (null: not yet); `visible`
   *  is the part of the view the image shows in, when zoomed in (default: all of it). */
  setImageRect(rect: Rect | null, imageAspect?: number, visible?: Rect): void;
  /** The Interface-scale zoom framePoint takes out of a pointer. */
  setFrameZoom(zoom: number): void;
  /** Whether this extension holds core's pick-drag tool, as its ColourField's
   *  eyedropper does while it is armed. */
  setPickDragHeld(held: boolean): void;
  /** The canvas tool this extension holds, if it holds one. */
  canvasTool(): CanvasTool | null;
  /** Another extension takes the canvas tool, as Masking's armed tool does. */
  otherTakesCanvas(): void;
  /** Every key the extension asked api.i18n for, in any language. */
  asked: Set<string>;
}

/** Fills `{name}` placeholders the way core does; plural forms aren't needed here. */
const fill = (text: string, values?: Readonly<Record<string, string | number>>): string =>
  text.replace(/\{(\w+)\}/g, (token, name: string) => (values?.[name] === undefined ? token : String(values[name])));

export function fakeApi(
  initial: Record<string, unknown> = {},
  { language = "en", messages = {} as Record<string, string> } = {},
): Rig {
  const asked = new Set<string>();
  const t = (key: string, values?: Readonly<Record<string, string | number>>): string => {
    asked.add(key);
    return fill(messages[key] ?? key, values);
  };
  const panels: PanelContribution[] = [];
  const stages: ProcessingStageContribution[] = [];
  const slots: SlotContribution[] = [];
  const cursors: CursorContribution[] = [];
  const unregistered: string[] = [];
  const commits: string[] = [];
  const details: (string | undefined)[] = [];
  const sliderProps = new Map<number, SliderProps>();
  const colourProps = new Map<number, ColourFieldProps>();
  let nextSlider = 0;
  let nextColour = 0;
  let frameZoom = 1;

  const develop = create<FakeDevelop>()((set) => ({
    photoId: "photo-1",
    paramBag: { ...initial },
    params: { masks: [] },
    setDynParams: (patch) => set((s) => ({ paramBag: { ...s.paramBag, ...patch } })),
    setParam: (_key, masks) => set((s) => ({ params: { ...s.params, masks } })),
    commitEdit: async (label, options) => void (commits.push(label), details.push(options?.detail)),
  }));

  // Core's scope: the photo's bag outside a mask sub-panel, the mask's inside.
  const MaskContext = React.createContext<string | null>(null);
  function useParamScope(): ParamScope {
    const maskId = React.useContext(MaskContext);
    develop((s) => (maskId === null ? s.paramBag : s.params.masks));
    return scopeOf(maskId);
  }
  function scopeOf(maskId: string | null): ParamScope {
    const bagOf = (): Record<string, unknown> =>
      maskId === null
        ? develop.getState().paramBag
        : (develop.getState().params.masks.find((m) => m.id === maskId)?.bag ?? {});
    return {
      maskId,
      getParam: (k) => bagOf()[k],
      getParams: bagOf,
      setParams: (patch) => {
        if (maskId === null) {
          develop.getState().setDynParams(patch);
          return;
        }
        const masks = develop.getState().params.masks.map((m) => {
          if (m.id !== maskId) return m;
          const bag = { ...m.bag };
          for (const [k, v] of Object.entries(patch)) {
            if (v === undefined) delete bag[k];
            else bag[k] = v;
          }
          return { ...m, bag };
        });
        develop.getState().setParam("masks", masks);
      },
      commit: (label, options) => void (commits.push(label), details.push(options?.detail)),
    };
  }
  function MaskScope({ maskId, children }: { maskId: string; children?: React.ReactNode }) {
    return React.createElement(MaskContext.Provider, { value: maskId }, children);
  }

  const layout = create<{ rect: Rect | null; visible: Rect | null; aspect: number; nonce: number }>()(() => ({
    rect: null,
    visible: null,
    aspect: 1.5,
    nonce: 0,
  }));

  const pickDrag = create<{ held: boolean }>()(() => ({ held: false }));

  // Core's canvas tool: one holder at a time, the last to set it; null lets
  // go only of this extension's own.
  const canvas = create<{ owner: "self" | "other" | null; tool: CanvasTool | null }>()(() => ({ owner: null, tool: null }));

  function useDevelopOverlay(): DevelopOverlayState {
    const { rect, visible, aspect, nonce } = layout();
    if (!rect) {
      return {
        rect: null,
        imageRect: null,
        nonce,
        toScreen: null,
        toImage: null,
        radiusToScreen: null,
        radiusToImage: null,
        region: null,
        imageAspect: aspect,
        zoomScale: 1,
      };
    }
    return {
      rect: visible ?? rect,
      imageRect: rect,
      nonce,
      toScreen: (u, v) => ({ x: rect.x + u * rect.w, y: rect.y + v * rect.h }),
      toImage: (x, y) => ({ x: (x - rect.x) / rect.w, y: (y - rect.y) / rect.h }),
      radiusToScreen: (r) => r * rect.h,
      radiusToImage: (px) => px / rect.h,
      region: { x: 0, y: 0, width: 1, height: 1 },
      imageAspect: aspect,
      zoomScale: 1,
    };
  }

  function Slider(props: SliderProps) {
    const id = React.useRef(nextSlider++).current;
    sliderProps.set(id, props);
    return React.createElement("div", { "data-slider": id }, `${props.label} ${props.value}`);
  }

  // Core's ColourField is a stand-in that keeps the props it was last drawn
  // with, so a test can call onChange and onCommit and read pick.
  function ColourField(props: ColourFieldProps) {
    const id = React.useRef(nextColour++).current;
    colourProps.set(id, props);
    return React.createElement("div", { "data-colour-field": id, title: props.title }, `${props.label} ${props.hue} ${props.saturation}`);
  }

  const escapeTakers: (() => void)[] = [];
  const e = React.createElement;

  // Core's handles, drawn as plain marks that keep what they were given, with
  // core's default cursor. While a pick-drag tool is held a grab gives way, as
  // core's does: it takes no pointer, so its events never reach it.
  const useGrab = (kind: string, { hot, selected, cursor, title, ...rest }: Omit<HandleDotProps, "at">, area: string) => {
    const picking = pickDrag((s) => s.held);
    const grabs = rest.onPointerDown !== undefined && !picking;
    const data = Object.fromEntries(Object.entries(rest).filter(([k]) => k.startsWith("data-")));
    return {
      props: {
        "data-handle": kind,
        "data-hot": String(hot === true),
        "data-selected": String(selected === true),
        "data-cursor": cursor ?? "crop-move",
        "pointer-events": grabs ? area : "none",
        ...(grabs ? rest : data),
      },
      title: title ? e("title", null, title) : null,
    };
  };
  const HandleDot = ({ at, ...props }: HandleDotProps) => {
    const g = useGrab("dot", props, "all");
    return e("circle", { cx: at.x, cy: at.y, ...g.props }, g.title);
  };
  const HandleLine = ({ from, to, ...props }: HandleLineProps) => {
    const g = useGrab("line", props, "stroke");
    return e("line", { x1: from.x, y1: from.y, x2: to.x, y2: to.y, ...g.props }, g.title);
  };
  const HandleShape = ({ points, closed, filled, dashed, ...props }: HandleShapeProps) => {
    const g = useGrab("shape", props, filled ? "all" : "stroke");
    const d = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x} ${p.y}`).join(" ") + (closed ? " Z" : "");
    return e("path", { d, "data-filled": String(filled === true), "data-dashed": String(dashed === true), ...g.props }, g.title);
  };
  const tokens = new Proxy({}, { get: (_t, k) => `var(--${String(k)})` });
  const ui = {
    gradients,
    Select: (props: SelectProps) =>
      e(
        "select",
        {
          "aria-label": props.ariaLabel,
          title: props.title,
          value: props.value,
          onChange: (ev: React.ChangeEvent<HTMLSelectElement>) => props.onChange(ev.target.value),
        },
        e("option", { value: "" }, props.placeholder ?? ""),
        ...(props.options ?? []).map((o) => e("option", { key: o.value, value: o.value }, o.label)),
      ),
    ColourField,
    Stack: ({ children, style }: StackProps) => e("div", { style }, children),
    Toggle: (props: ToggleProps) =>
      e(
        "label",
        { title: props.title },
        props.label,
        e("input", { type: "checkbox", checked: props.checked, onChange: (ev: React.ChangeEvent<HTMLInputElement>) => props.onChange(ev.target.checked) }),
      ),
    Button: ({ active, variant: _variant, size: _size, full: _full, ...rest }: ButtonProps) =>
      e("button", { type: "button", "aria-pressed": active === true, ...rest }),
    onEscape: (handler: () => void) => {
      escapeTakers.push(handler);
      return () => {
        const i = escapeTakers.lastIndexOf(handler);
        if (i >= 0) escapeTakers.splice(i, 1);
      };
    },
    tokens,
  };

  const members = {
    version: 1,
    extensionId: EXT_ID,
    react: React,
    i18n: {
      t,
      useT: () => t,
      language: () => language,
      useLanguage: () => language,
      onChange: () => () => {},
    },
    registerPanel: (c: PanelContribution) => void panels.push(c),
    registerProcessingStage: (c: ProcessingStageContribution) => void stages.push(c),
    unregisterProcessingStage: (id: string) => void unregistered.push(id),
    registerSlot: (c: SlotContribution) => void slots.push(c),
    registerCursor: (c: CursorContribution) => void cursors.push(c),
    components: { Slider },
    cursors: { resolve: (token: string) => token },
    develop: {
      useDevelopOverlay,
      useParamScope,
      usePickDragHeld: () => pickDrag((s) => s.held),
      HandleDot,
      HandleLine,
      HandleShape,
      setCanvasTool: (tool: CanvasTool | null) => {
        if (tool) canvas.setState({ owner: "self", tool });
        else if (canvas.getState().owner === "self") canvas.setState({ owner: null, tool: null });
      },
      useCanvasToolHeld: () => canvas((s) => s.owner === "self"),
      framePoint: (el: Element, clientX: number, clientY: number) => {
        const r = el.getBoundingClientRect();
        return { x: (clientX - r.left) / frameZoom, y: (clientY - r.top) / frameZoom };
      },
    },
    ui,
    stores: { create, useDevelopStore: develop },
  };

  return {
    // The fake implements only what the extension reads; the strict proxy
    // throws, naming the member, on anything else.
    api: strict(members, "api") as unknown as SafelightAPI,
    panels,
    stages,
    slots,
    cursors,
    unregistered,
    params: () => develop.getState().paramBag,
    commits,
    details,
    replace: (bag) => develop.setState({ paramBag: { ...bag } }),
    masks: () => develop.getState().params.masks,
    setMasks: (masks) => develop.setState({ params: { masks } }),
    MaskScope,
    photoScope: scopeOf(null),
    escape: () => {
      const top = escapeTakers.at(-1);
      top?.();
      return top !== undefined;
    },
    setFrameZoom: (zoom) => {
      frameZoom = zoom;
    },
    setPickDragHeld: (held) => pickDrag.setState({ held }),
    canvasTool: () => (canvas.getState().owner === "self" ? canvas.getState().tool : null),
    otherTakesCanvas: () => canvas.setState({ owner: "other", tool: null }),
    asked,
    setImageRect: (rect, aspect = 1.5, visible) =>
      layout.setState((s) => ({ rect, aspect, visible: visible ?? null, nonce: s.nonce + 1 })),
    sliders: (root) =>
      [...root.querySelectorAll("[data-slider]")].map((el) => {
        const props = sliderProps.get(Number(el.getAttribute("data-slider")));
        if (!props) throw new Error("a slider without props");
        return props;
      }),
    colourFields: (root) =>
      [...root.querySelectorAll("[data-colour-field]")].map((el) => {
        const props = colourProps.get(Number(el.getAttribute("data-colour-field")));
        if (!props) throw new Error("a colour field without props");
        return props;
      }),
  };
}

/** Wraps a plain object so reading a member it lacks throws, naming the member. */
function strict<T extends object>(target: T, path: string): T {
  return new Proxy(target, {
    get(obj, key, receiver) {
      if (typeof key === "symbol" || key === "then" || key === "toJSON") return Reflect.get(obj, key, receiver);
      if (!(key in obj)) throw new Error(`The fake API has no ${path}.${key}. Add it to test/support/fake-api.ts.`);
      const value: unknown = Reflect.get(obj, key, receiver);
      const isPlainObject = typeof value === "object" && value !== null && Object.getPrototypeOf(value) === Object.prototype;
      return isPlainObject && key !== "react" && key !== "tokens" ? strict(value, `${path}.${key}`) : value;
    },
  });
}
