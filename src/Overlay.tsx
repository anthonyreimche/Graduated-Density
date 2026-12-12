// The filter's line on the photo, in the develop-canvas-overlay slot, while a
// Graduated Density panel shows, the filter is on and the line is being
// edited (store.ts). It is drawn where darktable draws it, in core's handles:
// the line, a dot at each end, and a small triangle at each end on the clear
// side. Dragging an end turns the line about the other end; dragging the line
// moves it without turning it. A drag writes the filter live and commits once on release.
// Only the line and its ends take the pointer, so the rest of the canvas pans
// and zooms as always, and Ctrl/Cmd/Space make them click-through (core's
// passthrough).
//
// A mask's line is drawn on a canvas tool of its own instead (LINE_TOOL):
// Masking holds the canvas tool while a mask is selected or its tool is armed,
// and that layer lies over this slot and takes every press there. Holding it
// lets Masking's armed tool go, as any other tool taking the canvas does, and
// Masking taking it back takes the line off. On the tool, a plain drag off
// the line doesn't pan; Ctrl/Cmd/Space still do, as on Masking's own.
//
// The line lives in source UV, through the canvas's own mapping, so it stays
// on the same part of the photo through zoom, pan, crop and straighten. Where
// darktable's ends fall outside the visible part of the photo, the line is
// drawn across what is visible instead.

import type { PointerEvent } from "react";
import { editing, type Target } from "./edit";
import { gradFromPoints, offsetThrough, pointsFromGrad, type Point } from "./line";
import { clampTo, hundredth, toDarktable, type Params } from "./model";
import { React, api } from "./rt";
import { clipLine, endMark, within } from "./screen";
import type { CanvasTool, OverlayRect } from "./safelight";
import { store } from "./store";

type Part = "a" | "b" | "line";

interface Drag {
  part: Part;
  pointerId: number;
  /** The pointer at the press, in source UV. */
  start: Point;
  /** The line's ends at the press, in source UV. */
  a: Point;
  b: Point;
  /** Where the drag's writes go: the scope being edited at the press. */
  target: Target;
  /** The line's ends as the last move left them, in source UV. */
  last: { a: Point; b: Point } | null;
}

const MARK = 9;

/** The filter's rotation and offset for a drag that has reached `at`
 *  (source UV), and the line's ends to draw meanwhile. */
function dragged(d: Drag, at: Point, p: Params): { patch: Pick<Params, "rotation" | "offset">; a: Point; b: Point } {
  if (d.part === "line") {
    const shift = { x: at.x - d.start.x, y: at.y - d.start.y };
    const a = { x: d.a.x + shift.x, y: d.a.y + shift.y };
    const b = { x: d.b.x + shift.x, y: d.b.y + shift.y };
    return { patch: { rotation: p.rotation, offset: hundredth(clampTo("offset", offsetThrough(-p.rotation, a))) }, a, b };
  }
  const a = d.part === "a" ? at : d.a;
  const b = d.part === "b" ? at : d.b;
  const grad = gradFromPoints(a, b);
  const rotation = grad.rotation === 0 ? 0 : -grad.rotation;
  return {
    patch: { rotation: hundredth(clampTo("rotation", rotation)), offset: hundredth(clampTo("offset", grad.offset)) },
    a,
    b,
  };
}

/** The line's ends on screen: darktable's where both are in view, else the
 *  visible stretch of the line; null where none of it is in view. */
function screenEnds(a: Point, b: Point, rect: OverlayRect, toScreen: (u: number, v: number) => Point): [Point, Point] | null {
  const sa = toScreen(a.x, a.y);
  const sb = toScreen(b.x, b.y);
  if (within(sa, rect) && within(sb, rect)) return [sa, sb];
  return clipLine(sa, sb, rect);
}

/** The ends a drag left the line with, while they still describe the filter
 *  (to the hundredth the drag wrote). */
interface Kept {
  stage: string;
  a: Point;
  b: Point;
}

const describes = (k: Kept, stage: string, p: Params): boolean => {
  if (k.stage !== stage) return false;
  const g = gradFromPoints(k.a, k.b);
  const turn = Math.abs(((g.rotation + p.rotation + 540) % 360) - 180);
  return turn <= 0.005 + 1e-9 && Math.abs(g.offset - p.offset) <= 0.005 + 1e-9;
};

function LineOnTool() {
  return <GraduatedLine onTool />;
}

/** The canvas tool a mask's line is drawn on while it is on the photo. */
export const LINE_TOOL: CanvasTool = {
  overlay: LineOnTool,
  zoomable: true,
  onEscape: () => store().getState().edit(false),
};

/** The line, in the develop-canvas-overlay slot, or with `onTool` on
 *  LINE_TOOL's layer; the slot's takes and lets go of the tool. */
