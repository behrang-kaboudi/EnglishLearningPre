export type RequestContext = Record<string, unknown> | undefined;

export function applyMeta<T extends object>(
  existing: T | null,
  data: T,
  _ctx?: RequestContext,
): T {
  void existing;
  return data;
}
