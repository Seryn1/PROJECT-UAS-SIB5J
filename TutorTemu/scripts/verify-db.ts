import {db} from "../lib/db";
const violations=db.prepare("PRAGMA foreign_key_check").all();
const users=db.prepare("SELECT role,COUNT(*) count FROM users GROUP BY role ORDER BY role").all();
const bookings=db.prepare("SELECT b.status,b.guardian_status,sl.starts_at,sl.ends_at,sl.mode,b.checked_in_at FROM bookings b JOIN availability_slots sl ON sl.id=b.slot_id ORDER BY b.created_at DESC LIMIT 10").all();
if(violations.length)throw new Error("Foreign-key violations found: "+violations.length);
console.log(JSON.stringify({foreignKeys:"ok",users,bookings},null,2));
