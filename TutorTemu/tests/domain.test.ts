import test from "node:test";
import assert from "node:assert/strict";
import {Booking,AvailabilitySlot,GuardianApproval,GuardianLink,normalizeGuardianCode} from "../lib/domain";
test("booking hanya menerima transisi legal",()=>{const b=new Booking("b","s","t","x","z",100,"PENDING");b.accept();assert.equal(b.status,"ACCEPTED");assert.throws(()=>b.cancel(),/menunggu/);});
test("sesi hanya selesai setelah waktu berakhir",()=>{const b=new Booking("b","s","t","x","z",100,"ACCEPTED");assert.throws(()=>b.complete(new Date("2030-01-01"),new Date("2030-01-02")),/belum berakhir/);b.complete(new Date("2030-01-03"),new Date("2030-01-02"));assert.equal(b.status,"COMPLETED");});
test("slot memvalidasi masa depan dan bentrok",()=>{const now=new Date("2030-01-01"),a=new AvailabilitySlot("a","t","x",new Date("2030-01-02T10:00Z"),new Date("2030-01-02T11:00Z"),true),b=new AvailabilitySlot("b","t","x",new Date("2030-01-02T10:30Z"),new Date("2030-01-02T11:30Z"),true);a.assertBookable(now);assert.equal(a.overlaps(b),true);assert.throws(()=>a.assertBookable(new Date("2030-01-03")));});
test("guardian terbatas ke siswa tertaut dan sekali memutuskan",()=>{const l=new GuardianLink("p","s");assert.equal(l.canView("s"),true);assert.equal(l.canView("lain"),false);const a=new GuardianApproval("b","WAITING");a.approve();assert.throws(()=>a.decline(),/sudah diproses/);});
test("kode undangan dinormalisasi sebelum diverifikasi",()=>{assert.equal(normalizeGuardianCode(" a1b2-c3d4 "),"A1B2C3D4");});
