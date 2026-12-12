"use server";
import { randomInt } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db, inTransaction } from "@/lib/db";
import { endSession, getCurrentUser, hashPassword, newId, requireUser, startSession, verifyPassword, digest } from "@/lib/auth";
import {issueGuardianCode,redeemGuardianCode} from "@/lib/guardian-codes";
import { Booking, SessionHandshake, type BookingStatus, type Role } from "@/lib/domain";

const text=(form:FormData,key:string)=>String(form.get(key)||"").trim();
const err=(path:string,message:string):never=>redirect(path+"?error="+encodeURIComponent(message));
const ok=(path:string,message:string):never=>redirect(path+"?success="+encodeURIComponent(message));
const rolePath=(role:Role)=>role==="STUDENT"?"/student":role==="TUTOR"?"/tutor":role==="PARENT"?"/parent":"/admin";

export async function registerAction(form:FormData) {
  const name=text(form,"name"),email=text(form,"email").toLowerCase(),password=String(form.get("password")||""),confirm=String(form.get("confirm")||""),role=text(form,"role") as Role;
  if(name.length<2||!/^\S+@\S+\.\S+$/.test(email)||password.length<8||password!==confirm||!["STUDENT","TUTOR","PARENT"].includes(role)) err("/register","Periksa nama, email, kata sandi minimal 8 karakter, konfirmasi, dan peran.");
  if(db.prepare("SELECT 1 FROM users WHERE email=?").get(email)) err("/register","Email sudah digunakan.");
  const id=newId(),hashed=await hashPassword(password),now=new Date().toISOString();
  try { inTransaction(()=>{db.prepare("INSERT INTO users(id,name,email,password_hash,role,created_at) VALUES(?,?,?,?,?,?)").run(id,name,email,hashed,role,now);if(role==="TUTOR")db.prepare("INSERT INTO tutor_profiles(user_id) VALUES(?)").run(id);if(role==="STUDENT")db.prepare("INSERT INTO student_profiles(user_id) VALUES(?)").run(id);}); }
  catch { err("/register","Email sudah digunakan atau data tidak valid."); }
  await startSession(id); redirect(rolePath(role));
}

export async function loginAction(form:FormData) {
  const email=text(form,"email").toLowerCase(),password=String(form.get("password")||""),expectedRole=text(form,"role").toUpperCase() as Role|"";
  const row=db.prepare("SELECT id,password_hash,role,is_active FROM users WHERE email=?").get(email) as {id:string;password_hash:string;role:Role;is_active:number}|undefined;
  const valid=row&&row.is_active&&await verifyPassword(password,row.password_hash);
  if(!valid||(expectedRole&&row!.role!==expectedRole)) err(expectedRole?"/login/"+expectedRole.toLowerCase():"/login","Email atau kata sandi salah.");
  await startSession(row!.id); redirect(rolePath(row!.role));
}
export async function logoutAction() { await endSession(); redirect("/"); }

export async function saveProfileAction(form:FormData) {
  let user; try { user=await requireUser("TUTOR"); } catch { redirect("/login"); }
  const bio=text(form,"bio").slice(0,1000),price=Number(text(form,"price")),duration=Number(text(form,"duration")),subjects=form.getAll("subjects").map(String);
  const education=text(form,"education").slice(0,200),experience=Number(text(form,"experience")),experienceDetails=text(form,"experienceDetails").slice(0,600),skills=text(form,"skills").slice(0,500),achievements=text(form,"achievements").slice(0,500),certifications=text(form,"certifications").slice(0,500),teachingStyle=text(form,"teachingStyle").slice(0,600),city=text(form,"city").slice(0,80),area=text(form,"area").slice(0,100),whatsapp=text(form,"whatsapp");
  const allSubjects=db.prepare("SELECT id FROM subjects WHERE is_active=1").all() as {id:string}[];
  if(!Number.isInteger(price)||price<=0||!Number.isInteger(duration)||duration<15||duration>240||!Number.isInteger(experience)||experience<0||experience>60||subjects.some(id=>!allSubjects.some(s=>s.id===id))||(whatsapp&&!/^\+?[0-9 ()-]{8,20}$/.test(whatsapp))) err("/tutor/profile","Periksa tarif, durasi 15–240 menit, pengalaman, nomor WhatsApp, dan pilihan mata pelajaran.");
  inTransaction(()=>{ db.prepare("UPDATE tutor_profiles SET bio=?,price_per_session=?,duration_minutes=?,is_active=1,education=?,experience_years=?,experience_details=?,skills=?,achievements=?,certifications=?,teaching_style=?,city=?,area=?,whatsapp=? WHERE user_id=?").run(bio,price,duration,education,experience,experienceDetails,skills,achievements,certifications,teachingStyle,city,area,whatsapp,user.id); db.prepare("DELETE FROM tutor_subjects WHERE tutor_id=?").run(user.id); const add=db.prepare("INSERT INTO tutor_subjects(tutor_id,subject_id) VALUES(?,?)"); for(const subject of subjects)add.run(user.id,subject); });
  revalidatePath("/"); revalidatePath("/tutor"); ok("/tutor/profile","Profil disimpan.");
}

