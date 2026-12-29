/* A visitor's own changes on the hosted demo.

   The hosted server keeps no visitor data: every request runs on a fresh
   copy of the demo seed. The changes a visitor makes are kept here, in
   their browser, and sent along with each request to be replayed. A server
   that does persist (a local clone) omits the header below, so nothing is
   recorded and its own database stays the record. */

const KEY = "vault-demo-log";
const HEADER = "x-demo-sandbox";
const MAX_ENTRIES = 200;

type Entry = { action: string; args: unknown };

// Actions that change data. Re-check, sweep and photo scan are left out:
// they are stubbed in the demo and change nothing worth keeping.
const WRITES = new Set([
  "addWatchItem", "updateWatchlistItem", "removeWatchItem", "markCardDisposition",
  "updateRawCardStatus", "graduateRawCard", "updateScoutConfig", "dismissSuggestion",
  "passDeal", "passListing", "updateFindingStatus", "markFindingEnded",
  "createExitDraft", "updateExitDraft", "deleteExitDraft", "updateCardCost",
]);

function load(): Entry[] {
  try {
    const v: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(v) ? (v as Entry[]) : [];
  } catch { return []; }
}

let log = load();
const listeners = new Set<() => void>();

function save(next: Entry[]) {
  log = next;
  try { window.localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode: kept for this page only */ }
  listeners.forEach(fn => fn());
}

// Undo needs the log, so a server that keeps its own database offers none.
let sandboxed = false;
export const canUndo = () => sandboxed;
/** Drops the latest matching write, so replay no longer includes it. */
export function forgetWrite(action: string, args: unknown): void {
  const i = log.map(e => e.action === action && JSON.stringify(e.args) === JSON.stringify(args)).lastIndexOf(true);
  if (i >= 0) save(log.filter((_, at) => at !== i));
}

export const demoLogSize = () => log.length;
export const clearDemoLog = () => save([]);
export function subscribeDemoLog(fn: () => void): () => void {
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { log = load(); fn(); } };
  listeners.add(fn);
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(fn); window.removeEventListener("storage", onStorage); };
}

/** fetch for the action client: attaches the log, then records new writes. */
export async function demoFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  if (typeof init?.body !== "string") return fetch(input, init);
  const body = JSON.parse(init.body) as { action: string; args: unknown };
  const response = await fetch(input, log.length > 0 ? { ...init, body: JSON.stringify({ ...body, log }) } : init);
  sandboxed = response.headers.get(HEADER) === "1";
  if (response.ok && sandboxed && WRITES.has(body.action)) {
    const result = (await response.clone().json()) as { data?: { ok?: boolean } };
    if (result.data?.ok !== false) save([...log, { action: body.action, args: body.args }].slice(-MAX_ENTRIES));
  }
  return response;
}
