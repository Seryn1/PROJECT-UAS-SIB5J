import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { guardianDecisionAction, redeemGuardianCodeAction } from "@/lib/actions";
import { getParentBookings, getParentLinks, getParentNotifications } from "@/lib/queries";
import { Feedback, statusLabel } from "@/components/Feedback";

export default async function ParentDashboard({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; success?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login/parent");
  if (user.role !== "PARENT") redirect(user.role === "STUDENT" ? "/student" : user.role === "TUTOR" ? "/tutor" : "/admin");
  const params = await searchParams;
  const links = getParentLinks(user.id);
  const bookings = getParentBookings(user.id);
  const notifications = getParentNotifications(user.id);

  return (
    <main className="dashboard">
      <Feedback error={params.error} success={params.success} />
      <div className="dashboard-top">
        <div>
          <div className="eyebrow">Dashboard orang tua</div>
          <h1>Halo, {user.name.split(" ")[0]}</h1>
          <p className="muted">Tinjau pengajuan les dan koordinasikan pertemuan melalui WhatsApp.</p>
        </div>
      </div>

      {notifications.length > 0 && (
        <section className="card notification-card">
          <h2>Notifikasi dan permintaan dari anak</h2>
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
          <div className="section-head"><div><h2>Aktivitas dan persetujuan</h2><p>Data hanya mencakup siswa yang ditautkan ke akun ini.</p></div></div>
          {links.length ? bookings.length ? (
            <div className="booking-list">
              {bookings.map((booking) => {
                const waiting = booking.status === "PENDING" && booking.guardian_status === "WAITING";
                const reschedule = Number(booking.reschedule_requested) === 1;
                const canReschedule = waiting || (booking.status === "ACCEPTED" && booking.guardian_status === "APPROVED");
                const displayStatus = reschedule ? "Jadwal baru diperlukan" : waiting ? statusLabel("WAITING") : statusLabel(String(booking.status));
                return (
                  <article className="card booking-card" key={String(booking.id)}>
                    <div className="booking-head">
                      <div><h3>{String(booking.student_name)} · {String(booking.tutor_name)}</h3><div className="muted">{String(booking.subject_name)} · {booking.mode === "OFFLINE" ? "Offline" : "Online"}</div></div>
                      <span className={"status " + (waiting ? "WAITING" : String(booking.status))}>{displayStatus}</span>
                    </div>
                    <div className="meta"><span>{new Date(String(booking.starts_at)).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}</span><span>Rp {Number(booking.price_at_booking).toLocaleString("id-ID")}</span></div>
                    {Boolean(booking.note) && <p className="muted">Catatan siswa: {String(booking.note)}</p>}
                    {waiting && (
                      <div className="booking-actions">
                        <form action={guardianDecisionAction}><input type="hidden" name="bookingId" value={String(booking.id)} /><input type="hidden" name="decision" value="approve" /><button className="button button-small">Setujui — teruskan ke tutor</button></form>
                        <form action={guardianDecisionAction}><input type="hidden" name="bookingId" value={String(booking.id)} /><input type="hidden" name="decision" value="reschedule" /><button className="button button-small button-ghost">Jadwalkan ulang</button></form>
                        <form action={guardianDecisionAction}><input type="hidden" name="bookingId" value={String(booking.id)} /><input type="hidden" name="decision" value="decline" /><button className="button button-small button-danger">Tolak</button></form>
                      </div>
                    )}
                    {canReschedule && !waiting && (
                      <form action={guardianDecisionAction} className="booking-actions"><input type="hidden" name="bookingId" value={String(booking.id)} /><input type="hidden" name="decision" value="reschedule" /><button className="button button-small button-ghost">Jadwalkan ulang</button></form>
                    )}
                    {booking.status === "ACCEPTED" && (booking.tutor_whatsapp || booking.student_whatsapp) && (
                      <div className="booking-actions contact-panel">
                        {booking.tutor_whatsapp && <a className="button button-small whatsapp-link" href={"https://wa.me/" + String(booking.tutor_whatsapp).replace(/[^0-9]/g, "")} target="_blank" rel="noreferrer">WhatsApp tutor</a>}
                        {booking.student_whatsapp && <a className="button button-small button-ghost" href={"https://wa.me/" + String(booking.student_whatsapp).replace(/[^0-9]/g, "")} target="_blank" rel="noreferrer">WhatsApp siswa</a>}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          ) : <div className="empty"><strong>Belum ada permintaan belajar</strong>Pengajuan baru akan muncul di sini.</div>
            : <div className="empty"><strong>Belum ada akun siswa tertaut</strong>Minta kode tautan dari dashboard siswa. Booking hanya dapat diajukan setelah akun ditautkan.</div>}
        </section>

        <aside className="side-stack">
          <article className="card">
            <h3>Tautkan akun siswa</h3>
            <p>Kode berlaku 24 jam dan hanya dapat dipakai sekali. Spasi atau tanda hubung pada kode diabaikan.</p>
            <form action={redeemGuardianCodeAction}>
              <div className="field"><label htmlFor="code">Kode undangan</label><input id="code" name="code" required minLength={8} maxLength={12} autoComplete="off" placeholder="Contoh: A1B2C3D4" /></div>
              <button className="button button-small">Tautkan siswa</button>
            </form>
          </article>
          <article className="card">
            <h3>Koordinasi pertemuan</h3>
            <p>Setelah tutor menerima sesi, gunakan nomor WhatsApp pada booking untuk menyepakati detail pertemuan. TutorTemu tidak mengirim pesan otomatis.</p>
          </article>
        </aside>
      </div>
    </main>
  );
}