export function GraduatedLine({ onTool = false }: { onTool?: boolean }) {
  const overlay = api.develop.useDevelopOverlay();
  const t = api.i18n.useT();
  api.stores.useDevelopStore((s) => s.paramBag);
  api.stores.useDevelopStore((s) => s.params.masks);
  const scope = store()((s) => s.scope);
  const photoId = api.stores.useDevelopStore((s) => s.photoId);
  const panels = store()((s) => s.panels);
  const editingLine = store()((s) => s.editing);
  const holds = api.develop.useCanvasToolHeld();
  const took = React.useRef(false);
  const root = React.useRef<HTMLDivElement | null>(null);
  const drag = React.useRef<Drag | null>(null);
  const kept = React.useRef<Kept | null>(null);
  const [live, setLive] = React.useState<{ a: Point; b: Point } | null>(null);
  const [hover, setHover] = React.useState<Part | null>(null);

  const target = editing();
  const p = target.read();
  const shown = editingLine && panels > 0 && p.on;
  const wantsTool = shown && !!photoId && scope !== null;
  const { rect, toScreen, toImage } = overlay;

  // darktable keeps the ends where a drag left them; they are dropped once
  // the filter moves some other way.
  const still = kept.current && describes(kept.current, target.stage, p) ? kept.current : null;
  const [ua, ub] = live ? [live.a, live.b] : still ? [still.a, still.b] : pointsFromGrad(toDarktable(p).rotation, p.offset);
  const here = onTool || !holds;
  const ends = here && shown && photoId && rect && toScreen && toImage ? screenEnds(ua, ub, rect, toScreen) : null;

  /** Ends the drag in progress, if any: one undo step for what it wrote. */
  const finish = () => {
    const d = drag.current;
    if (!d) return;
    drag.current = null;
    if (d.last) kept.current = { stage: d.target.stage, a: d.last.a, b: d.last.b };
    setLive(null);
    if (d.last) {
      const { rotation, offset } = d.target.read();
      d.target.commit(d.part === "line" ? "move line" : "turn line", `Rotation ${rotation} · Offset ${offset}`);
    }
  };

  React.useEffect(() => {
    drag.current = null;
    kept.current = null;
    setLive(null);
  }, [photoId]);

  // A drag whose line goes (Escape, the panel closing, the line dragged out
  // of view, the overlay unmounting) never sees its release: end it here.
  const drawn = ends !== null;
  React.useEffect(() => {
    if (!drawn) finish();
  }, [drawn]);
  React.useEffect(() => () => finish(), []);

  // Escape is held only while the line is on the photo, so it reaches
  // whatever is under this the rest of the time.
  // On the tool, core hands Escape to LINE_TOOL.onEscape.
  React.useEffect(() => (shown && !onTool ? api.ui.onEscape(() => store().getState().edit(false)) : undefined), [shown]);

  React.useEffect(() => {
    if (onTool) return;
    if (!wantsTool) {
      if (took.current) api.develop.setCanvasTool(null);
      took.current = false;
    } else if (!took.current) {
      took.current = true;
      api.develop.setCanvasTool(LINE_TOOL);
    } else if (!holds) {
      took.current = false;
      store().getState().edit(false);
    }
  }, [wantsTool, holds]);
  React.useEffect(
    () => () => {
      if (took.current) api.develop.setCanvasTool(null);
    },
    [],
  );

  if (!ends || !toImage) return null;
  const [sa, sb] = ends;

  const pointerUv = (e: PointerEvent<Element>): Point | null => {
    if (!root.current) return null;
    const at = api.develop.framePoint(root.current, e.clientX, e.clientY);
    return toImage(at.x, at.y);
  };

  const onDown = (part: Part) => (e: PointerEvent<SVGElement>) => {
    if (e.button !== 0) return;
    const at = pointerUv(e);
    if (!at) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    // The ends as drawn, in source UV, so a press doesn't move the line.
    drag.current = { part, pointerId: e.pointerId, start: at, a: toImage(sa.x, sa.y), b: toImage(sb.x, sb.y), target, last: null };
  };

  const onMove = (e: PointerEvent<SVGElement>) => {
    const d = drag.current;
    if (!d || d.pointerId !== e.pointerId || e.buttons === 0) return;
    const at = pointerUv(e);
    if (!at || (!d.last && at.x === d.start.x && at.y === d.start.y)) return;
    const now = d.target.read();
    const next = dragged(d, at, now);
    d.last = { a: next.a, b: next.b };
    setLive(d.last);
    d.target.write({ ...now, ...next.patch, on: true }, ["rotation", "offset", "on"]);
  };

  const onUp = (e: PointerEvent<SVGElement>) => {
    const d = drag.current;
    if (!d || d.pointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    finish();
  };

  const dragging = drag.current?.part ?? null;
  const hot = (part: Part) => (dragging ? dragging === part : hover === part);
  const handlers = (part: Part) => ({
    onPointerDown: onDown(part),
    onPointerMove: onMove,
    onPointerUp: onUp,
    onPointerCancel: onUp,
    onLostPointerCapture: onUp,
    onPointerEnter: () => setHover(part),
    onPointerLeave: () => setHover((h) => (h === part ? null : h)),
  });
  const { HandleDot, HandleLine, HandleShape } = api.develop;

  return (
    <div ref={root} style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <HandleLine
          data-gd-part="line"
          from={sa}
          to={sb}
          hot={hot("line")}
          title={t("Drag to move the filter's line")}
          {...handlers("line")}
        />
        {(["a", "b"] as const).map((part) => {
          const sign = part === "a" ? 1 : -1;
          return (
            <HandleShape
              key={`mark-${part}`}
              data-gd-mark={part}
              points={endMark(part === "a" ? sa : sb, sa, sb, sign, MARK)}
              closed
              filled
              hot={hot(part)}
            />
          );
        })}
        {(["a", "b"] as const).map((part) => (
          <HandleDot
            key={part}
            data-gd-part={part}
            at={part === "a" ? sa : sb}
            cursor="crop-rotate"
            hot={hot(part)}
            title={t("Drag to turn the filter's line about its other end")}
            {...handlers(part)}
          />
        ))}
      </svg>
    </div>
  );
}