export async function createSlotAction(form:FormData) {
  let user; try { user=await requireUser("TUTOR"); } catch { redirect("/login"); }
  const subjectId=text(form,"subject"),start=new Date(text(form,"startsAt")),end=new Date(text(form,"endsAt")),mode=text(form,"mode")=="ONLINE"?"ONLINE":"OFFLINE";
  if(!Number.isFinite(start.getTime())||!Number.isFinite(end.getTime())||start<=new Date()||end<=start) err("/tutor/schedule","Jadwal harus di masa depan dan waktu selesai setelah waktu mulai.");
  const teaches=db.prepare("SELECT 1 FROM tutor_subjects WHERE tutor_id=? AND subject_id=?").get(user.id,subjectId);
  if(!teaches) err("/tutor/schedule","Pilih mata pelajaran yang terdaftar di profil Anda.");
  const overlap=db.prepare("SELECT 1 FROM availability_slots WHERE tutor_id=? AND is_active=1 AND starts_at<? AND ends_at>?").get(user.id,end.toISOString(),start.toISOString());
  if(overlap) err("/tutor/schedule","Jadwal bertabrakan dengan slot aktif Anda.");
  db.prepare("INSERT INTO availability_slots(id,tutor_id,subject_id,starts_at,ends_at,mode) VALUES(?,?,?,?,?,?)").run(newId(),user.id,subjectId,start.toISOString(),end.toISOString(),mode);
  revalidatePath("/tutor/schedule"); revalidatePath("/"); ok("/tutor/schedule","Jadwal ditambahkan.");
}
export async function toggleSlotAction(form:FormData) {
  let user; try { user=await requireUser("TUTOR"); } catch { redirect("/login"); }
  const slotId=text(form,"slotId");
  const result=db.prepare("UPDATE availability_slots SET is_active=1-is_active WHERE id=? AND tutor_id=? AND NOT EXISTS(SELECT 1 FROM bookings b WHERE b.slot_id=availability_slots.id AND b.status IN ('PENDING','ACCEPTED'))").run(slotId,user.id);
  if(!result.changes) err("/tutor/schedule","Slot tidak ditemukan atau sedang memiliki booking aktif.");
  revalidatePath("/tutor/schedule"); revalidatePath("/"); redirect("/tutor/schedule");
}

