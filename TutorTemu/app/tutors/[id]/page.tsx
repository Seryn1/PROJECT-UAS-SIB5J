import Link from "next/link";
import { notFound } from "next/navigation";
import { createBookingAction } from "@/lib/actions";
import { getTutor, getTutorSlots, getTutorSubjects } from "@/lib/queries";
import { Feedback } from "@/components/Feedback";

export default async function TutorDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const search = await searchParams;
  const tutor = getTutor(id);
  if (!tutor) notFound();
  const slots = getTutorSlots(id);
  const subjects = getTutorSubjects(id);

  return (
    <>
      <section className="page-head">
        <div>
          <Link className="link" href="/">← Kembali ke pencarian</Link>
          <h1 style={{ marginTop: 16 }}>Profil lengkap tutor</h1>
          <p>Informasi pendidikan, pengalaman, mata pelajaran, area, dan jadwal.</p>
        </div>
      </section>
      <main className="container">
        <Feedback error={search.error} />
        <div className="detail-hero">
          <div className="profile-sections">
            <section className="card">
              <div className="tutor-title">
                <div className="avatar">{tutor.name.slice(0, 1).toUpperCase()}</div>
                <div>
                  <h2 style={{ margin: "0 0 5px" }}>{tutor.name}</h2>
                  <div className="muted">{[tutor.area, tutor.city].filter(Boolean).join(", ") || "Area mengajar belum dicantumkan"}</div>
                </div>
              </div>
              <p className="detail-bio">{tutor.bio || "Tutor siap membantu perjalanan belajarmu."}</p>
              <div className="subject-tags">
                {subjects.map((subject) => <span className="tag" key={subject.id}>{subject.name}</span>)}
              </div>
            </section>
            <section className="card">
              <h2>Riwayat dan keahlian</h2>
              <div className="profile-facts">
                <div><span>Pendidikan / lulusan</span><strong>{tutor.education || "Belum dicantumkan"}</strong></div>
                <div><span>Pengalaman mengajar</span><strong>{tutor.experience_years} tahun</strong></div>
                <div><span>Tarif</span><strong>Rp {tutor.price_per_session.toLocaleString("id-ID")} / {tutor.duration_minutes} menit</strong></div>
              </div>
              {tutor.experience_details && <div className="detail-field"><h3>Pengalaman kerja</h3><p>{tutor.experience_details}</p></div>}
              {tutor.skills && <div className="detail-field"><h3>Keahlian</h3><p>{tutor.skills}</p></div>}
              {tutor.achievements && <div className="detail-field"><h3>Prestasi</h3><p>{tutor.achievements}</p></div>}
              {tutor.certifications && <div className="detail-field"><h3>Sertifikat atau lisensi</h3><p>{tutor.certifications}</p><small className="muted">Informasi ini diisi oleh tutor dan belum diverifikasi oleh TutorTemu.</small></div>}
              {tutor.teaching_style && <div className="detail-field"><h3>Gaya mengajar</h3><p>{tutor.teaching_style}</p></div>}
              {tutor.whatsapp && <a className="button button-small whatsapp-link" href={"https://wa.me/" + tutor.whatsapp.replace(/[^0-9]/g, "")} target="_blank" rel="noreferrer">Hubungi via WhatsApp</a>}
            </section>
          </div>
          <aside className="card slot-panel">
            <h2>Jadwal tersedia</h2>
            <p className="muted">Tarif Rp {tutor.price_per_session.toLocaleString("id-ID")} per sesi, durasi {tutor.duration_minutes} menit.</p>
            {slots.length ? slots.map((slot) => (
              <div className="slot-row" key={slot.id}>
                <div className="slot-info">
                  <strong>{slot.subject_name} · {slot.mode === "OFFLINE" ? "Offline" : "Online"}</strong>
                  {new Date(slot.starts_at).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}
                </div>
                <form action={createBookingAction}>
                  <input type="hidden" name="slotId" value={slot.id} />
                  <button className="button button-small">Ajukan sesi</button>
                </form>
              </div>
            )) : <div className="empty">Belum ada jadwal tersedia yang cocok.</div>}
            <p className="notice">Tautkan orang tua sebelum mengajukan. Setelah tutor menerima booking, hubungi tutor melalui WhatsApp untuk mengatur pertemuan.</p>
          </aside>
        </div>
      </main>
    </>
  );
}
