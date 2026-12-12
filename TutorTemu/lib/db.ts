import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const dataDir = path.join(process.cwd(), "data");
mkdirSync(dataDir, { recursive: true });
const globalForDb = globalThis as typeof globalThis & { tutorTemuDb?: DatabaseSync };
export const db = globalForDb.tutorTemuDb ?? new DatabaseSync(path.join(dataDir, "tutortemu.sqlite"));
globalForDb.tutorTemuDb = db;
db.exec("PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;");

db.exec([
  "CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL COLLATE NOCASE UNIQUE, password_hash TEXT NOT NULL, role TEXT NOT NULL CHECK(role IN ('STUDENT','TUTOR','PARENT','ADMIN')), is_active INTEGER NOT NULL DEFAULT 1 CHECK(is_active IN (0,1)), created_at TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS tutor_profiles (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, bio TEXT NOT NULL DEFAULT '', price_per_session INTEGER NOT NULL DEFAULT 100000 CHECK(price_per_session > 0), duration_minutes INTEGER NOT NULL DEFAULT 60 CHECK(duration_minutes > 0), is_active INTEGER NOT NULL DEFAULT 1 CHECK(is_active IN (0,1)), education TEXT NOT NULL DEFAULT '', experience_years INTEGER NOT NULL DEFAULT 0 CHECK(experience_years >= 0), teaching_style TEXT NOT NULL DEFAULT '', city TEXT NOT NULL DEFAULT '', area TEXT NOT NULL DEFAULT '', whatsapp TEXT NOT NULL DEFAULT '')",
  "CREATE TABLE IF NOT EXISTS student_profiles (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, city TEXT NOT NULL DEFAULT '', area TEXT NOT NULL DEFAULT '', address TEXT NOT NULL DEFAULT '')",
  "CREATE TABLE IF NOT EXISTS subjects (id TEXT PRIMARY KEY, name TEXT NOT NULL UNIQUE COLLATE NOCASE, is_active INTEGER NOT NULL DEFAULT 1 CHECK(is_active IN (0,1)))",
  "CREATE TABLE IF NOT EXISTS tutor_subjects (tutor_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, subject_id TEXT NOT NULL REFERENCES subjects(id), PRIMARY KEY(tutor_id, subject_id))",
  "CREATE TABLE IF NOT EXISTS guardian_links (parent_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, student_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE, linked_at TEXT NOT NULL, PRIMARY KEY(parent_id, student_id))",
  "CREATE TABLE IF NOT EXISTS guardian_codes (student_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, code_hash TEXT NOT NULL UNIQUE, expires_at TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS availability_slots (id TEXT PRIMARY KEY, tutor_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, subject_id TEXT NOT NULL REFERENCES subjects(id), starts_at TEXT NOT NULL, ends_at TEXT NOT NULL, mode TEXT NOT NULL DEFAULT 'OFFLINE' CHECK(mode IN ('OFFLINE','ONLINE')), is_active INTEGER NOT NULL DEFAULT 1 CHECK(is_active IN (0,1)), CHECK(ends_at > starts_at))",
  "CREATE TABLE IF NOT EXISTS bookings (id TEXT PRIMARY KEY, student_id TEXT NOT NULL REFERENCES users(id), tutor_id TEXT NOT NULL REFERENCES users(id), subject_id TEXT NOT NULL REFERENCES subjects(id), slot_id TEXT NOT NULL REFERENCES availability_slots(id), price_at_booking INTEGER NOT NULL CHECK(price_at_booking > 0), note TEXT NOT NULL DEFAULT '', status TEXT NOT NULL CHECK(status IN ('PENDING','ACCEPTED','REJECTED','CANCELLED','COMPLETED')), guardian_status TEXT NOT NULL CHECK(guardian_status IN ('WAITING','APPROVED','DECLINED','NOT_REQUIRED')), created_at TEXT NOT NULL, updated_at TEXT NOT NULL)",
  "CREATE UNIQUE INDEX IF NOT EXISTS one_active_booking_per_slot ON bookings(slot_id) WHERE status IN ('PENDING','ACCEPTED')",
  "CREATE INDEX IF NOT EXISTS bookings_student_idx ON bookings(student_id, created_at DESC)",
  "CREATE INDEX IF NOT EXISTS bookings_tutor_idx ON bookings(tutor_id, created_at DESC)"
].join(";\n"));