export async function createBookingAction(form:FormData) {
  let student; try { student=await requireUser("STUDENT"); } catch { redirect("/login/student"); }
  const slotId=text(form,"slotId"),note=text(form,"note").slice(0,500);
  const slot=db.prepare("SELECT sl.*,u.id tutor_id,p.price_per_session,p.duration_minutes,p.is_active profile_active FROM availability_slots sl JOIN users u ON u.id=sl.tutor_id JOIN tutor_profiles p ON p.user_id=u.id WHERE sl.id=? AND u.is_active=1").get(slotId) as {id:string;tutor_id:string;subject_id:string;starts_at:string;ends_at:string;is_active:number;price_per_session:number;duration_minutes:number;profile_active:number}|undefined;
  if(!slot||slot.tutor_id===student.id||!slot.is_active||!slot.profile_active||new Date(slot.starts_at)<=new Date()) err("/","Jadwal sudah tidak tersedia. Pilih slot lain.");
  const selectedSlot=slot!;
  if(!db.prepare("SELECT 1 FROM tutor_subjects WHERE tutor_id=? AND subject_id=?").get(selectedSlot.tutor_id,selectedSlot.subject_id)) err("/","Mata pelajaran tidak cocok dengan tutor.");
  const parent=db.prepare("SELECT parent_id FROM guardian_links WHERE student_id=?").get(student.id) as {parent_id:string}|undefined;
  if(!parent)err("/","Tautkan akun orang tua terlebih dahulu dari dashboard siswa. Setiap permintaan sesi perlu persetujuan wali.");
  const guardianStatus="WAITING",now=new Date().toISOString(),bookingId=newId();
  try { inTransaction(()=>{ const taken=db.prepare("SELECT 1 FROM bookings WHERE slot_id=? AND status IN ('PENDING','ACCEPTED')").get(slotId); if(taken)throw new Error("Jadwal baru saja dipesan."); db.prepare("INSERT INTO bookings(id,student_id,tutor_id,subject_id,slot_id,price_at_booking,note,status,guardian_status,created_at,updated_at) VALUES(?,?,?,?,?,?,?,'PENDING',?,?,?)").run(bookingId,student.id,selectedSlot.tutor_id,selectedSlot.subject_id,slotId,selectedSlot.price_per_session,note,guardianStatus,now,now); if(parent)db.prepare("INSERT INTO notifications(id,user_id,booking_id,message,created_at) VALUES(?,?,?,?,?)").run(newId(),parent.parent_id,bookingId,student.name+" mengajukan sesi belajar yang menunggu persetujuan Anda.",now); }); }
  catch(error){err("/","Jadwal tidak tersedia: "+(error instanceof Error?error.message:"silakan pilih jadwal lain."));}
  revalidatePath("/"); revalidatePath("/student"); revalidatePath("/parent"); revalidatePath("/tutor");
  ok("/student",parent?"Permintaan dikirim untuk persetujuan orang tua.":"Permintaan sesi dikirim ke tutor.");
}
export async function cancelBookingAction(form:FormData) {
  let user; try { user=await requireUser("STUDENT"); } catch { redirect("/login"); }
  const id=text(form,"bookingId"); const result=db.prepare("UPDATE bookings SET status='CANCELLED',updated_at=? WHERE id=? AND student_id=? AND status='PENDING'").run(new Date().toISOString(),id,user.id);
  if(!result.changes) err("/student","Permintaan tidak dapat dibatalkan.");
  revalidatePath("/student"); revalidatePath("/parent"); revalidatePath("/tutor"); redirect("/student");
}
export async function tutorBookingAction(form:FormData) {
  let tutor;try{tutor=await requireUser("TUTOR");}catch{redirect("/login/tutor");}
  const id=text(form,"bookingId"),action=text(form,"action");
  const row=db.prepare("SELECT b.status,b.student_id,b.tutor_id,b.subject_id,b.slot_id,b.price_at_booking,sl.mode FROM bookings b JOIN availability_slots sl ON sl.id=b.slot_id WHERE b.id=? AND b.tutor_id=? AND b.guardian_status IN ('APPROVED','NOT_REQUIRED')").get(id,tutor.id) as {status:BookingStatus;student_id:string;tutor_id:string;subject_id:string;slot_id:string;price_at_booking:number;mode:string}|undefined;
  if(!row)err("/tutor","Permintaan tidak ditemukan. Jika siswa tertaut, tunggu persetujuan orang tua.");
  const booking=new Booking(id,row!.student_id,row!.tutor_id,row!.subject_id,row!.slot_id,row!.price_at_booking,row!.status);let next:BookingStatus;
  try{if(action==="accept"){booking.accept();next=booking.status;}else if(action==="reject"){booking.reject();next=booking.status;}else throw new Error("Aksi tidak dikenal.");}catch(error){err("/tutor",error instanceof Error?error.message:"Aksi gagal.");}
  const pin=action==="accept"&&row!.mode==="OFFLINE"?String(randomInt(0,10000)).padStart(4,"0"):"";
  const result=db.prepare("UPDATE bookings SET status=?,session_pin=?,updated_at=? WHERE id=? AND tutor_id=? AND status='PENDING' AND guardian_status IN ('APPROVED','NOT_REQUIRED')").run(next!,pin,new Date().toISOString(),id,tutor.id);
  if(!result.changes)err("/tutor","Status booking sudah berubah. Muat ulang halaman.");
  revalidatePath("/tutor");revalidatePath("/student");revalidatePath("/parent");revalidatePath("/");redirect("/tutor");
}

