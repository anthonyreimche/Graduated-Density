// The panel, in the order of the module it ports: Density, Hardness,
// Rotation, then the offset darktable sets only on the canvas, the tint's
// colour field and its Hue and Saturation, the module's presets, and the
// button that puts the line on the photo. Hue shows in degrees and Saturation
// in percent, as darktable shows them. The on/off is core's, in the panel's
// header (and in a mask card's), which shows none of this while it is off.
//
// It edits whatever useParamScope hands it: the photo's filter in the dock, a
// mask's in the Masking panel (and while a mask's shows, the line on the
// photo is that mask's). A drag writes live and commits on release, so one
// gesture is one undo step; a preset commits at once. Switching the filter on,
// turning it or moving it puts the line on the photo.

import { scopeTarget, type Target } from "./edit";
import { DEFAULT_PARAMS, PRESETS, RANGES, rgbToTint, snapTo, tintToRgb, type NumericKey, type Params } from "./model";
import { LABELS, MASK_STAGE_ID, STAGE_ID, qualified } from "./params";
import { React, api } from "./rt";
import type { ParamScope } from "./safelight";
import { store } from "./store";

const TIPS: Readonly<Record<NumericKey, string>> = {
  density: "How many stops (EV) the filter darkens its side of the line by; below zero it brightens the other side instead",
  hardness: "How quickly the filter fades in across the line, in percent: 0 spreads it over the whole frame, 100 over about a tenth of it",
  rotation: "Turns the filter's line, in degrees. Drag an end of the line on the photo to turn it there",
  offset: "Where the line crosses the frame, in percent: 50 runs through the centre. Drag the line on the photo to move it",
  hue: "The colour of the filter's tint, in degrees",
  saturation: "How strong the tint is, in percent: 0 is a neutral grey filter",
};

const TINT_TIP = "The colour of the filter's tint. Click for the picker, or the eyedropper to take the colour from the photo; Hue and Saturation below fine-tune it";

/** The eyedropper samples the photo with every filter off, the photo's and
 *  the masks', so the pick is the colour the filter receives. */
const PICK = { paramBag: { [qualified(STAGE_ID, "on")]: false, [qualified(MASK_STAGE_ID, "on")]: false } };

const SHOWS_LINE: ReadonlySet<keyof Params> = new Set(["rotation", "offset"]);

export function GraduatedPanel() {
  const { Slider } = api.components;
  const { Button, ColourField, Select, Stack } = api.ui;
  const t = api.i18n.useT();
  const scope = api.develop.useParamScope();
  const target: Target = scopeTarget(scope);
  const p = target.read();
  const maskId = scope.maskId;
  const ours = store()((s) => (s.scope?.maskId ?? null) === maskId);
  const lineShown = store()((s) => s.editing) && ours;

  // The line shows while a panel does; with the last one it goes.
  React.useEffect(() => {
    store().getState().panelShown(true);
    return () => store().getState().panelShown(false);
  }, []);

  // While a mask's sub-panel shows, the line on the photo is that mask's.
  React.useEffect(() => {
    if (maskId === null) return;
    store().getState().editScope(scope);
    return () => store().getState().leaveMask(maskId);
  }, [maskId]);

  const take = (showLine: boolean) => {
    if (!ours) store().getState().editScope(maskId === null ? null : scope);
    if (showLine) store().getState().edit(true);
  };

  const change = (key: NumericKey, v: number) => {
    const now = target.read();
    target.write({ ...now, [key]: Math.min(Math.max(v, RANGES[key].min), RANGES[key].max) }, [key]);
    take(SHOWS_LINE.has(key));
  };

  const changeTint = (v: { hue: number; saturation?: number }) => {
    const now = target.read();
    const hue = snapTo("hue", v.hue);
    const saturation = snapTo("saturation", v.saturation ?? now.saturation);
    target.write({ ...now, hue, saturation }, ["hue", "saturation"]);
    take(false);
  };

  const slider = (key: NumericKey, track?: string) => {
    const range = RANGES[key];
    return (
      <Slider
        key={key}
        label={t(LABELS[key])}
        title={t(TIPS[key])}
        value={snapTo(key, p[key])}
        min={range.min}
        max={range.max}
        step={range.step}
        defaultValue={DEFAULT_PARAMS[key]}
        trackBackground={track}
        onChange={(v) => change(key, v)}
        onCommit={() => target.commit(LABELS[key].toLowerCase())}
      />
    );
  };

  // A mask's copy sits in the mask card, which insets its body already.
  return (
    <Stack gap={6} style={maskId === null ? { padding: 12 } : undefined}>
      <Stack gap={2}>
        {slider("density")}
        {slider("hardness")}
        {slider("rotation")}
        {slider("offset")}
      </Stack>
      <Stack gap={2}>
        <ColourField
          label={t("Tint")}
          title={t(TINT_TIP)}
          hue={p.hue}
          saturation={p.saturation}
          toRgb={(h, s) => tintToRgb(h, s)}
          fromRgb={(rgb) => ({ ...rgbToTint(rgb, target.read().hue), lightness: 50 })}
          pick={PICK}
          onChange={changeTint}
          onCommit={() => {
            const { hue, saturation } = target.read();
            target.commit("tint", `Hue ${hue}° · Saturation ${saturation}`);
          }}
        />
        {slider("hue", api.ui.gradients.hue())}
        {slider("saturation", api.ui.gradients.saturation(p.hue, { neutral: [0.2, 0.2, 0.2] }))}
      </Stack>
      <Select
        value=""
        placeholder={t("Presets")}
        ariaLabel={t("Graduated Density presets")}
        title={t("Neutral and tinted filters of one, two and three stops, soft or hard. The line stays where it is")}
        options={PRESETS.map((preset) => ({ value: preset.id, label: t(preset.label) }))}
        onChange={(id) => {
          const preset = PRESETS.find((candidate) => candidate.id === id);
          if (!preset) return;
          const now = target.read();
          target.write({ ...now, ...preset.params, rotation: now.rotation, offset: now.offset }, ["density", "hardness", "hue", "saturation"]);
          target.commit(preset.label, "Density, hardness and tint");
          take(false);
        }}
      />
      <Button
        size="sm"
        full
        active={lineShown}
        title={lineShown ? t("Take the line off the photo (Esc)") : t("Show the filter's line on the photo, to move and turn it")}
        onClick={() => {
          if (lineShown) return store().getState().edit(false);
          take(true);
        }}
      >
        {lineShown ? t("Done") : t("Edit Line")}
      </Button>
    </Stack>
  );
}

/** What switching a filter on from core's switch does besides: its line goes
 *  on the photo, the mask's when it was a mask card's switch. */
export function showLineOnFlip(on: boolean, scope: ParamScope): void {
  if (!on) return;
  store().getState().editScope(scope.maskId === null ? null : scope);
  store().getState().edit(true);
}

/** The panel header's reset: the photo's filter back to its defaults, off. */
export function resetGraduated(target: Target): void {
  target.write({ ...DEFAULT_PARAMS }, Object.keys(LABELS) as (keyof Params)[]);
  target.commit("reset", "All settings");
  store().getState().edit(false);
}
