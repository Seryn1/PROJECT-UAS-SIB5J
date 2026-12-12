import {timingSafeEqual} from "node:crypto";

export type Role = "STUDENT" | "TUTOR" | "PARENT" | "ADMIN";
export type BookingStatus = "PENDING" | "ACCEPTED" | "REJECTED" | "CANCELLED" | "COMPLETED";
export const normalizeGuardianCode=(value:string)=>value.trim().toUpperCase().replace(/[\s-]/g,"");

export class User {
  constructor(public readonly id: string, public readonly name: string, public readonly email: string, public readonly role: Role, public readonly isActive: boolean) {}
  canLogin() { return this.isActive; }
}
export class Student extends User {
  constructor(id: string, name: string, email: string, active: boolean) { super(id, name, email, "STUDENT", active); }
}
export class Tutor extends User {
  constructor(id: string, name: string, email: string, active: boolean) { super(id, name, email, "TUTOR", active); }
}
export class Parent extends User {
  constructor(id: string, name: string, email: string, active: boolean) { super(id, name, email, "PARENT", active); }
}
export class Admin extends User {
  constructor(id: string, name: string, email: string, active: boolean) { super(id, name, email, "ADMIN", active); }
}
export class TutorProfile {
  constructor(public readonly userId: string, public bio: string, public pricePerSession: number, public durationMinutes: number, public isActive: boolean, public education="", public experienceYears=0, public city="", public area="", public whatsapp="", public teachingStyle="") {}
  setPrice(price: number) { if (!Number.isFinite(price) || price <= 0) throw new Error("Tarif harus lebih dari 0."); this.pricePerSession = price; }
}
export class Subject {
  constructor(public readonly id: string, public readonly name: string, public readonly isActive: boolean) {}
}
export class AvailabilitySlot {
  constructor(public readonly id: string, public readonly tutorId: string, public readonly subjectId: string, public readonly startsAt: Date, public readonly endsAt: Date, public readonly isActive: boolean, public readonly mode:"OFFLINE"|"ONLINE"="OFFLINE") {}
  assertBookable(now = new Date()) {
    if (!this.isActive || this.startsAt <= now || this.endsAt <= this.startsAt) throw new Error("Jadwal ini tidak tersedia atau waktunya tidak valid.");
  }
  overlaps(other: AvailabilitySlot) { return this.startsAt < other.endsAt && other.startsAt < this.endsAt; }
}
export class Booking {
  constructor(public readonly id: string, public readonly studentId: string, public readonly tutorId: string, public readonly subjectId: string, public readonly slotId: string, public readonly priceAtBooking: number, public status: BookingStatus) {}
  accept() { this.assertPending(); this.status = "ACCEPTED"; }
  reject() { this.assertPending(); this.status = "REJECTED"; }
  cancel() { this.assertPending(); this.status = "CANCELLED"; }
  complete(now: Date, endsAt: Date) {
    if (this.status !== "ACCEPTED") throw new Error("Hanya sesi diterima yang dapat diselesaikan.");
    if (endsAt > now) throw new Error("Sesi belum berakhir.");
    this.status = "COMPLETED";
  }
  private assertPending() { if (this.status !== "PENDING") throw new Error("Aksi hanya berlaku untuk permintaan yang menunggu."); }
}
export class GuardianLink {
  constructor(public readonly parentId: string, public readonly studentId: string) {}
  canView(studentId: string) { return this.studentId === studentId; }
}
export class GuardianApproval {
  constructor(public readonly bookingId: string, public status: "WAITING" | "APPROVED" | "DECLINED") {}
  approve() { if (this.status !== "WAITING") throw new Error("Persetujuan sudah diproses."); this.status = "APPROVED"; }
  decline() { if (this.status !== "WAITING") throw new Error("Persetujuan sudah diproses."); this.status = "DECLINED"; }
}
export class Review {
  constructor(public readonly bookingId:string,public readonly studentId:string,public readonly tutorId:string,public readonly subjectId:string,public readonly rating:number,public readonly comment:string=""){if(!Number.isInteger(rating)||rating<1||rating>5)throw new Error("Rating harus bilangan bulat 1–5.");if(comment.length>500)throw new Error("Komentar terlalu panjang.");}
}
export class SessionHandshake {
  constructor(public readonly mode:"OFFLINE"|"ONLINE",public readonly pin:string,public readonly endsAt:Date,public checkedInAt:string="",public checkedOutAt:string=""){}
  checkIn(providedPin:string,now=new Date()){
    if(this.checkedInAt)throw new Error("Sesi sudah check-in.");
    if(this.mode==="OFFLINE"){const valid=/^\d{4}$/.test(providedPin)&&/^\d{4}$/.test(this.pin)&&timingSafeEqual(Buffer.from(providedPin),Buffer.from(this.pin));if(!valid)throw new Error("PIN sesi tidak cocok.");}
    this.checkedInAt=now.toISOString();
  }
  checkOut(now=new Date()){
    if(!this.checkedInAt)throw new Error("Tutor harus check-in sebelum sesi selesai.");
    if(this.checkedOutAt)throw new Error("Sesi sudah check-out.");
    if(this.endsAt>now)throw new Error("Sesi belum mencapai waktu selesai yang dijadwalkan.");
    this.checkedOutAt=now.toISOString();
  }
}
