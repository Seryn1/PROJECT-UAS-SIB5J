import {createHash,randomBytes} from "node:crypto";
import type {DatabaseSync} from "node:sqlite";
import {normalizeGuardianCode} from "@/lib/domain";

const hashCode=(value:string)=>createHash("sha256").update(value).digest("hex");
export function issueGuardianCode(db:DatabaseSync,studentId:string,now=new Date(),rawCode=randomBytes(4).toString("hex").toUpperCase()){
 if(db.prepare("SELECT 1 FROM guardian_links WHERE student_id=?").get(studentId))throw new Error("ALREADY_LINKED");
 const code=normalizeGuardianCode(rawCode);if(!/^[A-F0-9]{8}$/.test(code))throw new Error("INVALID_CODE");
 const expires=new Date(now.getTime()+86400000).toISOString();
 db.prepare("INSERT INTO guardian_codes(student_id,code_hash,expires_at) VALUES(?,?,?) ON CONFLICT(student_id) DO UPDATE SET code_hash=excluded.code_hash,expires_at=excluded.expires_at").run(studentId,hashCode(code),expires);
 return code;
}
export function redeemGuardianCode(db:DatabaseSync,parentId:string,rawCode:string,now=new Date()){
 const code=normalizeGuardianCode(rawCode);if(!/^[A-F0-9]{8}$/.test(code))throw new Error("INVALID_CODE");
 const record=db.prepare("SELECT student_id,expires_at FROM guardian_codes WHERE code_hash=?").get(hashCode(code)) as {student_id:string;expires_at:string}|undefined;
 if(!record)throw new Error("INVALID_CODE");if(record.expires_at<=now.toISOString())throw new Error("EXPIRED_CODE");
 db.exec("BEGIN IMMEDIATE");
 try{db.prepare("INSERT INTO guardian_links(parent_id,student_id,linked_at) VALUES(?,?,?)").run(parentId,record.student_id,now.toISOString());const deleted=db.prepare("DELETE FROM guardian_codes WHERE student_id=? AND code_hash=?").run(record.student_id,hashCode(code));if(!deleted.changes)throw new Error("CODE_ALREADY_USED");db.exec("COMMIT");return record.student_id;}
 catch(error){db.exec("ROLLBACK");if(error instanceof Error&&error.message.includes("UNIQUE"))throw new Error("ALREADY_LINKED");throw error;}
}
