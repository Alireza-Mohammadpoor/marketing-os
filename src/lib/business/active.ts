export type BusinessOption = { id: string; name: string };
/** A cookie is only a preference: it counts only if it matches a business the user can see. */
export function resolveActive(list: BusinessOption[], saved?: string): BusinessOption | null {
  return list.find((b) => b.id === saved) ?? list[0] ?? null;
}
