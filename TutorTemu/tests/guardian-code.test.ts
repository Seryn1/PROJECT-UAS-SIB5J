import test from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {issueGuardianCode,redeemGuardianCode} from "../lib/guardian-codes";

function fixture(){const db=new DatabaseSync(":memory:");db.exec("CREATE TABLE guardian_codes(student_id TEXT PRIMARY KEY,code_hash TEXT UNIQUE,expires_at TEXT);CREATE TABLE guardian_links(parent_id TEXT,student_id TEXT UNIQUE,linked_at TEXT,PRIMARY KEY(parent_id,student_id))");return db;}
test("kode orang tua menerima salinan dengan huruf kecil/spasi/tanda hubung dan hanya sekali",()=>{
 const db=fixture(),now=new Date("2030-05-01T12:00:00.000Z");try{const code=issueGuardianCode(db,"student-1",now,"A1B2C3D4");assert.equal(code,"A1B2C3D4");assert.equal(redeemGuardianCode(db,"parent-1"," a1b2-c3d4 ",now),"student-1");assert.equal(db.prepare("SELECT count(*) n FROM guardian_links").get()?.n,1);assert.throws(()=>redeemGuardianCode(db,"parent-1",code,now),/INVALID_CODE/);}finally{db.close();}
});
test("kode kedaluwarsa dan siswa tertaut ditolak dengan alasan spesifik",()=>{
 const db=fixture(),issued=new Date("2030-05-01T12:00:00.000Z");try{const code=issueGuardianCode(db,"student-2",issued,"01020304");assert.throws(()=>redeemGuardianCode(db,"parent-2",code,new Date(issued.getTime()+86400001)),/EXPIRED_CODE/);db.prepare("INSERT INTO guardian_links VALUES('parent-1','student-2',?)").run(issued.toISOString());assert.throws(()=>issueGuardianCode(db,"student-2",issued,"AABBCCDD"),/ALREADY_LINKED/);}finally{db.close();}
});
