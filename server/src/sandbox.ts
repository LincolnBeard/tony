/* =====================================================================
   DEMO SANDBOX — a private, throwaway database per request
   ---------------------------------------------------------------------
   The hosted demo is public and has no accounts, so a shared database
   would show one visitor's edits to everyone. In sandbox mode each
   request gets a new in-memory SQLite database: schema, demo seed, then
   the visitor's own changes replayed from the log their browser sends
   (client/src/demoLog.ts). Nothing outlives the request.

   On by default on Vercel; DEMO_SANDBOX=1 / 0 forces it on or off.
   ===================================================================== */

import type { SQLInputValue, StatementSync } from "node:sqlite";
import type { drizzle as drizzleLibsql } from "drizzle-orm/libsql";
import * as schema from "./schema.js";
import { MIGRATIONS } from "./migrations-data.js";

type Db = ReturnType<typeof drizzleLibsql<typeof schema>>;

export const SANDBOX_HEADER = "x-demo-sandbox";
export const MAX_REPLAY = 200;

export function sandboxEnabled(): boolean {
  const flag = process.env.DEMO_SANDBOX;
  return flag != null && flag !== "" ? flag === "1" : Boolean(process.env.VERCEL);
}

export async function openSandboxDb(): Promise<{ db: Db; close: () => void }> {
  // Loaded here, not at module init: only sandbox mode needs Node 22.13+.
  const { DatabaseSync } = await import("node:sqlite");
  const { drizzle } = await import("drizzle-orm/sqlite-proxy");
  const sqlite = new DatabaseSync(":memory:");
  for (const m of MIGRATIONS) sqlite.exec(m.sql.replaceAll("--> statement-breakpoint", ""));

  const statements = new Map<string, StatementSync>();
  const db = drizzle(async (sql, params, method) => {
    let stmt = statements.get(sql);
    if (!stmt) { stmt = sqlite.prepare(sql); statements.set(sql, stmt); }
    const args = params as SQLInputValue[];
    if (method === "run") { stmt.run(...args); return { rows: [] }; }
    // The proxy driver wants positional rows. No query here joins tables,
    // so column names are unique and object order is column order.
    const rows = stmt.all(...args).map(r => Object.values(r as object));
    return { rows: method === "get" ? (rows[0] as unknown[]) : rows };
  }, { schema });
  // Both are drizzle's async SQLite database; only the driver differs.
  return { db: db as unknown as Db, close: () => sqlite.close() };
}
