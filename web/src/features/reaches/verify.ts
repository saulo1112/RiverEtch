// Check a sealed record in the browser: recompute its hash, walk its ledger, match its model card.
// Step 5 of 5 (CHECK). The same checks as `climate-pipeline reach verify`, with no server.
//
// In:  the record, its river's ledger.jsonl and its model card, all as plain text.
// Out: a Verification: hash matches? record in the ledger? chain unbroken? card unchanged?
//
// "Change one number" edits the record in memory before hashing, so the reader can watch the seal
// break, and match again when they type the sealed value back.
// Turbidity records (v2) and water-temperature records (v1) are sealed the same way.
import { canonical, NumberText, parseJson, sha256Hex, type JsonValue } from "./canonical.ts";

/** What a check found. */
export interface Verification {
  /** The hash the record states. */
  readonly stated: string;
  /** The hash recomputed from its content. */
  readonly computed: string;
  /** The content still matches the seal. */
  readonly sealed: boolean;
  /** The ledger names this record's stated hash. */
  readonly inLedger: boolean;
  /** Every ledger line names the hash of the line before it. */
  readonly chainIntact: boolean;
  /** Ledger lines. */
  readonly ledgerLines: number;
  /** The model card's hash matches the one the record names (null without a card). */
  readonly cardMatches: boolean | null;
  /** The value that was changed (null when nothing was, or the new value equals the sealed one). */
  readonly altered: {
    readonly path: string;
    readonly kind: Editable["kind"];
    readonly from: string;
    readonly to: string;
  } | null;
  /** The canonical text that was hashed. */
  readonly canonical: string;
  /** Each ledger line: the record it names, its own hash and the hash it names before it. */
  readonly ledger: readonly LedgerLink[];
  /** The index of the line naming this record (-1: none). */
  readonly position: number;
}

/** One line of the ledger, as the chain view draws it. */
export interface LedgerLink {
  readonly sceneId: string;
  readonly date: string;
  readonly recordSha256: string;
  readonly lineSha256: string;
  readonly previousLineSha256: string | null;
}

type JsonObject = Record<string, JsonValue>;

function isObject(value: JsonValue | undefined): value is JsonObject {
  return (
    value !== null &&
    value !== undefined &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    !(value instanceof NumberText)
  );
}

// The record's first estimate: `estimates[0]` in an observation record, `estimate` in a
// water-temperature record.
function firstEstimate(record: JsonObject): { value: JsonObject; path: string } | undefined {
  const estimates = record.estimates;
  if (Array.isArray(estimates)) {
    const first = estimates[0];
    return isObject(first) ? { value: first, path: "estimates[0]" } : undefined;
  }
  const single = record.estimate;
  return isObject(single) ? { value: single, path: "estimate" } : undefined;
}

/** The record's field a reader may change before a check. */
export interface Editable {
  /** Where it sits in the record. */
  readonly path: string;
  /** A number (the estimate's value, or the downstream NDTI) or a turbidity class. */
  readonly kind: "number" | "class";
  /** Its sealed value, as the record writes it. */
  readonly sealed: string;
}

// One window's class in an along-river record (turbidity or water temperature).
function windowClass(
  record: JsonObject,
  windowId: string,
): (Editable & { holder: JsonObject; key: string }) | null {
  const windows = record.windows;
  if (!Array.isArray(windows)) {
    return null;
  }
  const at = windows.findIndex((w) => isObject(w) && w.id === windowId);
  const holder = windows[at];
  if (!isObject(holder)) {
    return null;
  }
  for (const key of ["fnuClass", "temperatureClass"]) {
    const cls = holder[key];
    if (typeof cls === "string") {
      return { holder, key, path: `windows[${String(at)}].${key}`, kind: "class", sealed: cls };
    }
  }
  return null;
}

// The field to change: in an along-river record, the given window's class; else the estimate's
// value; else its class (a reach with no gauge); else the downstream NDTI (a pass with neither:
// the model abstained).
function editableIn(
  record: JsonObject,
  windowId?: string,
): (Editable & { holder: JsonObject; key: string }) | null {
  if (windowId !== undefined) {
    return windowClass(record, windowId);
  }
  const first = firstEstimate(record);
  if (first !== undefined) {
    const value = first.value.value;
    if (value instanceof NumberText) {
      const path = `${first.path}.value`;
      return { holder: first.value, key: "value", path, kind: "number", sealed: value.text };
    }
    const cls = first.value.fnuClass;
    if (typeof cls === "string") {
      const path = `${first.path}.fnuClass`;
      return { holder: first.value, key: "fnuClass", path, kind: "class", sealed: cls };
    }
  }
  const indices = record.indices;
  const ndti = isObject(indices) ? indices.ndti : undefined;
  const downstream = isObject(ndti) ? ndti.downstream : undefined;
  if (isObject(ndti) && downstream instanceof NumberText) {
    const path = "indices.ndti.downstream";
    return { holder: ndti, key: "downstream", path, kind: "number", sealed: downstream.text };
  }
  return null;
}

