// Load the map module (MapLibre and its CSS) once, in its own chunk.
// In:  nothing. Out: the module. Calling it early, on hover, prefetches it.

type CaseMapModule = typeof import("./map.ts");

let pending: Promise<CaseMapModule> | null = null;

/**
 * Loads the case map module, at most once (a failed load can be retried).
 *
 * @returns The module, with `createCaseMap`.
 */
export function loadCaseMap(): Promise<CaseMapModule> {
  pending ??= import("./map.ts").catch((error: unknown) => {
    pending = null;
    throw error;
  });
  return pending;
}