export async function checkInAction(form:FormData) {
  let tutor;try{tutor=await requireUser("TUTOR");}catch{redirect("/login/tutor");}
  const id=text(form,"bookingId"),pin=text(form,"pin");
  const row=db.prepare("SELECT b.student_id,b.session_pin,b.checked_in_at,b.checked_out_at,b.status,sl.mode,sl.starts_at,sl.ends_at,s.name subject_name FROM bookings b JOIN availability_slots sl ON sl.id=b.slot_id JOIN subjects s ON s.id=b.subject_id WHERE b.id=? AND b.tutor_id=? AND b.guardian_status IN ('APPROVED','NOT_REQUIRED')").get(id,tutor.id) as {student_id:string;session_pin:string;checked_in_at:string;checked_out_at:string;status:string;mode:"OFFLINE"|"ONLINE";starts_at:string;ends_at:string;subject_name:string}|undefined;
  if(!row||row.status!=="ACCEPTED")err("/tutor","Sesi tidak dapat dimulai.");
  const now=new Date();if(new Date(row!.starts_at)>now)err("/tutor","Tunggu sampai jadwal sesi dimulai. PIN siswa baru ditampilkan pada waktu mulai.");if(new Date(row!.ends_at)<now)err("/tutor","Waktu slot sudah berakhir. Minta siswa dan orang tua memilih jadwal baru.");
  const handshake=new SessionHandshake(row!.mode,row!.session_pin,new Date(row!.ends_at),row!.checked_in_at,row!.checked_out_at);try{handshake.checkIn(pin,now);}catch(error){err("/tutor",error instanceof Error?error.message:"PIN sesi tidak valid.");}
  const iso=handshake.checkedInAt,result=db.prepare("UPDATE bookings SET checked_in_at=?,updated_at=? WHERE id=? AND tutor_id=? AND status='ACCEPTED' AND checked_in_at=''").run(iso,iso,id,tutor.id);
  if(!result.changes)err("/tutor","Sesi sudah dimulai. Muat ulang halaman.");
  const parent=db.prepare("SELECT parent_id FROM guardian_links WHERE student_id=?").get(row!.student_id) as {parent_id:string}|undefined;
  if(parent){const clock=now.toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit",timeZone:"Asia/Jakarta"});db.prepare("INSERT INTO notifications(id,user_id,booking_id,message,created_at) VALUES(?,?,?,?,?)").run(newId(),parent.parent_id,id,"Sesi "+row!.subject_name+" dimulai pukul "+clock,iso);}
  revalidatePath("/tutor");revalidatePath("/student");revalidatePath("/parent");redirect("/tutor");
}

export async function checkOutAction(form:FormData) {
  let tutor;try{tutor=await requireUser("TUTOR");}catch{redirect("/login/tutor");}
  const id=text(form,"bookingId"),now=new Date(),iso=now.toISOString();
  const row=db.prepare("SELECT b.student_id,b.status,b.checked_in_at,b.checked_out_at,b.session_pin,sl.mode,sl.ends_at,s.name subject_name FROM bookings b JOIN availability_slots sl ON sl.id=b.slot_id JOIN subjects s ON s.id=b.subject_id WHERE b.id=? AND b.tutor_id=?").get(id,tutor.id) as {student_id:string;status:string;checked_in_at:string;checked_out_at:string;session_pin:string;mode:"OFFLINE"|"ONLINE";ends_at:string;subject_name:string}|undefined;
  if(!row||row.status!=="ACCEPTED")err("/tutor","Sesi tidak dapat diselesaikan.");const handshake=new SessionHandshake(row!.mode,row!.session_pin,new Date(row!.ends_at),row!.checked_in_at,row!.checked_out_at);try{handshake.checkOut(now);}catch(error){err("/tutor",error instanceof Error?error.message:"Sesi belum selesai.");}
  const result=db.prepare("UPDATE bookings SET status='COMPLETED',checked_out_at=?,updated_at=? WHERE id=? AND tutor_id=? AND status='ACCEPTED' AND checked_in_at<>'' AND checked_out_at=''").run(iso,iso,id,tutor.id);
  if(!result.changes)err("/tutor","Sesi sudah diselesaikan.");
  const parent=db.prepare("SELECT parent_id FROM guardian_links WHERE student_id=?").get(row!.student_id) as {parent_id:string}|undefined;
  if(parent){const clock=now.toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit",timeZone:"Asia/Jakarta"});db.prepare("INSERT INTO notifications(id,user_id,booking_id,message,created_at) VALUES(?,?,?,?,?)").run(newId(),parent.parent_id,id,"Sesi "+row!.subject_name+" selesai pukul "+clock,iso);}
  revalidatePath("/tutor");revalidatePath("/student");revalidatePath("/parent");redirect("/tutor");
}

export type GuardianCodeActionState={code?:string;error?:string};
export async function createGuardianCodeAction(_previousState:GuardianCodeActionState,_formData:FormData):Promise<GuardianCodeActionState> {
  let student; try { student=await requireUser("STUDENT"); } catch { return {error:"Sesi login berakhir. Masuk kembali untuk membuat kode."}; }
  try { return {code:issueGuardianCode(db,student.id)}; }
  catch { return {error:"Akun siswa ini sudah tertaut ke orang tua."}; }
}
export async function redeemGuardianCodeAction(form:FormData) {
  let parent; try { parent=await requireUser("PARENT"); } catch { redirect("/login/parent"); }
  try{redeemGuardianCode(db,parent.id,text(form,"code"));}catch(error){const code=(error as Error).message;err("/parent",code==="EXPIRED_CODE"?"Kode sudah kedaluwarsa. Minta siswa membuat kode baru.":code==="ALREADY_LINKED"?"Siswa sudah tertaut ke akun orang tua lain.":"Kode tidak cocok atau sudah pernah digunakan. Salin kode terbaru dari dashboard siswa.");}
  revalidatePath("/parent"); revalidatePath("/student"); ok("/parent","Akun siswa berhasil ditautkan.");
}
export async function guardianDecisionAction(form:FormData) {
  let parent; try { parent=await requireUser("PARENT"); } catch { redirect("/login/parent"); }
  const bookingId=text(form,"bookingId"),decision=text(form,"decision");
  const now=new Date().toISOString();
  if(!["approve","decline","reschedule"].includes(decision))err("/parent","Pilihan tidak valid.");
  const linked="EXISTS(SELECT 1 FROM guardian_links gl WHERE gl.parent_id=? AND gl.student_id=bookings.student_id)",rescheduleCondition="((status='PENDING' AND guardian_status='WAITING') OR (status='ACCEPTED' AND guardian_status='APPROVED' AND checked_in_at=''))",decisionCondition=decision==="reschedule"?rescheduleCondition:"status='PENDING' AND guardian_status='WAITING'";
  const booking=db.prepare("SELECT student_id FROM bookings WHERE id=? AND "+decisionCondition+" AND "+linked).get(bookingId,parent.id) as {student_id:string}|undefined;
  if(!booking)err("/parent","Permintaan tidak ditemukan atau sudah diproses.");
  const result=decision==="approve"
    ? db.prepare("UPDATE bookings SET guardian_status='APPROVED',updated_at=? WHERE id=? AND status='PENDING' AND guardian_status='WAITING'").run(now,bookingId)
    : decision==="decline"
      ? db.prepare("UPDATE bookings SET guardian_status='DECLINED',status='CANCELLED',reschedule_requested=0,updated_at=? WHERE id=? AND status='PENDING' AND guardian_status='WAITING'").run(now,bookingId)
      : db.prepare("UPDATE bookings SET guardian_status='DECLINED',status='CANCELLED',reschedule_requested=1,updated_at=? WHERE id=? AND "+rescheduleCondition).run(now,bookingId);
  if(!result.changes) err("/parent","Permintaan tidak ditemukan atau sudah diproses.");
  const message=decision==="approve"?"Orang tua menyetujui permintaan sesi Anda.":decision==="reschedule"?"Orang tua meminta Anda memilih jadwal sesi yang baru.":"Orang tua menolak permintaan sesi Anda.";
  db.prepare("INSERT INTO notifications(id,user_id,booking_id,message,created_at) VALUES(?,?,?,?,?)").run(newId(),booking!.student_id,bookingId,message,now);
  revalidatePath("/parent"); revalidatePath("/student"); revalidatePath("/tutor");
  redirect("/parent");
}

export async function toggleWishlistAction(form:FormData) {
  let student;try{student=await requireUser("STUDENT");}catch{redirect("/login/student");}
  const tutorId=text(form,"tutorId"),intent=text(form,"intent");
  if(!db.prepare("SELECT 1 FROM users WHERE id=? AND role='TUTOR' AND is_active=1").get(tutorId))err("/","Tutor tidak ditemukan.");
  if(intent==="remove")db.prepare("DELETE FROM tutor_wishlist WHERE student_id=? AND tutor_id=?").run(student.id,tutorId);
  else db.prepare("INSERT OR IGNORE INTO tutor_wishlist(student_id,tutor_id,created_at) VALUES(?,?,?)").run(student.id,tutorId,new Date().toISOString());
  revalidatePath("/");revalidatePath("/student");revalidatePath("/parent");redirect("/");
}

export async function createReviewAction(form:FormData) {
  let student;try{student=await requireUser("STUDENT");}catch{redirect("/login/student");}
  const bookingId=text(form,"bookingId"),rating=Number(text(form,"rating")),comment=text(form,"comment").slice(0,500);
  if(!Number.isInteger(rating)||rating<1||rating>5)err("/student","Pilih rating 1 sampai 5.");
  const booking=db.prepare("SELECT tutor_id,subject_id FROM bookings WHERE id=? AND student_id=? AND status='COMPLETED'").get(bookingId,student.id) as {tutor_id:string;subject_id:string}|undefined;
  if(!booking)err("/student","Ulasan hanya dapat diberikan untuk sesi selesai milik Anda.");
  try{db.prepare("INSERT INTO reviews(id,booking_id,student_id,tutor_id,subject_id,rating,comment,created_at) VALUES(?,?,?,?,?,?,?,?)").run(newId(),bookingId,student.id,booking!.tutor_id,booking!.subject_id,rating,comment,new Date().toISOString());}catch{err("/student","Anda sudah memberi rating untuk sesi ini.");}
  revalidatePath("/student");revalidatePath("/tutors/"+booking!.tutor_id);redirect("/student");
}

export async function saveStudentProfileAction(form:FormData) {
  let student;try{student=await requireUser("STUDENT");}catch{redirect("/login/student");}
  const city=text(form,"city").slice(0,80),area=text(form,"area").slice(0,100),address=text(form,"address").slice(0,240);
  db.prepare("INSERT INTO student_profiles(user_id,city,area,address) VALUES(?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET city=excluded.city,area=excluded.area,address=excluded.address").run(student.id,city,area,address);
  revalidatePath("/");revalidatePath("/student");ok("/student","Area belajar disimpan.");
}

export async function setAccountActiveAction(form:FormData) {
  let admin;try{admin=await requireUser("ADMIN");}catch{redirect("/login/admin");}
  const userId=text(form,"userId"),active=text(form,"active")=="1"?1:0;
  const target=db.prepare("SELECT role FROM users WHERE id=?").get(userId) as {role:Role}|undefined;
  if(!target||target.role==="ADMIN"||userId===admin.id)err("/admin","Akun admin tidak dapat diubah dari halaman ini.");
  db.prepare("UPDATE users SET is_active=? WHERE id=?").run(active,userId);
  if(target!.role==="TUTOR")db.prepare("UPDATE tutor_profiles SET is_active=? WHERE user_id=?").run(active,userId);
  revalidatePath("/admin");revalidatePath("/");revalidatePath("/tutor");ok("/admin",active?"Akun diaktifkan.":"Akun dinonaktifkan.");
}
