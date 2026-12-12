import "server-only";
import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { Admin, Parent, Student, Tutor, User, type Role } from "@/lib/domain";
const scrypt = promisify(scryptCb);
const cookieName = "tutortemu_session";
export const newId = () => crypto.randomUUID();
export const digest = (s: string) => createHash("sha256").update(s).digest("hex");
export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const key = await scrypt(password, salt, 64) as Buffer;
  return salt + ":" + key.toString("hex");
}
export async function verifyPassword(password: string, value: string) {
  const [salt, hex] = value.split(":");
  if (!salt || !hex) return false;
  const expected = Buffer.from(hex, "hex");
  const actual = await scrypt(password, salt, expected.length) as Buffer;
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
type Row = { id: string; name: string; email: string; role: Role; is_active: number };
function asUser(row: Row): User {
  if (row.role === "STUDENT") return new Student(row.id,row.name,row.email,!!row.is_active);
  if (row.role === "TUTOR") return new Tutor(row.id,row.name,row.email,!!row.is_active);
  if (row.role === "ADMIN") return new Admin(row.id,row.name,row.email,!!row.is_active);
  return new Parent(row.id,row.name,row.email,!!row.is_active);
}
export async function startSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now()+7*86400000).toISOString();
  db.prepare("INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)").run(digest(token),userId,expires);
  (await cookies()).set(cookieName,token,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",expires:new Date(expires)});
}
export async function endSession() {
  const jar=await cookies(); const value=jar.get(cookieName)?.value;
  if(value) db.prepare("DELETE FROM sessions WHERE token_hash=?").run(digest(value));
  jar.delete(cookieName);
}
export async function getCurrentUser(): Promise<User|null> {
  const value=(await cookies()).get(cookieName)?.value; if(!value) return null;
  const row=db.prepare("SELECT u.id,u.name,u.email,u.role,u.is_active FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?").get(digest(value),new Date().toISOString()) as Row|undefined;
  return row&&row.is_active?asUser(row):null;
}
export async function requireUser(role?:Role) {
  const user=await getCurrentUser(); if(!user) throw new Error("AUTH_REQUIRED");
  if(role&&user.role!==role) throw new Error("FORBIDDEN"); return user;
}
