import { useCallback, useMemo } from "react";
import { useLocation, useSearchParams } from "react-router-dom";

/** How one value is written in the address and read back. `parse` answers `undefined` for what it cannot read. */
export interface UrlField<V> {
  param: string;
  parse: (raw: string) => V | undefined;
  format: (value: V) => string;
}

export type UrlSchema<T> = { [K in keyof T]: UrlField<T[K]> };

/** A word from a closed set. */
export function urlChoice<V extends string>(param: string, values: readonly V[]): UrlField<V> {
  return { param, parse: (raw) => (values.includes(raw as V) ? (raw as V) : undefined), format: (value) => value };
}

/** Any text. */
export function urlText(param: string): UrlField<string> {
  return { param, parse: (raw) => raw, format: (value) => value };
}

/** Text that may be absent. */
export function urlOptional(param: string): UrlField<string | null> {
  return { param, parse: (raw) => raw || null, format: (value) => value ?? "" };
}

/** A list, comma-separated. */
export function urlList(param: string): UrlField<string[]> {
  return { param, parse: (raw) => (raw ? raw.split(",").filter(Boolean) : []), format: (value) => value.join(",") };
}

/** On or off: `1` or `0`. */
export function urlFlag(param: string): UrlField<boolean> {
  return { param, parse: (raw) => raw === "1", format: (value) => (value ? "1" : "0") };
}

/** Lists by key: `team:north|south;kind:repair`. */
export function urlLists(param: string): UrlField<Record<string, string[]>> {
  return {
    param,
    parse: (raw) =>
      Object.fromEntries(
        raw
          .split(";")
          .map((part) => part.split(":"))
          .filter(([key, values]) => key && values)
          .map(([key, values]) => [key, values.split("|").filter(Boolean)]),
      ),
    format: (value) =>
      Object.entries(value)
        .filter(([, values]) => values.length)
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
        .map(([key, values]) => `${key}:${values.join("|")}`)
        .join(";"),
  };
}

/** The state an address describes: each value it can read, the default for the rest. */
export function readUrlState<T extends object>(schema: UrlSchema<T>, defaults: T, params: URLSearchParams): T {
  const next = { ...defaults };
  for (const name of Object.keys(schema) as (keyof T)[]) {
    const field = schema[name];
    const raw = params.get(field.param);
    if (raw === null) continue;
    // An address is typed, pasted and edited by hand: a value that does not read keeps the default, never breaks the screen.
    let value: T[keyof T] | undefined;
    try {
      value = field.parse(raw);
    } catch {
      value = undefined;
    }
    if (value !== undefined) next[name] = value;
  }
  return next;
}

/** The address for a state: a value equal to its default is left out, parameters the schema does not name are kept, `extra` sets or (with `null`) deletes others. */
export function writeUrlState<T extends object>(schema: UrlSchema<T>, defaults: T, value: T, into: URLSearchParams, extra?: Record<string, string | null>): URLSearchParams {
  const next = new URLSearchParams(into);
  for (const name of Object.keys(schema) as (keyof T)[]) {
    const field = schema[name];
    const written = field.format(value[name]);
    if (written === field.format(defaults[name])) next.delete(field.param);
    else next.set(field.param, written);
  }
  for (const [param, written] of Object.entries(extra ?? {})) {
    if (written === null) next.delete(param);
    else next.set(param, written);
  }
  return next;
}

/**
 * A typed state object kept in the address, so a screen can be linked,
 * reloaded and come back to as it was left. Each key has its parameter and
 * how it is written (`urlChoice`, `urlList`, `urlFlag`…); a value equal to its
 * default is left out, so a link says only what differs. Parameters the schema
 * does not name are kept as they are.
 *
 *   const { state, setState } = useUrlState({ chart: urlChoice("chart", ["line", "bars"]) }, { chart: "line" });
 *
 * A change replaces the entry in the history: Back leaves the screen, it does
 * not step through every click.
 */
export function useUrlState<T extends object>(schema: UrlSchema<T>, defaults: T) {
  const [params, setParams] = useSearchParams();
  const { state: historyState } = useLocation();
  const key = params.toString();

  const state = useMemo(() => readUrlState(schema, defaults, new URLSearchParams(key)), [key, schema, defaults]);

  const setState = useCallback(
    (update: T | ((previous: T) => T), extra?: Record<string, string | null>) => {
      // Changing a section is still the same record. Retain its way back through reload and stepping.
      setParams((current) => writeUrlState(schema, defaults, typeof update === "function" ? update(state) : update, current, extra), { replace: true, state: historyState });
    },
    [setParams, schema, defaults, state, historyState],
  );

  /** Whether two states write the same address: what "changed" means for a view. */
  const same = useCallback(
    (a: T, b: T) => (Object.keys(schema) as (keyof T)[]).every((name) => schema[name].format(a[name]) === schema[name].format(b[name])),
    [schema],
  );

  return { state, setState, same, params };
}
