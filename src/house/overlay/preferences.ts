import { storageKey } from "@/lib/storage";

export interface DisplayChoice { label: string; value: string }
export interface ViewOrder { sort: string; group: string; descending: boolean; nested: boolean }
export interface DisplayPreferences {
  view: string;
  order: Record<string, ViewOrder>;
  compact: boolean;
  visible: string[];
}

export function parseDisplay(raw: unknown, views: readonly DisplayChoice[], fields: readonly DisplayChoice[]): DisplayPreferences {
  const value = raw as Partial<DisplayPreferences> | null;
  const known = (key?: string) => fields.some(field => field.value === key);
  const order = Object.fromEntries(views.map(({ value: id }) => {
    const entry = value?.order?.[id];
    return [id, {
      sort: known(entry?.sort) ? entry!.sort : fields[0]?.value ?? "",
      group: known(entry?.group) ? entry!.group : "",
      descending: entry?.descending === true,
      nested: entry?.nested === true,
    }];
  }));
  return {
    view: views.find(view => view.value === value?.view)?.value ?? views[0]?.value ?? "",
    order,
    compact: value?.compact === true,
    visible: fields.map(field => field.value).filter(key => !Array.isArray(value?.visible) || value.visible.includes(key)),
  };
}

function displayKey(name: string) { return storageKey(`display:${name}`); }

export function saveDisplay(name: string, preferences: DisplayPreferences) {
  localStorage.setItem(displayKey(name), JSON.stringify(preferences));
}

export function readDisplay(name: string, views: readonly DisplayChoice[], fields: readonly DisplayChoice[]) {
  try { return parseDisplay(JSON.parse(localStorage.getItem(displayKey(name)) ?? "null"), views, fields); }
  catch { return parseDisplay(null, views, fields); }
}
