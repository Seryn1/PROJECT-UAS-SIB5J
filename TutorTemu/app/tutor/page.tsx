import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { tutorBookingAction } from "@/lib/actions";
import { getTutorBookings, getTutorProfile, getTutorWaitingApprovalCount } from "@/lib/queries";
import { Feedback, statusLabel } from "@/components/Feedback";

export default async function TutorDashboard({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login/tutor");
  if (user.role !== "TUTOR") redirect(user.role === "STUDENT" ? "/student" : user.role === "PARENT" ? "/parent" : "/admin");
  const params = await searchParams;
  const bookings = getTutorBookings(user.id);
  const profile = getTutorProfile(user.id);
  const waiting = getTutorWaitingApprovalCount(user.id).n;
  const now = new Date();

  return (
    <main className="dashboard">
      <Feedback error={params.error} />
      <div className="dashboard-top">
        <div>
          <div className="eyebrow">Dashboard tutor</div>
          <h1>Selamat datang, {user.name.split(" ")[0]}</h1>
          <p className="muted">Akun: {user.email} · Kelola permintaan; koordinasikan pertemuan lewat WhatsApp.</p>
        </div>
        <div className="booking-actions">
          <Link className="button button-small" href="/tutor/profile">Profil tutor</Link>
          <Link className="button button-small button-ghost" href="/tutor/schedule">Jadwal</Link>
        </div>
      </div>
      {!profile?.bio && <div className="alert">Lengkapi biodata dan mata pelajaran agar siswa dapat menemukanmu. <Link className="link" href="/tutor/profile">Lengkapi profil →</Link></div>}
      {waiting > 0 && <div className="alert">Ada {waiting} permintaan yang menunggu persetujuan orang tua. Permintaan tetap terlihat di bawah; tombol keputusan aktif setelah disetujui.</div>}
      <div className="section-head"><div><h2>Semua permintaan</h2><p>Setelah menerima booking, hubungi siswa melalui WhatsApp untuk mengatur pertemuan.</p></div></div>
      {bookings.length ? (
        <div className="booking-list">
          {bookings.map((booking) => {
            const waitingForParent = booking.status === "PENDING" && booking.guardian_status === "WAITING";
            const end = new Date(String(booking.ends_at));
            return (
              <article className="card booking-card" key={String(booking.id)}>
                <div className="booking-head">
                  <div><h3>{String(booking.student_name)}</h3><div className="muted">{String(booking.subject_name)} · {booking.mode === "OFFLINE" ? "Offline" : "Online"}</div></div>
                  <span className={"status " + (waitingForParent ? "WAITING" : String(booking.status))}>{waitingForParent ? statusLabel("WAITING") : statusLabel(String(booking.status))}</span>
                </div>
                <div className="meta"><span>{new Date(String(booking.starts_at)).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}</span><span>Rp {Number(booking.price_at_booking).toLocaleString("id-ID")}</span></div>
                {Boolean(booking.note) && <p className="muted">Catatan siswa: {String(booking.note)}</p>}
                {waitingForParent && <p className="notice">Siswa ini menautkan akun orang tua. Tunggu persetujuan sebelum mengambil keputusan.</p>}
                {booking.status === "PENDING" && !waitingForParent && (
                  <div className="booking-actions">
                    <form action={tutorBookingAction}><input type="hidden" name="bookingId" value={String(booking.id)} /><input type="hidden" name="action" value="accept" /><button className="button button-small">Terima</button></form>
                    <form action={tutorBookingAction}><input type="hidden" name="bookingId" value={String(booking.id)} /><input type="hidden" name="action" value="reject" /><button className="button button-small button-danger">Tolak</button></form>
                  </div>
                )}
                {booking.status === "ACCEPTED" && (
                  <div className="contact-panel">
                    <p className="notice">Sesi diterima. Sepakati detail pertemuan langsung melalui WhatsApp.</p>
                    {booking.student_whatsapp && <a className="button button-small whatsapp-link" href={"https://wa.me/" + String(booking.student_whatsapp).replace(/[^0-9]/g, "")} target="_blank" rel="noreferrer">Hubungi siswa via WhatsApp</a>}
                    {!booking.student_whatsapp && <p className="muted">Siswa belum mengisi nomor WhatsApp.</p>}
                    {end <= now ? (
                      <form action={tutorBookingAction} className="booking-actions"><input type="hidden" name="bookingId" value={String(booking.id)} /><input type="hidden" name="action" value="complete" /><button className="button button-small">Tandai sesi selesai</button></form>
                    ) : <p className="notice">Tandai sesi selesai setelah waktu slot berakhir.</p>}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ) : <div className="empty"><strong>Belum ada permintaan sesi</strong>Permintaan baru dari siswa akan muncul di sini.</div>}
    </main>
  );
}