/**
 * The field of a record a reader may change before a check: the estimate it makes (its value, or
 * its class on a reach with no gauge), else the downstream NDTI; in an along-river record, one
 * window's class.
 *
 * @param recordText - The record file.
 * @param windowId - In an along-river record, the window whose class is the field.
 * @returns The field and its sealed value (null: the record has none of them).
 */
export function editable(recordText: string, windowId?: string): Editable | null {
  const record = parseJson(recordText);
  const found = isObject(record) ? editableIn(record, windowId) : null;
  return found === null ? null : { path: found.path, kind: found.kind, sealed: found.sealed };
}

/**
 * Whether a reader's text is a number a record can hold.
 *
 * @param text - What the reader typed.
 * @returns It is a finite decimal number.
 */
export function isNumberText(text: string): boolean {
  return /^-?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(text.trim()) && Number.isFinite(Number(text));
}

// Sets the field to the reader's value. The sealed value, however it is typed (23.40 for 23.4),
// changes nothing: a verifier reads both as the same number.
function change(record: JsonObject, to: string, windowId?: string): Verification["altered"] {
  const field = editableIn(record, windowId);
  if (field === null) {
    return null;
  }
  const { holder, key, path, kind, sealed } = field;
  if (kind === "class") {
    if (to === sealed) {
      return null;
    }
    holder[key] = to;
    return { path, kind, from: sealed, to };
  }
  if (!isNumberText(to)) {
    throw new Error(`not a number: ${to}`);
  }
  if (Number(to) === Number(sealed)) {
    return null;
  }
  const next = String(Number(to));
  holder[key] = new NumberText(next);
  return { path, kind, from: sealed, to: next };
}

/**
 * Verifies a record against its ledger and its card.
 *
 * @param recordText - The record file.
 * @param ledgerText - The reach's whole ledger (`ledger.jsonl`).
 * @param cardText - The model card the record's first estimate names (null: not checked).
 * @param alter - The value to give the record's editable field first (see `editable`), in memory:
 *   a number, or a class label.
 * @param windowId - In an along-river record, the window whose class `alter` changes.
 * @returns What matched.
 */
export async function verifyRecord(
  recordText: string,
  ledgerText: string,
  cardText: string | null,
  alter?: string,
  windowId?: string,
): Promise<Verification> {
  const record = parseJson(recordText);
  if (!isObject(record)) {
    throw new Error("the record is not a JSON object");
  }
  // 1. The seal. The hash was made without its own field, so that field is removed before
  //    hashing again.
  const stated = typeof record.recordSha256 === "string" ? record.recordSha256 : "";
  const content: JsonObject = { ...record };
  delete content.recordSha256;
  const altered = alter === undefined ? null : change(content, alter, windowId);
  const text = canonical(content);
  const computed = await sha256Hex(text);

  const lines = ledgerText.split("\n").filter((line) => line.trim() !== "");
  let chainIntact = true;
  let previous: string | null = null;
  let position = -1;
  const links: LedgerLink[] = [];
  // 2. The ledger. Walk it from the first line: each line must name the hash of the one before
  //    it, so editing or deleting any old line breaks every line after it.
  for (const line of lines) {
    const entry = JSON.parse(line) as {
      previousLineSha256: string | null;
      recordSha256: string;
      sceneId: string;
      date: string;
    };
    chainIntact &&= entry.previousLineSha256 === previous;
    if (entry.recordSha256 === stated) {
      position = links.length;
    }
    previous = await sha256Hex(line);
    links.push({
      sceneId: entry.sceneId,
      date: entry.date,
      recordSha256: entry.recordSha256,
      lineSha256: previous,
      previousLineSha256: entry.previousLineSha256,
    });
  }
  const inLedger = position >= 0;

  // 3. The model card. The record names the hash of the card that made its estimate.
  let cardMatches: boolean | null = null;
  const named = firstEstimate(record)?.value.modelCardSha256 ?? record.modelCardSha256;
  if (cardText !== null && typeof named === "string") {
    // Python escapes accents when it hashes a card, but not a record: hence `true` here.
    cardMatches = (await sha256Hex(canonical(parseJson(cardText), true))) === named;
  }
  return {
    stated,
    computed,
    sealed: computed === stated,
    inLedger,
    chainIntact,
    ledgerLines: lines.length,
    cardMatches,
    altered,
    canonical: text,
    ledger: links,
    position,
  };
}
