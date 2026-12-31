import fs from "node:fs";
import path from "node:path";
import type { DatabaseState, ActivityLog, FeeInvoice, UserRole } from "@/lib/types";
import { createSeedDatabase } from "@/lib/seed-data";
import { makeId } from "@/lib/utils";

const DATA_DIR = path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "vidyahq-db.json");

let memoryCache: DatabaseState | null = null;

function ensureDir(): boolean {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    return true;
  } catch {
    return false;
  }
}

function persist(state: DatabaseState): void {
  memoryCache = state;
  if (!ensureDir()) return;
  try {
    const tmpPath = `${DB_FILE}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(state, null, 2), "utf8");
    fs.renameSync(tmpPath, DB_FILE);
  } catch {
    // Gracefully stay in memory on read-only serverless filesystems
  }
}

export function readDb(): DatabaseState {
  if (memoryCache) return memoryCache;
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, "utf8");
      const parsed = JSON.parse(raw) as DatabaseState;
      if (parsed && parsed.institute && Array.isArray(parsed.students)) {
        parsed.authTokens ??= [];
        memoryCache = parsed;
        return memoryCache;
      }
    }
  } catch {
    // Corrupt/unreadable file: re-seed cleanly
  }
  const seeded = createSeedDatabase();
  persist(seeded);
  return seeded;
}

export function mutateDb<T>(updater: (db: DatabaseState) => T): T {
  const db = readDb();
  const result = updater(db);
  persist(db);
  return result;
}

export function logActivity(
  db: DatabaseState,
  payload: {
    actorName: string;
    actorRole: UserRole;
    category: ActivityLog["category"];
    title: string;
    description: string;
  }
): void {
  db.activities.unshift({
    id: makeId("act"),
    instituteId: db.institute.id,
    actorName: payload.actorName,
    actorRole: payload.actorRole,
    category: payload.category,
    title: payload.title,
    description: payload.description,
    createdAt: new Date().toISOString(),
  });
  if (db.activities.length > 80) {
    db.activities.length = 80;
  }
}

export function recomputeInvoiceStatus(inv: FeeInvoice): FeeInvoice["status"] {
  const net = Math.max(0, inv.amount - inv.discount);
  if (inv.status === "refunded" && inv.paidAmount <= 0) return "refunded";
  if (inv.paidAmount >= net) return "paid";
  if (inv.paidAmount > 0) return "partial";
  const today = new Date().toISOString().slice(0, 10);
  if (inv.dueDate < today) return "overdue";
  return "pending";
}

export function resetDemoDatabase(): DatabaseState {
  const fresh = createSeedDatabase();
  persist(fresh);
  return fresh;
}
