import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { cancelBookingAction, saveStudentProfileAction } from "@/lib/actions";
import { getStudentBookings, getStudentNotifications, getStudentProfile } from "@/lib/queries";
import { Feedback, statusLabel } from "@/components/Feedback";
import GuardianCodeForm from "@/components/GuardianCodeForm";

export default async function StudentDashboard({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; success?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login/student");
  if (user.role !== "STUDENT") {
    redirect(user.role === "TUTOR" ? "/tutor" : user.role === "PARENT" ? "/parent" : "/admin");
  }

  const params = await searchParams;
  const bookings = getStudentBookings(user.id);
  const profile = getStudentProfile(user.id);
  const link = db
    .prepare("SELECT u.name FROM guardian_links gl JOIN users u ON u.id=gl.parent_id WHERE gl.student_id=?")
    .get(user.id) as { name: string } | undefined;
  const notifications = getStudentNotifications(user.id);
  const now = new Date();

  return (
    <main className="dashboard">
      <Feedback error={params.error} success={params.success} />
      <div className="dashboard-top">
        <div>
          <div className="eyebrow">Dashboard siswa</div>
          <h1>Halo, {user.name.split(" ")[0]}</h1>
          <p className="muted">Pantau permintaan dan sesi belajarmu.</p>
        </div>
        <Link className="button" href="/">Cari tutor</Link>
      </div>

      {notifications.length > 0 && (
        <section className="card notification-card">
          <h2>Pembaruan sesi</h2>
          {notifications.map((notification) => (
            <p key={notification.id}>
              {notification.message}
              <small>{new Date(notification.created_at).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}</small>
            </p>
          ))}
        </section>
      )}

      <div className="dash-grid">
        <section>
          <div className="section-head">
            <div>
              <h2>Sesi saya</h2>
              <p>Status booking dan jadwal; detail pertemuan dikoordinasikan lewat WhatsApp setelah tutor menerima.</p>
            </div>
          </div>
          {bookings.length ? (
            <div className="booking-list">
              {bookings.map((booking) => {
                const awaitingParent = booking.guardian_status === "WAITING";
                const reschedule = Number(booking.reschedule_requested) === 1;
                const displayStatus = reschedule
                  ? "Jadwal baru diperlukan"
                  : statusLabel(awaitingParent ? "WAITING" : String(booking.status));

                return (
                  <article className="card booking-card" key={String(booking.id)}>
                    <div className="booking-head">
                      <div>
                        <h3>{String(booking.tutor_name)}</h3>
                        <div className="muted">{String(booking.subject_name)} · {booking.mode === "OFFLINE" ? "Offline" : "Online"}</div>
                      </div>
                      <span className={"status " + (awaitingParent ? "WAITING" : String(booking.status))}>
                        {displayStatus}
                      </span>
                    </div>
                    <div className="meta">
                      <span>{new Date(String(booking.starts_at)).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}</span>
                      <span>Rp {Number(booking.price_at_booking).toLocaleString("id-ID")}</span>
                    </div>
                    {Boolean(booking.note) && <p className="muted">Catatan: {String(booking.note)}</p>}
                    {booking.status === "ACCEPTED" && booking.tutor_whatsapp && <a className="button button-small whatsapp-link" href={"https://wa.me/" + String(booking.tutor_whatsapp).replace(/[^0-9]/g, "")} target="_blank" rel="noreferrer">Hubungi tutor via WhatsApp</a>}
                    {reschedule && <p className="alert">Orang tua meminta jadwal baru. Pilih slot lain untuk mengajukan ulang.</p>}
                    {booking.status === "PENDING" && (
                      <form action={cancelBookingAction} className="booking-actions">
                        <input type="hidden" name="bookingId" value={String(booking.id)} />
                        <button className="button button-small button-danger">Batalkan permintaan</button>
                      </form>
                    )}
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="empty"><strong>Belum ada sesi</strong>Cari tutor dan ajukan sesi untuk melihat riwayat di sini.</div>
          )}
        </section>

        <aside className="side-stack">
          <article className="card">
            <h3>Orang tua</h3>
            {link ? (
              <>
                <p>Akun tertaut: <strong>{link.name}</strong>. Setiap permintaan sesi menunggu persetujuan wali.</p>
                <span className="tag">Terhubung</span>
              </>
            ) : (
              <>
                <p>Tautkan orang tua sebelum mengajukan sesi. Kode berlaku 24 jam dan hanya dapat dipakai sekali.</p>
                <GuardianCodeForm />
              </>
            )}
          </article>
          <article className="card">
            <h3>Area belajarku</h3>
            <p className="muted">Alamat lengkap hanya untuk akunmu. Pencarian tutor memakai kota dan kecamatan.</p>
            <form action={saveStudentProfileAction}>
              <div className="field"><label>Kota / kabupaten</label><input name="city" defaultValue={profile?.city || ""} placeholder="Contoh: Bandung" /></div>
              <div className="field"><label>Kecamatan / area</label><input name="area" defaultValue={profile?.area || ""} placeholder="Contoh: Sukajadi" /></div>
              <div className="field"><label>Alamat lengkap (privat)</label><input name="address" defaultValue={profile?.address || ""} placeholder="Jalan dan area sekitar" /></div>
              <div className="field"><label>Nomor WhatsApp untuk koordinasi (opsional)</label><input name="whatsapp" type="tel" defaultValue={profile?.whatsapp || ""} placeholder="Contoh: +62 812 3456 7890" /><small>Dibagikan kepada tutor hanya untuk booking yang sudah diterima.</small></div>
              <button className="button button-small button-ghost">Simpan area</button>
            </form>
          </article>
        </aside>
      </div>
    </main>
  );
}