// Upgrade the original MVP users table without losing existing accounts or foreign-key data.
const usersSql = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='users'").get() as {sql:string}|undefined;
if (usersSql && !usersSql.sql.includes("'ADMIN'")) {
  db.exec("PRAGMA foreign_keys=OFF");
  try {
    db.exec("CREATE TABLE users_v2 (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL COLLATE NOCASE UNIQUE, password_hash TEXT NOT NULL, role TEXT NOT NULL CHECK(role IN ('STUDENT','TUTOR','PARENT','ADMIN')), is_active INTEGER NOT NULL DEFAULT 1 CHECK(is_active IN (0,1)), created_at TEXT NOT NULL)");
    db.exec("INSERT INTO users_v2(id,name,email,password_hash,role,is_active,created_at) SELECT id,name,email,password_hash,role,is_active,created_at FROM users");
    db.exec("DROP TABLE users");
    db.exec("ALTER TABLE users_v2 RENAME TO users");
  } finally { db.exec("PRAGMA foreign_keys=ON"); }
}

function ensureColumn(table:string, column:string, definition:string) {
  const columns=db.prepare("PRAGMA table_info("+table+")").all() as {name:string}[];
  if (!columns.some(item=>item.name===column)) db.exec("ALTER TABLE "+table+" ADD COLUMN "+column+" "+definition);
}
ensureColumn("tutor_profiles","education","TEXT NOT NULL DEFAULT ''");
ensureColumn("tutor_profiles","experience_years","INTEGER NOT NULL DEFAULT 0");
ensureColumn("tutor_profiles","experience_details","TEXT NOT NULL DEFAULT ''");
ensureColumn("tutor_profiles","skills","TEXT NOT NULL DEFAULT ''");
ensureColumn("tutor_profiles","achievements","TEXT NOT NULL DEFAULT ''");
ensureColumn("tutor_profiles","certifications","TEXT NOT NULL DEFAULT ''");
ensureColumn("tutor_profiles","teaching_style","TEXT NOT NULL DEFAULT ''");
ensureColumn("tutor_profiles","city","TEXT NOT NULL DEFAULT ''");
ensureColumn("tutor_profiles","area","TEXT NOT NULL DEFAULT ''");
ensureColumn("tutor_profiles","whatsapp","TEXT NOT NULL DEFAULT ''");
ensureColumn("availability_slots","mode","TEXT NOT NULL DEFAULT 'OFFLINE'");
ensureColumn("bookings","session_pin","TEXT NOT NULL DEFAULT ''");
ensureColumn("bookings","checked_in_at","TEXT NOT NULL DEFAULT ''");
ensureColumn("bookings","checked_out_at","TEXT NOT NULL DEFAULT ''");
ensureColumn("bookings","reschedule_requested","INTEGER NOT NULL DEFAULT 0");
db.exec("CREATE TABLE IF NOT EXISTS student_profiles (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, city TEXT NOT NULL DEFAULT '', area TEXT NOT NULL DEFAULT '', address TEXT NOT NULL DEFAULT '')");
db.exec("CREATE TABLE IF NOT EXISTS tutor_wishlist (student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, tutor_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, created_at TEXT NOT NULL, PRIMARY KEY(student_id,tutor_id))");
db.exec("CREATE TABLE IF NOT EXISTS reviews (id TEXT PRIMARY KEY, booking_id TEXT NOT NULL UNIQUE REFERENCES bookings(id) ON DELETE CASCADE, student_id TEXT NOT NULL REFERENCES users(id), tutor_id TEXT NOT NULL REFERENCES users(id), subject_id TEXT NOT NULL REFERENCES subjects(id), rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5), comment TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL)");
db.exec("CREATE TABLE IF NOT EXISTS notifications (id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE, message TEXT NOT NULL, created_at TEXT NOT NULL, read_at TEXT)");
db.exec("CREATE INDEX IF NOT EXISTS users_role_idx ON users(role,is_active)");

export function inTransaction<T>(run: () => T): T {
  db.exec("BEGIN IMMEDIATE");
  try { const result = run(); db.exec("COMMIT"); return result; }
  catch (error) { db.exec("ROLLBACK"); throw error; }
}
