import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { checkState, fold, fromHex, leaves, normalizeHex, setChecked, toHex } from "@/house/controls/choice-model";
import { countryOptions, filterCountries } from "@/house/controls/country-model";
import { FluidSlider } from "@/house/controls/fluid-slider";
import { LikertScale } from "@/house/controls/likert-scale";
import { nextChoice } from "@/house/controls/listbox";
import { sliderScale } from "@/house/controls/slider-model";
import { ValueStepper } from "@/house/controls/value-stepper";

test("RGB round-trips through hue sectors, greys and both corners", () => {
  for (const hex of ["000000", "FFFFFF", "438A32", "FE0050", "005AF3", "808080", "FFFF00", "00FFFF"]) {
    expect(toHex(fromHex(hex)!)).toBe(`#${hex}`);
  }
  expect(normalizeHex("  #abcDEF ")).toBe("#ABCDEF");
  for (const invalid of ["", "fff", "#fffg00", "00000000", "url(foo)"]) expect(fromHex(invalid)).toBeUndefined();
});

test("palette navigation wraps around disabled finishes", () => {
  const palette = [{ label: "A" }, { label: "B", disabled: true }, { label: "C" }];
  expect(nextChoice(palette, 0, "ArrowRight", true)).toBe(2);
  expect(nextChoice(palette, 2, "ArrowRight", true)).toBe(0);
  expect(nextChoice([], 0, "ArrowLeft", true)).toBe(-1);
});

test("labels match accent and case variants, without merging distinct labels", () => {
  expect(fold(" Café ")).toBe(fold("CAFE"));
  expect(setChecked(["a"], ["b", "a"], true)).toEqual(["a", "b"]);
});

test("parent counts include leaves only, ignoring empty branches and outside picks", () => {
  const ids = leaves([{ label: "Root", id: "r", children: [
    { label: "Empty", id: "e", children: [] },
    { label: "A", id: "a" },
    { label: "Group", id: "g", children: [{ label: "B", id: "b" }] },
  ] }]);
  expect(ids).toEqual(["a", "b"]);
  expect(checkState(ids, ["a", "a", "other"])).toEqual({ count: 1, checked: "mixed" });
  expect(checkState(ids, ["a", "b"]).checked).toBe(true);
  expect(checkState([], []).checked).toBe(false);
});

test("a filtered move keeps hidden rows and preserves ordering", () => {
  const value = ["hidden", "selected", "last"];
  expect(setChecked(value, ["selected"], false)).toEqual(["hidden", "last"]);
  expect(setChecked(value, [], true)).toEqual(value);
});

test("country search uses product language, aliases, shared prefixes and stable recency", () => {
  const rows = countryOptions([
    { code: "gb", prefix: "+44" }, { code: "ES", prefix: "+34" }, { code: "US", prefix: "+1" },
    { code: "CA", prefix: "+1" }, { code: "?", prefix: "+2" }, { code: "DE", prefix: "+0" },
  ], "es");
  expect(rows).toHaveLength(4);
  expect(filterCountries(rows, "espana", [])[0].label).toBe("España");
  expect(filterCountries(rows, "UK", [])[0].code).toBe("GB");
  expect(filterCountries(rows, "+1", [])).toHaveLength(2);
  expect(filterCountries(rows, "44", [])[0].flag).toBe("🇬🇧");
  expect(filterCountries(rows, "", ["GB", "CA"])[0].code).toBe("GB");
  expect(filterCountries(rows, "zzz", [])).toHaveLength(0);
});

test("tuning snaps across zero and clamps outside the row", () => {
  const scale = sliderScale([0], -2, 2, .1);
  expect(scale.update(0, -.29)).toEqual([-.3]);
  expect(scale.update(0, 99)).toEqual([2]);
  expect(scale.update(0, 0)).toBeUndefined();
});

test("fixed and out-of-bounds values stay bounded in readouts and form data", () => {
  const slider = renderToStaticMarkup(<FluidSlider value={101} name="volume" label="Volume" onChange={() => {}} />);
  expect(slider).toContain('aria-valuenow="100"');
  expect(slider).toContain('name="volume"');
  const step = renderToStaticMarkup(<ValueStepper value={9} min={0} max={0} label="Seats" onChange={() => {}} />);
  expect(step.match(/disabled=""/g)).toHaveLength(2);
  expect(step).not.toContain("NaN");
});

test("survey has five choices per statement and hides empty questionnaires", () => {
  const draw = (statements: { id: string; label: string }[]) =>
    renderToStaticMarkup(<LikertScale label="Survey" statements={statements} onSubmit={() => {}} />);
  expect(draw([])).toBe("");
  expect(draw([{ id: "a", label: "One" }, { id: "b", label: "Two" }]).match(/role="radio"/g)).toHaveLength(10);
});
